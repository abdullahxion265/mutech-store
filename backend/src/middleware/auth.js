import { verifyToken } from '../utils/jwt.js'

function extractToken(req) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')
  return scheme === 'Bearer' ? token : null
}

// Attaches req.user = { id, role } if a valid token is present; 401 otherwise.
export function requireAuth(req, res, next) {
  const token = extractToken(req)
  if (!token) return res.status(401).json({ error: 'Sign in required.' })

  try {
    req.user = verifyToken(token)
    next()
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })
  }
}

// Use after requireAuth to restrict a route to admin-role tokens only.
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' })
  }
  next()
}

// Like requireAuth, but doesn't fail if there's no token — used on public
// routes that behave slightly differently for a signed-in buyer (e.g. so the
// device list can flag which items the current buyer has bookmarked).
export function attachUserIfPresent(req, _res, next) {
  const token = extractToken(req)
  if (token) {
    try {
      req.user = verifyToken(token)
    } catch {
      // ignore invalid/expired token on optional routes
    }
  }
  next()
}
