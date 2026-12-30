import { Router } from 'express'
import { store } from '../data/store.js'
import { authRequired } from '../middleware/auth.js'

export const introsRouter = Router()

// GET /api/intros?userId=...
introsRouter.get('/', (req, res) => {
  const { userId } = req.query
  let intros = store.introductions
  if (userId) {
    intros = intros.filter(
      (i) => i.seekerId === userId || i.introducerId === userId || i.targetId === userId,
    )
  }
  res.json({ introductions: intros })
})

// POST /api/intros/request
// Body: { seekerId, introducerId, targetId, message, reason }
introsRouter.post('/request', authRequired, (req, res) => {
  const { seekerId, introducerId, targetId, message } = req.body || {}
  if (seekerId !== req.userId) {
    return res.status(403).json({ error: 'Can only request intros for yourself' })
  }
  if (!introducerId || !targetId || !message) {
    return res.status(400).json({ error: 'introducerId, targetId, and message are required' })
  }
  const seeker = store.users.find((u) => u.userId === seekerId)
  if (!seeker) return res.status(404).json({ error: 'Seeker not found' })
  if (seeker.introsUsedThisMonth >= seeker.introLimitPerMonth) {
    return res
      .status(429)
      .json({ error: 'Monthly introduction limit reached. Upgrade to Premium for unlimited requests.' })
  }
  seeker.introsUsedThisMonth += 1
  const intro = {
    introId: store.uid('i'),
    seekerId,
    introducerId,
    targetId,
    message,
    reason: req.body.reason || '',
    status: 'pending_A',
    createdAt: Date.now(),
    resolvedAt: null,
    tipAmount: 0,
  }
  store.introductions.push(intro)
  res.status(201).json({ introId: intro.introId, status: 'pending' })
})

// POST /api/intros/:id/approve  (introducer A approves)
introsRouter.post('/:id/approve', authRequired, (req, res) => {
  const intro = store.introductions.find((i) => i.introId === req.params.id)
  if (!intro) return res.status(404).json({ error: 'Introduction not found' })
  if (intro.introducerId !== req.userId) {
    return res.status(403).json({ error: 'Only the introducer can approve' })
  }
  if (intro.status !== 'pending_A') {
    return res.status(409).json({ error: 'Introduction is not awaiting introducer approval' })
  }
  intro.status = 'pending_B'
  store.applyReputationDelta(intro.introducerId, 5, 'approved_intro')
  res.json({ status: 'approved_A' })
})

// POST /api/intros/:id/accept  (target B opts in)
introsRouter.post('/:id/accept', authRequired, (req, res) => {
  const intro = store.introductions.find((i) => i.introId === req.params.id)
  if (!intro) return res.status(404).json({ error: 'Introduction not found' })
  if (intro.targetId !== req.userId) {
    return res.status(403).json({ error: 'Only the target can accept' })
  }
  if (intro.status !== 'pending_B') {
    return res.status(409).json({ error: 'Introduction is not awaiting target opt-in' })
  }
  intro.status = 'accepted'
  intro.resolvedAt = Date.now()
  store.applyReputationDelta(intro.seekerId, 5, 'accepted_intro')
  store.applyReputationDelta(intro.introducerId, 5, 'accepted_intro')
  res.json({ status: 'accepted' })
})

// POST /api/intros/:id/reject  (A or B rejects)
// Body: { userId, reason }
introsRouter.post('/:id/reject', authRequired, (req, res) => {
  const intro = store.introductions.find((i) => i.introId === req.params.id)
  if (!intro) return res.status(404).json({ error: 'Introduction not found' })
  const isIntroducer = intro.introducerId === req.userId
  const isTarget = intro.targetId === req.userId
  if (!isIntroducer && !isTarget) {
    return res.status(403).json({ error: 'Only the introducer or target can reject' })
  }
  if (!['pending_A', 'pending_B'].includes(intro.status)) {
    return res.status(409).json({ error: 'Introduction can no longer be rejected' })
  }
  const wasByA = intro.status === 'pending_A'
  intro.status = 'rejected'
  intro.resolvedAt = Date.now()
  intro.rejectReason = (req.body && req.body.reason) || ''
  if (wasByA) store.applyReputationDelta(intro.introducerId, -5, 'rejected_intro')
  else store.applyReputationDelta(intro.seekerId, -10, 'rejected_intro')
  res.json({ status: 'rejected' })
})

// POST /api/intros/:id/tip  (seeker C tips introducer A)
// Body: { amount }
introsRouter.post('/:id/tip', authRequired, (req, res) => {
  const intro = store.introductions.find((i) => i.introId === req.params.id)
  if (!intro) return res.status(404).json({ error: 'Introduction not found' })
  if (intro.seekerId !== req.userId) {
    return res.status(403).json({ error: 'Only the seeker can tip' })
  }
  if (intro.status !== 'accepted') {
    return res.status(409).json({ error: 'Can only tip after an accepted intro' })
  }
  const amount = Number(req.body && req.body.amount)
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number' })
  }
  intro.tipAmount = amount
  res.json({ status: 'tipped', tipAmount: amount })
})
