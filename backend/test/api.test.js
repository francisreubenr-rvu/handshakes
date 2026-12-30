import { test } from 'node:test'
import assert from 'node:assert/strict'
import { store } from '../src/data/store.js'
import { app } from '../src/server.js'
import http from 'node:http'

// Lightweight supertest-like helper using the Express app directly.
function request(server, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const { port } = server.address()
    const data = body ? JSON.stringify(body) : null
    const req = http.request(
      {
        method,
        host: '127.0.0.1',
        port,
        path,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
          ...headers,
        },
      },
      (res) => {
        let buf = ''
        res.on('data', (c) => (buf += c))
        res.on('end', () => {
          let json = null
          try {
            json = JSON.parse(buf)
          } catch {
            // not json
          }
          resolve({ status: res.statusCode, body: json, raw: buf })
        })
      },
    )
    req.on('error', reject)
    if (data) req.write(data)
    req.end()
  })
}

async function withServer(fn) {
  const server = app.listen(0)
  try {
    await fn(server)
  } finally {
    server.close()
  }
}

test('health check returns ok', async () => {
  await withServer(async (server) => {
    const res = await request(server, 'GET', '/api/health')
    assert.equal(res.status, 200)
    assert.equal(res.body.ok, true)
  })
})

test('signup creates a user and returns a token', async () => {
  store.reset()
  await withServer(async (server) => {
    const res = await request(server, 'POST', '/api/auth/signup', {
      email: 'new@test.com',
      password: 'pw',
      name: 'New User',
      role: 'seeker',
    })
    assert.equal(res.status, 201)
    assert.ok(res.body.token)
    assert.equal(res.body.user.name, 'New User')
    assert.equal(res.body.user.reputationScore, 50)
  })
})

test('duplicate signup is rejected', async () => {
  store.reset()
  await withServer(async (server) => {
    await request(server, 'POST', '/api/auth/signup', {
      email: 'dup@test.com',
      password: 'pw',
      name: 'Dup',
      role: 'seeker',
    })
    const res = await request(server, 'POST', '/api/auth/signup', {
      email: 'dup@test.com',
      password: 'pw',
      name: 'Dup2',
      role: 'seeker',
    })
    assert.equal(res.status, 409)
  })
})

test('login returns token and user', async () => {
  store.reset()
  await withServer(async (server) => {
    const res = await request(server, 'POST', '/api/auth/login', {
      email: 'chloe@handshakes.app',
      password: 'chloe',
    })
    assert.equal(res.status, 200)
    assert.equal(res.body.user.userId, 'u_c1')
  })
})

test('intro request requires auth', async () => {
  store.reset()
  await withServer(async (server) => {
    const res = await request(server, 'POST', '/api/intros/request', {
      seekerId: 'u_c1',
      introducerId: 'u_a1',
      targetId: 'u_b1',
      message: 'hi',
    })
    assert.equal(res.status, 401)
  })
})

test('full intro flow: request -> approve -> accept -> tip', async () => {
  store.reset()
  await withServer(async (server) => {
    // Login as Chloe (seeker)
    const seeker = await request(server, 'POST', '/api/auth/login', {
      email: 'chloe@handshakes.app',
      password: 'chloe',
    })
    const seekerToken = seeker.body.token
    const auth = { Authorization: `Bearer ${seekerToken}` }

    // Request intro
    const req = await request(
      server,
      'POST',
      '/api/intros/request',
      { seekerId: 'u_c1', introducerId: 'u_a1', targetId: 'u_b1', message: 'Let us connect.', reason: 'Collaboration' },
      auth,
    )
    assert.equal(req.status, 201)
    const introId = req.body.introId

    // Seeker cannot approve (not introducer)
    const badApprove = await request(server, 'POST', `/api/intros/${introId}/approve`, {}, auth)
    assert.equal(badApprove.status, 403)

    // Login as Aisha (introducer) and approve
    const introducer = await request(server, 'POST', '/api/auth/login', {
      email: 'aisha@handshakes.app',
      password: 'aisha',
    })
    const introToken = { Authorization: `Bearer ${introducer.body.token}` }
    const approve = await request(server, 'POST', `/api/intros/${introId}/approve`, {}, introToken)
    assert.equal(approve.status, 200)
    assert.equal(approve.body.status, 'approved_A')

    // Login as Ben (target) and accept (opt in)
    const target = await request(server, 'POST', '/api/auth/login', {
      email: 'ben@handshakes.app',
      password: 'ben',
    })
    const targetToken = { Authorization: `Bearer ${target.body.token}` }
    const accept = await request(server, 'POST', `/api/intros/${introId}/accept`, {}, targetToken)
    assert.equal(accept.status, 200)
    assert.equal(accept.body.status, 'accepted')

    // Seeker tips
    const tip = await request(server, 'POST', `/api/intros/${introId}/tip`, { amount: 25 }, auth)
    assert.equal(tip.status, 200)
    assert.equal(tip.body.tipAmount, 25)

    // Reputation updated for both seeker and introducer (+5 each)
    const repSeeker = await request(server, 'GET', '/api/reputation/u_c1')
    assert.equal(repSeeker.status, 200)
    assert.ok(repSeeker.body.score > 61, `seeker score should increase, got ${repSeeker.body.score}`)
  })
})

test('reject by target decreases seeker reputation', async () => {
  store.reset()
  await withServer(async (server) => {
    const seeker = await request(server, 'POST', '/api/auth/login', {
      email: 'chloe@handshakes.app',
      password: 'chloe',
    })
    const auth = { Authorization: `Bearer ${seeker.body.token}` }
    const req = await request(
      server,
      'POST',
      '/api/intros/request',
      { seekerId: 'u_c1', introducerId: 'u_a1', targetId: 'u_b1', message: 'hello' },
      auth,
    )
    const introId = req.body.introId

    const introducer = await request(server, 'POST', '/api/auth/login', {
      email: 'aisha@handshakes.app',
      password: 'aisha',
    })
    await request(server, 'POST', `/api/intros/${introId}/approve`, {}, {
      Authorization: `Bearer ${introducer.body.token}`,
    })

    const target = await request(server, 'POST', '/api/auth/login', {
      email: 'ben@handshakes.app',
      password: 'ben',
    })
    const reject = await request(
      server,
      'POST',
      `/api/intros/${introId}/reject`,
      { reason: 'not relevant' },
      { Authorization: `Bearer ${target.body.token}` },
    )
    assert.equal(reject.status, 200)
    assert.equal(reject.body.status, 'rejected')

    const rep = await request(server, 'GET', '/api/reputation/u_c1')
    assert.ok(rep.body.score < 61, `seeker score should decrease, got ${rep.body.score}`)
  })
})

test('monthly limit blocks extra requests', async () => {
  store.reset()
  await withServer(async (server) => {
    const seeker = await request(server, 'POST', '/api/auth/login', {
      email: 'chloe@handshakes.app',
      password: 'chloe',
    })
    const auth = { Authorization: `Bearer ${seeker.body.token}` }
    const chloe = store.users.find((u) => u.userId === 'u_c1')
    chloe.introLimitPerMonth = 1
    chloe.introsUsedThisMonth = 1

    const res = await request(
      server,
      'POST',
      '/api/intros/request',
      { seekerId: 'u_c1', introducerId: 'u_a1', targetId: 'u_b1', message: 'x' },
      auth,
    )
    assert.equal(res.status, 429)
  })
})

test('search returns non-admin users', async () => {
  store.reset()
  await withServer(async (server) => {
    const res = await request(server, 'GET', '/api/search?q=ai')
    assert.equal(res.status, 200)
    assert.ok(res.body.users.length > 0)
    assert.ok(res.body.users.every((u) => u.role !== 'admin'))
  })
})

test('admin can resolve verification and non-admin cannot', async () => {
  store.reset()
  await withServer(async (server) => {
    // Non-admin
    const seeker = await request(server, 'POST', '/api/auth/login', {
      email: 'chloe@handshakes.app',
      password: 'chloe',
    })
    const denied = await request(
      server,
      'POST',
      '/api/admin/verifications/vr_1',
      { status: 'approved' },
      { Authorization: `Bearer ${seeker.body.token}` },
    )
    assert.equal(denied.status, 403)

    // Admin
    const admin = await request(server, 'POST', '/api/auth/login', {
      email: 'admin@handshakes.app',
      password: 'admin',
    })
    const ok = await request(
      server,
      'POST',
      '/api/admin/verifications/vr_1',
      { status: 'approved' },
      { Authorization: `Bearer ${admin.body.token}` },
    )
    assert.equal(ok.status, 200)
    assert.equal(ok.body.status, 'approved')

    // The user is now verified
    const userRes = await request(server, 'GET', '/api/users/u_c1')
    assert.equal(userRes.body.user.isVerified, true)
  })
})
