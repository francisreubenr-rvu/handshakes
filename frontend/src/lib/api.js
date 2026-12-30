// API client. Tries the real backend first (proxied via Vite /api -> :3001);
// falls back to an in-memory store seeded from data/seed.js so the MVP is
// fully runnable without a Firebase project. Components call api.* only.

import {
  seedUsers,
  seedIntroductions,
  seedVerificationRequests,
  reputationHistory,
} from '../data/seed.js'

const API_BASE = '/api'
const BACKEND_TIMEOUT = 1200 // ms — if backend doesn't answer, use mock

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// In-memory store, isolated per session.
const store = {
  users: deepClone(seedUsers),
  introductions: deepClone(seedIntroductions),
  verificationRequests: deepClone(seedVerificationRequests),
  reputationHistory: deepClone(reputationHistory),
  // simple username -> userId map for the mock auth
  credentials: {
    'admin@handshakes.app': { password: 'admin', userId: 'u_admin' },
    'aisha@handshakes.app': { password: 'aisha', userId: 'u_a1' },
    'ben@handshakes.app': { password: 'ben', userId: 'u_b1' },
    'chloe@handshakes.app': { password: 'chloe', userId: 'u_c1' },
    'daniel@handshakes.app': { password: 'daniel', userId: 'u_a2' },
    'elena@handshakes.app': { password: 'elena', userId: 'u_b2' },
  },
  tokens: {},
}

let useMock = false

async function http(path, options = {}) {
  if (useMock) return null
  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), BACKEND_TIMEOUT)
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
      signal: controller.signal,
    })
    clearTimeout(t)
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`)
      err.status = res.status
      try {
        err.body = await res.json()
      } catch {
        // ignore parse error
      }
      throw err
    }
    return res.json()
  } catch (e) {
    clearTimeout(t)
    // Network/abort/timeout -> fall back to mock.
    useMock = true
    return null
  }
}

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

function applyReputationDelta(userId, delta, action) {
  const u = store.users.find((x) => x.userId === userId)
  if (!u) return
  u.reputationScore = Math.max(0, Math.min(100, u.reputationScore + delta))
  store.reputationHistory[userId] ||= []
  store.reputationHistory[userId].push({ action, delta, timestamp: Date.now() })
}

// ---------- Mock implementations ----------

const mock = {
  async signup({ email, password, name, role }) {
    if (store.credentials[email]) {
      const e = new Error('Email already registered')
      e.status = 409
      throw e
    }
    const userId = uid('u')
    const user = {
      userId,
      name,
      email,
      role: role || 'seeker',
      industry: '',
      bio: '',
      tags: [],
      reputationScore: 50,
      linkedInUrl: '',
      isVerified: false,
      introLimitPerMonth: role === 'introducer' ? 999 : 3,
      introsUsedThisMonth: 0,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    }
    store.users.push(user)
    store.credentials[email] = { password, userId }
    const token = uid('tok')
    store.tokens[token] = userId
    return { userId, token, user }
  },

  async login({ email, password }) {
    const cred = store.credentials[email]
    if (!cred || cred.password !== password) {
      const e = new Error('Invalid credentials')
      e.status = 401
      throw e
    }
    const token = uid('tok')
    store.tokens[token] = cred.userId
    const user = store.users.find((u) => u.userId === cred.userId)
    return { userId: cred.userId, token, user }
  },

  async getUser(id) {
    const u = store.users.find((x) => x.userId === id)
    if (!u) {
      const e = new Error('Not found')
      e.status = 404
      throw e
    }
    return u
  },

  async updateProfile(id, patch) {
    const u = store.users.find((x) => x.userId === id)
    if (!u) {
      const e = new Error('Not found')
      e.status = 404
      throw e
    }
    Object.assign(u, patch)
    return u
  },

  async verify({ userId, linkedInUrl }) {
    store.verificationRequests.push({
      requestId: uid('vr'),
      userId,
      linkedInUrl,
      status: 'pending',
      createdAt: Date.now(),
    })
    return { status: 'pending' }
  },

  async requestIntro({ seekerId, introducerId, targetId, message, reason }) {
    const seeker = store.users.find((u) => u.userId === seekerId)
    if (!seeker) {
      const e = new Error('Seeker not found')
      e.status = 404
      throw e
    }
    if (seeker.introsUsedThisMonth >= seeker.introLimitPerMonth) {
      const e = new Error('Monthly introduction limit reached. Upgrade to Premium for unlimited requests.')
      e.status = 429
      throw e
    }
    seeker.introsUsedThisMonth += 1
    const intro = {
      introId: uid('i'),
      seekerId,
      introducerId,
      targetId,
      message,
      reason: reason || '',
      status: 'pending_A',
      createdAt: Date.now(),
      resolvedAt: null,
      tipAmount: 0,
    }
    store.introductions.push(intro)
    return { introId: intro.introId, status: 'pending' }
  },

  async approveIntro(id) {
    const intro = store.introductions.find((x) => x.introId === id)
    if (!intro) throw404()
    if (intro.status !== 'pending_A') throw new Error('Cannot approve')
    intro.status = 'pending_B'
    applyReputationDelta(intro.introducerId, 5, 'approved_intro')
    return { status: 'approved_A' }
  },

  async acceptIntro(id) {
    const intro = store.introductions.find((x) => x.introId === id)
    if (!intro) throw404()
    if (intro.status !== 'pending_B') throw new Error('Cannot accept')
    intro.status = 'accepted'
    intro.resolvedAt = Date.now()
    applyReputationDelta(intro.seekerId, 5, 'accepted_intro')
    applyReputationDelta(intro.introducerId, 5, 'accepted_intro')
    return { status: 'accepted' }
  },

  async rejectIntro(id, { reason } = {}) {
    const intro = store.introductions.find((x) => x.introId === id)
    if (!intro) throw404()
    if (!['pending_A', 'pending_B'].includes(intro.status)) {
      throw new Error('Cannot reject')
    }
    const wasByA = intro.status === 'pending_A'
    intro.status = 'rejected'
    intro.resolvedAt = Date.now()
    intro.rejectReason = reason || ''
    if (wasByA) applyReputationDelta(intro.introducerId, -5, 'rejected_intro')
    else applyReputationDelta(intro.seekerId, -10, 'rejected_intro')
    return { status: 'rejected' }
  },

  async tipIntro(id, amount) {
    const intro = store.introductions.find((x) => x.introId === id)
    if (!intro) throw404()
    if (intro.status !== 'accepted') throw new Error('Can only tip after accepted intro')
    intro.tipAmount = amount
    return { status: 'tipped', tipAmount: amount }
  },

  async getReputation(userId) {
    return {
      score:
        store.users.find((u) => u.userId === userId)?.reputationScore ?? 0,
      history: store.reputationHistory[userId] || [],
    }
  },

  async search({ query, filters }) {
    const q = (query || '').toLowerCase().trim()
    const industry = filters?.industry
    const tag = filters?.tag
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
    return { users: results }
  },

  async listIntrosForUser(userId) {
    const mine = store.introductions.filter(
      (i) =>
        i.seekerId === userId ||
        i.introducerId === userId ||
        i.targetId === userId,
    )
    return { introductions: mine }
  },

  async listVerificationRequests() {
    return { requests: store.verificationRequests }
  },

  async resolveVerification(requestId, status) {
    const req = store.verificationRequests.find((r) => r.requestId === requestId)
    if (!req) throw404()
    req.status = status
    if (status === 'approved') {
      const u = store.users.find((x) => x.userId === req.userId)
      if (u) u.isVerified = true
    }
    return { status }
  },

  async adminStats() {
    const total = store.users.length
    const verified = store.users.filter((u) => u.isVerified).length
    const intros = store.introductions
    const accepted = intros.filter((i) => i.status === 'accepted').length
    const decided = intros.filter((i) =>
      ['accepted', 'rejected'].includes(i.status),
    ).length
    return {
      users: total,
      verified,
      introductions: intros.length,
      acceptanceRate: decided ? Math.round((accepted / decided) * 100) : 0,
      pendingVerifications: store.verificationRequests.filter(
        (r) => r.status === 'pending',
      ).length,
    }
  },
}

function throw404() {
  const e = new Error('Not found')
  e.status = 404
  throw e
}

// ---------- Public API ----------

export const api = {
  async signup(body) {
    const r = await http('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    if (r) return r
    return mock.signup(body)
  },

  async login(body) {
    const r = await http('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    if (r) return r
    return mock.login(body)
  },

  async getUser(id) {
    const r = await http(`/users/${id}`)
    if (r) return r.user ?? r
    return mock.getUser(id)
  },

  async updateProfile(id, patch) {
    const r = await http(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    })
    if (r) return r.user ?? r
    return mock.updateProfile(id, patch)
  },

  async requestVerification(body) {
    const r = await http('/users/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    if (r) return r
    return mock.verify(body)
  },

  async requestIntro(body) {
    const r = await http('/intros/request', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    if (r) return r
    return mock.requestIntro(body)
  },

  async approveIntro(id) {
    const r = await http(`/intros/${id}/approve`, { method: 'POST' })
    if (r) return r
    return mock.approveIntro(id)
  },

  async acceptIntro(id) {
    const r = await http(`/intros/${id}/accept`, { method: 'POST' })
    if (r) return r
    return mock.acceptIntro(id)
  },

  async rejectIntro(id, body) {
    const r = await http(`/intros/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify(body || {}),
    })
    if (r) return r
    return mock.rejectIntro(id, body)
  },

  async tipIntro(id, amount) {
    const r = await http(`/intros/${id}/tip`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    })
    if (r) return r
    return mock.tipIntro(id, amount)
  },

  async getReputation(userId) {
    const r = await http(`/reputation/${userId}`)
    if (r) return r
    return mock.getReputation(userId)
  },

  async search(query, filters) {
    const qs = new URLSearchParams()
    if (query) qs.set('q', query)
    if (filters?.industry) qs.set('industry', filters.industry)
    if (filters?.tag) qs.set('tag', filters.tag)
    const r = await http(`/search?${qs.toString()}`)
    if (r) return r
    return mock.search({ query, filters })
  },

  async listIntrosForUser(userId) {
    const r = await http(`/intros?userId=${userId}`)
    if (r) return r
    return mock.listIntrosForUser(userId)
  },

  async listVerificationRequests() {
    const r = await http('/admin/verifications')
    if (r) return r
    return mock.listVerificationRequests()
  },

  async resolveVerification(requestId, status) {
    const r = await http(`/admin/verifications/${requestId}`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    })
    if (r) return r
    return mock.resolveVerification(requestId, status)
  },

  async adminStats() {
    const r = await http('/admin/stats')
    if (r) return r
    return mock.adminStats()
  },
}
