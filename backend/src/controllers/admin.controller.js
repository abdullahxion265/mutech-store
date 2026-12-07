import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import { signToken } from '../utils/jwt.js'

export async function adminLogin(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash FROM admins WHERE email = ?',
    [email]
  )
  const row = rows[0]
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }

  const token = signToken({ id: row.id, role: 'admin' })
  res.json({ token, admin: { id: row.id, name: row.name, email: row.email } })
}
