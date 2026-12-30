import { Router } from 'express'
import { store } from '../data/store.js'

export const authRouter = Router()

// POST /api/auth/signup
// Body: { email, password, name, role }
authRouter.post('/signup', (req, res) => {
  const { email, password, name, role } = req.body || {}
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password, and name are required' })
  }
  if (store.credentials[email]) {
    return res.status(409).json({ error: 'Email already registered' })
  }
  const userId = store.uid('u')
  const user = {
    userId,
    name,
    email,
    role: role || 'seeker',
    industry: req.body.industry || '',
    bio: req.body.bio || '',
    tags: req.body.tags || [],
    reputationScore: 50,
    linkedInUrl: req.body.linkedInUrl || '',
    isVerified: false,
    introLimitPerMonth: role === 'introducer' ? 999 : 3,
    introsUsedThisMonth: 0,
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
  }
  store.users.push(user)
  store.credentials[email] = { password, userId }
  const token = store.uid('tok')
  store.tokens[token] = userId
  res.status(201).json({ userId, token, user })
})

// POST /api/auth/login
// Body: { email, password }
authRouter.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  const cred = store.credentials[email]
  if (!cred || cred.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  const token = store.uid('tok')
  store.tokens[token] = cred.userId
  const user = store.users.find((u) => u.userId === cred.userId)
  res.json({ userId: cred.userId, token, user })
})
