import fs from 'fs'
import path from 'path'
import { pool } from '../config/db.js'
import { PHOTO_SLOTS, REQUIRED_SLOTS } from '../constants/photoSlots.js'
import { sendPushNotifications } from '../utils/pushNotifications.js'

const BASE_URL = process.env.PUBLIC_BASE_URL || 'http://localhost:4000'

function photoUrl(filePath) {
  return `${BASE_URL}/uploads/${filePath}`
}

// ── Bookmarker notifications: look up who bookmarked this device, push to
// anyone with a token on file, never let a failure here touch the actual
// response. ──
async function getBookmarkerTokens(deviceId) {
  const [rows] = await pool.query(
    `SELECT u.push_token FROM bookmarks b
     JOIN users u ON u.id = b.user_id
     WHERE b.device_id = ? AND u.push_token IS NOT NULL`,
    [deviceId]
  )
  return rows.map((r) => r.push_token)
}

async function notifyBookmarkersUnavailable(deviceId, name) {
  const tokens = await getBookmarkerTokens(deviceId)
  if (!tokens.length) return
  await sendPushNotifications(tokens, {
    title: 'Mutech Store',
    body: `${name}, which you bookmarked, is no longer available.`,
    data: { type: 'device_unavailable', deviceId },
  })
}

async function notifyBookmarkersReinstated(deviceId, name) {
  const tokens = await getBookmarkerTokens(deviceId)
  if (!tokens.length) return
  await sendPushNotifications(tokens, {
    title: 'Mutech Store',
    body: `Good news — ${name} is available again.`,
    data: { type: 'device_reinstated', deviceId },
  })
}

async function notifyBookmarkersPriceDrop(deviceId, name, oldPrice, newPrice) {
  const tokens = await getBookmarkerTokens(deviceId)
  if (!tokens.length) return
  await sendPushNotifications(tokens, {
    title: 'Price drop',
    body: `${name} dropped from MK ${oldPrice.toLocaleString('en-US')} to MK ${newPrice.toLocaleString('en-US')} — you bookmarked this one.`,
    data: { type: 'device_price_drop', deviceId },
  })
}

export async function attachPhotosAndBookmarks(devices, userId) {
  if (devices.length === 0) return []
  const ids = devices.map((d) => d.id)

  const [photoRows] = await pool.query(
    `SELECT device_id, slot, file_path FROM device_photos WHERE device_id IN (?) ORDER BY slot ASC`,
    [ids]
  )
  const photosByDevice = new Map()
  for (const row of photoRows) {
    const list = photosByDevice.get(row.device_id) ?? []
    list.push({ slot: row.slot, url: photoUrl(row.file_path) })
    photosByDevice.set(row.device_id, list)
  }

  let bookmarkedSet = new Set()
  if (userId) {
    const [bookmarkRows] = await pool.query(
      `SELECT device_id FROM bookmarks WHERE user_id = ? AND device_id IN (?)`,
      [userId, ids]
    )
    bookmarkedSet = new Set(bookmarkRows.map((r) => r.device_id))
  }

  return devices.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    condition: d.condition_tier,
    price: d.price,
    originalPrice: d.original_price,
    description: d.description,
    specs: typeof d.specs === 'string' ? JSON.parse(d.specs) : (d.specs ?? []),
    location: d.location,
    rating: d.rating,
    reviews: d.reviews,
    ownership: d.ownership,
    status: d.status,
    featured: Boolean(d.featured),
    photos: photosByDevice.get(d.id) ?? [],
    isBookmarked: bookmarkedSet.has(d.id),
    createdAt: d.created_at,
  }))
}

export async function listDevices(req, res) {
  const { category, search, status } = req.query
  const isAdmin = req.user?.role === 'admin'

  const clauses = []
  const params = []

  if (!isAdmin) {
    clauses.push('status = ?')
    params.push('available')
  } else if (status) {
    clauses.push('status = ?')
    params.push(status)
  }

  if (category && category !== 'all') {
    if (category === 'refurbished') {
      clauses.push("condition_tier != 'New'")
    } else {
      clauses.push('category = ?')
      params.push(category)
    }
  }

  if (search) {
    clauses.push('name LIKE ?')
    params.push(`%${search}%`)
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  const [rows] = await pool.query(
    `SELECT * FROM devices ${where} ORDER BY featured DESC, created_at DESC`,
    params
  )

  const devices = await attachPhotosAndBookmarks(rows, req.user?.role === 'buyer' ? req.user.id : null)
  res.json({ devices })
}

export async function getDevice(req, res) {
  const [rows] = await pool.query('SELECT * FROM devices WHERE id = ?', [req.params.id])
  if (!rows[0]) return res.status(404).json({ error: 'Device not found.' })

  const [device] = await attachPhotosAndBookmarks(rows, req.user?.role === 'buyer' ? req.user.id : null)
  res.json({ device })
}

function parseSpecs(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    // allow a plain comma-separated fallback from simple form clients
    return String(raw).split(',').map((s) => s.trim()).filter(Boolean)
  }
}

export async function createDevice(req, res) {
  const { name, category, condition, price, originalPrice, description, specs, location, rating, reviews, ownership, status, featured } = req.body

  if (!name || !category || !condition || !price || !location) {
    return res.status(400).json({ error: 'name, category, condition, price, and location are required.' })
  }

  const missingRequired = REQUIRED_SLOTS.filter((slot) => !req.files?.[`photo_${slot}`])
  if (missingRequired.length > 0) {
    const labels = PHOTO_SLOTS.filter((s) => missingRequired.includes(s.slot)).map((s) => s.label)
    return res.status(400).json({ error: `Missing required photo(s): ${labels.join(', ')}.` })
  }

  const [result] = await pool.query(
    `INSERT INTO devices
      (name, category, condition_tier, price, original_price, description, specs, location, rating, reviews, ownership, status, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      category,
      condition,
      price,
      originalPrice || null,
      description || null,
      JSON.stringify(parseSpecs(specs)),
      location,
      rating || 4.5,
      reviews || 0,
      ownership || 'own',
      status || 'available',
      featured === 'true' || featured === true,
    ]
  )

  const deviceId = result.insertId
  for (const { slot, field } of PHOTO_SLOTS) {
    const file = req.files?.[field]?.[0]
    if (file) {
      const relativePath = `devices/${file.filename}`
      await pool.query('INSERT INTO device_photos (device_id, slot, file_path) VALUES (?, ?, ?)', [
        deviceId,
        slot,
        relativePath,
      ])
    }
  }

  const [rows] = await pool.query('SELECT * FROM devices WHERE id = ?', [deviceId])
  const [device] = await attachPhotosAndBookmarks(rows, null)
  res.status(201).json({ device })
}

export async function updateDevice(req, res) {
  const { id } = req.params
  const [existingRows] = await pool.query('SELECT * FROM devices WHERE id = ?', [id])
  if (!existingRows[0]) return res.status(404).json({ error: 'Device not found.' })

  const fields = ['name', 'category', 'price', 'originalPrice', 'description', 'specs', 'location', 'rating', 'reviews', 'ownership', 'status', 'featured', 'condition']
  const columnMap = {
    name: 'name', category: 'category', price: 'price', originalPrice: 'original_price',
    description: 'description', location: 'location', rating: 'rating', reviews: 'reviews',
    ownership: 'ownership', status: 'status', featured: 'featured', condition: 'condition_tier',
  }

  const sets = []
  const params = []
  for (const field of fields) {
    if (req.body[field] === undefined) continue
    if (field === 'specs') {
      sets.push('specs = ?')
      params.push(JSON.stringify(parseSpecs(req.body.specs)))
    } else if (field === 'featured') {
      sets.push('featured = ?')
      params.push(req.body.featured === 'true' || req.body.featured === true)
    } else {
      sets.push(`${columnMap[field]} = ?`)
      params.push(req.body[field])
    }
  }

  if (sets.length > 0) {
    params.push(id)
    await pool.query(`UPDATE devices SET ${sets.join(', ')} WHERE id = ?`, params)
  }

  // Replace only the slots that received a new file; existing ones stay put.
  for (const { slot, field } of PHOTO_SLOTS) {
    const file = req.files?.[field]?.[0]
    if (!file) continue

    const [oldPhoto] = await pool.query(
      'SELECT file_path FROM device_photos WHERE device_id = ? AND slot = ?',
      [id, slot]
    )
    if (oldPhoto[0]) {
      const oldFullPath = path.resolve('uploads', oldPhoto[0].file_path)
      fs.unlink(oldFullPath, () => {}) // best-effort cleanup, ignore errors
    }

    const relativePath = `devices/${file.filename}`
    await pool.query(
      `INSERT INTO device_photos (device_id, slot, file_path) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE file_path = VALUES(file_path)`,
      [id, slot, relativePath]
    )
  }

  const [rows] = await pool.query('SELECT * FROM devices WHERE id = ?', [id])
  const [device] = await attachPhotosAndBookmarks(rows, null)

  // Fire-and-forget — never let a notification hiccup block or fail the
  // actual save. Only fires on a real transition, not just any edit.
  const before = existingRows[0]
  const after = rows[0]
  if (before.status === 'available' && after.status !== 'available') {
    notifyBookmarkersUnavailable(id, after.name).catch(() => {})
  } else if (before.status !== 'available' && after.status === 'available') {
    notifyBookmarkersReinstated(id, after.name).catch(() => {})
  } else if (Number(after.price) < Number(before.price)) {
    notifyBookmarkersPriceDrop(id, after.name, Number(before.price), Number(after.price)).catch(() => {})
  }

  res.json({ device })
}

export async function deleteDevice(req, res) {
  const [existing] = await pool.query('SELECT id FROM devices WHERE id = ?', [req.params.id])
  if (!existing[0]) return res.status(404).json({ error: 'Device not found.' })

  await pool.query('DELETE FROM devices WHERE id = ?', [req.params.id])
  res.json({ success: true })
}
