import { Router } from 'express'
import { store } from '../data/store.js'
import { authRequired } from '../middleware/auth.js'

export const miscRouter = Router()

// GET /api/reputation/:userId
miscRouter.get('/reputation/:userId', (req, res) => {
  const user = store.users.find((u) => u.userId === req.params.userId)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({
    score: user.reputationScore,
    history: store.reputationHistory[req.params.userId] || [],
  })
})

// GET /api/search?q=&industry=&tag=
miscRouter.get('/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim()
  const { industry, tag } = req.query
  let results = store.users.filter((u) => u.role !== 'admin')
  if (q) {
    results = results.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.industry.toLowerCase().includes(q) ||
        u.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }
  if (industry) results = results.filter((u) => u.industry === industry)
  if (tag) results = results.filter((u) => u.tags.includes(tag))
  res.json({ users: results })
})

// GET /api/admin/verifications  (auth + admin required)
miscRouter.get('/admin/verifications', authRequired, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  res.json({ requests: store.verificationRequests })
})

// POST /api/admin/verifications/:id  { status: "approved" | "rejected" }
miscRouter.post('/admin/verifications/:id', authRequired, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  const status = req.body && req.body.status
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be approved or rejected' })
  }
  const req2 = store.verificationRequests.find((r) => r.requestId === req.params.id)
  if (!req2) return res.status(404).json({ error: 'Verification request not found' })
  req2.status = status
  if (status === 'approved') {
    const u = store.users.find((x) => x.userId === req2.userId)
    if (u) u.isVerified = true
  }
  res.json({ status })
})

// GET /api/admin/stats
miscRouter.get('/admin/stats', authRequired, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  const total = store.users.length
  const verified = store.users.filter((u) => u.isVerified).length
  const intros = store.introductions
  const accepted = intros.filter((i) => i.status === 'accepted').length
  const decided = intros.filter((i) => ['accepted', 'rejected'].includes(i.status)).length
  res.json({
    users: total,
    verified,
    introductions: intros.length,
    acceptanceRate: decided ? Math.round((accepted / decided) * 100) : 0,
    pendingVerifications: store.verificationRequests.filter((r) => r.status === 'pending').length,
  })
})
