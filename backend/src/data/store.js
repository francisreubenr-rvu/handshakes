// In-memory data models mirroring the Firestore schema in the PRD.
// This lets the REST API run standalone for the MVP without a live Firebase
// project. Swapping this module for a Firestore-backed store requires no
// changes to the route handlers.

import { seedUsers, seedIntroductions, seedVerificationRequests } from './seed.js'

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

class Store {
  constructor() {
    this.users = clone(seedUsers)
    this.introductions = clone(seedIntroductions)
    this.verificationRequests = clone(seedVerificationRequests)
    this.reputationHistory = {}
    this.credentials = {} // email -> { password, userId }
    this.tokens = {} // token -> userId
    this._seedCredentials()
  }

  _seedCredentials() {
    const passwords = {
      admin: 'admin',
      aisha: 'aisha',
      ben: 'ben',
      chloe: 'chloe',
      daniel: 'daniel',
      elena: 'elena',
    }
    for (const u of this.users) {
      const first = u.email.split('@')[0]
      const pw = passwords[first]
      if (pw) this.credentials[u.email] = { password: pw, userId: u.userId }
    }
  }

  reset() {
    this.users = clone(seedUsers)
    this.introductions = clone(seedIntroductions)
    this.verificationRequests = clone(seedVerificationRequests)
    this.reputationHistory = {}
    this.credentials = {}
    this.tokens = {}
    this._seedCredentials()
  }

  uid(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
  }

  applyReputationDelta(userId, delta, action) {
    const u = this.users.find((x) => x.userId === userId)
    if (!u) return
    u.reputationScore = Math.max(0, Math.min(100, u.reputationScore + delta))
    this.reputationHistory[userId] ||= []
    this.reputationHistory[userId].push({ action, delta, timestamp: Date.now() })
  }
}

export const store = new Store()
