import { pool } from '../config/db.js'

const BASE_URL = process.env.PUBLIC_BASE_URL || 'http://localhost:4000'

function shape(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    deviceName: row.device_name,
    category: row.category,
    condition: row.condition_tier,
    askingPrice: row.asking_price,
    location: row.location,
    description: row.description,
    referencePhotoUrl: row.reference_photo_path ? `${BASE_URL}/uploads/${row.reference_photo_path}` : null,
    status: row.status,
    createdAt: row.created_at,
  }
}

export async function submitApplication(req, res) {
  const { fullName, phone, deviceName, category, condition, askingPrice, location, description } = req.body

  if (!fullName || !phone || !deviceName) {
    return res.status(400).json({ error: 'Your name, phone number, and device name are required.' })
  }

  const referencePhotoPath = req.file ? `applications/${req.file.filename}` : null

  const [result] = await pool.query(
    `INSERT INTO seller_applications
      (full_name, phone, device_name, category, condition_tier, asking_price, location, description, reference_photo_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [fullName, phone, deviceName, category || null, condition || null, askingPrice || null, location || null, description || null, referencePhotoPath]
  )

  const [rows] = await pool.query('SELECT * FROM seller_applications WHERE id = ?', [result.insertId])
  res.status(201).json({ application: shape(rows[0]) })
}

export async function listApplications(req, res) {
  const { status } = req.query
  const params = []
  let where = ''
  if (status) {
    where = 'WHERE status = ?'
    params.push(status)
  }

  const [rows] = await pool.query(
    `SELECT * FROM seller_applications ${where} ORDER BY created_at DESC`,
    params
  )
  res.json({ applications: rows.map(shape) })
}

export async function updateApplicationStatus(req, res) {
  const { status } = req.body
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be pending, approved, or rejected.' })
  }

  const [existing] = await pool.query('SELECT id FROM seller_applications WHERE id = ?', [req.params.id])
  if (!existing[0]) return res.status(404).json({ error: 'Application not found.' })

  await pool.query('UPDATE seller_applications SET status = ? WHERE id = ?', [status, req.params.id])
  const [rows] = await pool.query('SELECT * FROM seller_applications WHERE id = ?', [req.params.id])
  res.json({ application: shape(rows[0]) })
}
