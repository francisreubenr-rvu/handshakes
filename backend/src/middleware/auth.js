import { store } from '../data/store.js'

// Simple token-based auth. In production this is Firebase Auth / Auth0.
// Tokens are issued by /api/auth/signup and /api/auth/login.
export function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  const userId = token && store.tokens[token]
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' })
  }
  req.userId = userId
  const user = store.users.find((u) => u.userId === userId)
  req.user = user
  next()
}

export function adminRequired(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}
