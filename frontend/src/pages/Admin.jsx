import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { Avatar, Badge, EmptyState } from '../components/ui.jsx'

export default function Admin() {
  const [stats, setStats] = useState(null)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  async function load() {
    const [s, r] = await Promise.all([
      api.adminStats(),
      api.listVerificationRequests(),
    ])
    setStats(s)
    setRequests(r.requests || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function resolve(requestId, status) {
    setBusy(true)
    try {
      await api.resolveVerification(requestId, status)
      await load()
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>

  const pending = requests.filter((r) => r.status === 'pending')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Admin dashboard</h1>
        <p className="text-sm text-gray-500">Verify users, monitor abuse, and track platform health.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={stats.users} />
        <StatCard label="Verified users" value={stats.verified} />
        <StatCard label="Introductions" value={stats.introductions} />
        <StatCard label="Acceptance rate" value={`${stats.acceptanceRate}%`} />
      </div>

      {/* Verification queue */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-app-text">Verification queue</h2>
          <Badge className="bg-amber-100 text-amber-800">{pending.length} pending</Badge>
        </div>

        {pending.length === 0 ? (
          <EmptyState title="No pending verifications" message="The queue is clear." />
        ) : (
          <div className="card divide-y divide-gray-100">
            {pending.map((req) => (
              <VerificationRow key={req.requestId} req={req} busy={busy} onResolve={resolve} />
            ))}
          </div>
        )}
      </section>

      {/* Recent requests (all statuses) */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-app-text">All verification requests</h2>
        <div className="card divide-y divide-gray-100">
          {requests.map((req) => (
            <div key={req.requestId} className="flex items-center justify-between p-4 text-sm">
              <span className="font-mono text-gray-500">{req.userId}</span>
              <a href={req.linkedInUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                {req.linkedInUrl}
              </a>
              <span
                className={`badge ${
                  req.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : req.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                }`}
              >
                {req.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-app-text">{value}</p>
    </div>
  )
}

function VerificationRow({ req, busy, onResolve }) {
  const [user, setUser] = useState(null)
  useEffect(() => {
    api.getUser(req.userId).then(setUser)
  }, [req.userId])
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex items-center gap-3">
        {user && <Avatar name={user.name} size="h-9 w-9" />}
        <div>
          <p className="font-medium text-app-text">{user?.name || req.userId}</p>
          <a href={req.linkedInUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
            {req.linkedInUrl}
          </a>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          disabled={busy}
          onClick={() => onResolve(req.requestId, 'approved')}
          className="btn-secondary"
        >
          Approve
        </button>
        <button
          disabled={busy}
          onClick={() => onResolve(req.requestId, 'rejected')}
          className="btn-danger"
        >
          Reject
        </button>
      </div>
    </div>
  )
}
