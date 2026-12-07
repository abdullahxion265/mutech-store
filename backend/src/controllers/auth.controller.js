import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import { signToken } from '../utils/jwt.js'

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function signup(req, res) {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are all required.' })
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' })
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email])
  if (existing.length > 0) {
    return res.status(409).json({ error: 'An account with that email already exists.' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  )

  const user = { id: result.insertId, name, email }
  const token = signToken({ id: user.id, role: 'buyer' })
  res.status(201).json({ token, user })
}

export async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = ?',
    [email]
  )
  const row = rows[0]
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }

  const token = signToken({ id: row.id, role: 'buyer' })
  res.json({ token, user: { id: row.id, name: row.name, email: row.email } })
}

export async function me(req, res) {
  const [rows] = await pool.query('SELECT id, name, email FROM users WHERE id = ?', [req.user.id])
  if (!rows[0]) return res.status(404).json({ error: 'Account not found.' })
  res.json({ user: rows[0] })
}

// Saves the mobile app's Expo push token against the logged-in buyer, so we
// can notify them if a device they've bookmarked changes price or
// availability. One token per user — the most recent device to register
// replaces any previous one.
export async function savePushToken(req, res) {
  const { token } = req.body
  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'A valid push token is required.' })
  }
  await pool.query('UPDATE users SET push_token = ? WHERE id = ?', [token, req.user.id])
  res.json({ message: 'Push token saved.' })
}
