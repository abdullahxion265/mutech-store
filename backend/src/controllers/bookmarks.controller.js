import { pool } from '../config/db.js'
import { attachPhotosAndBookmarks } from './devices.controller.js'

export async function listBookmarks(req, res) {
  const [rows] = await pool.query(
    `SELECT d.* FROM bookmarks b JOIN devices d ON d.id = b.device_id WHERE b.user_id = ? ORDER BY b.created_at DESC`,
    [req.user.id]
  )

  // Reuses the devices response shape so the frontend can render bookmarked
  // items with the same ProductCard component.
  const devices = await attachPhotosAndBookmarks(rows, req.user.id)
  res.json({ devices })
}

export async function addBookmark(req, res) {
  const deviceId = req.params.deviceId
  const [device] = await pool.query('SELECT id FROM devices WHERE id = ?', [deviceId])
  if (!device[0]) return res.status(404).json({ error: 'Device not found.' })

  await pool.query('INSERT IGNORE INTO bookmarks (user_id, device_id) VALUES (?, ?)', [
    req.user.id,
    deviceId,
  ])
  res.status(201).json({ success: true })
}

export async function removeBookmark(req, res) {
  await pool.query('DELETE FROM bookmarks WHERE user_id = ? AND device_id = ?', [
    req.user.id,
    req.params.deviceId,
  ])
  res.json({ success: true })
}
