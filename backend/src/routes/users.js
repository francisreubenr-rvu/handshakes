import { Router } from 'express'
import { store } from '../data/store.js'
import { authRequired } from '../middleware/auth.js'

export const usersRouter = Router()

// GET /api/users/:id
usersRouter.get('/:id', (req, res) => {
  const user = store.users.find((u) => u.userId === req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  // Never expose credentials.
  res.json({ user: stripSecrets(user) })
})

// PATCH /api/users/:id  (auth required)
usersRouter.patch('/:id', authRequired, (req, res) => {
  if (req.params.id !== req.userId) {
    return res.status(403).json({ error: 'Cannot edit another user' })
  }
  const user = store.users.find((u) => u.userId === req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  const allowed = ['name', 'industry', 'bio', 'tags', 'linkedInUrl']
  for (const key of allowed) {
    if (req.body && key in req.body) user[key] = req.body[key]
  }
  user.lastActiveAt = Date.now()
  res.json({ user: stripSecrets(user) })
})

// POST /api/users/verify
// Body: { userId, linkedInUrl }
usersRouter.post('/verify', authRequired, (req, res) => {
  const { userId, linkedInUrl } = req.body || {}
  if (userId !== req.userId) {
    return res.status(403).json({ error: 'Cannot request verification for another user' })
  }
  if (!linkedInUrl) {
    return res.status(400).json({ error: 'linkedInUrl is required' })
  }
  store.verificationRequests.push({
    requestId: store.uid('vr'),
    userId,
    linkedInUrl,
    status: 'pending',
    createdAt: Date.now(),
  })
  res.status(201).json({ status: 'pending' })
})

function stripSecrets(user) {
  const { ...safe } = user
  return safe
}
