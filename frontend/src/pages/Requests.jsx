import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import {
  Avatar,
  ReputationBadge,
  IntroStatusBadge,
  EmptyState,
} from '../components/ui.jsx'

export default function Requests() {
  const { user, refreshUser } = useAuth()
  const [introductions, setIntroductions] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    api.listIntrosForUser(user.userId).then((res) => {
      if (active) {
        setIntroductions(
          (res.introductions || []).sort(
            (a, b) => b.createdAt - a.createdAt,
          ),
        )
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [user.userId, refreshKey])

  async function afterAction() {
    setRefreshKey((k) => k + 1)
    await refreshUser()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Introductions</h1>
        <p className="text-sm text-gray-500">
          Requests you've made, are reviewing, or have been introduced to.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : introductions.length === 0 ? (
        <EmptyState
          title="No introductions yet"
          message="Search the network and request your first introduction."
          actionLabel="Search people"
          actionTo="/search"
        />
      ) : (
        <div className="space-y-4">
          {introductions.map((intro) => (
            <IntroCard
              key={intro.introId}
              intro={intro}
              meId={user.userId}
              myRole={user.role}
              onChange={afterAction}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function IntroCard({ intro, meId, myRole, onChange }) {
  const [a, setA] = useState(null)
  const [b, setB] = useState(null)
  const [c, setC] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tipAmount, setTipAmount] = useState(10)

  useEffect(() => {
    api.getUser(intro.introducerId).then(setA)
    api.getUser(intro.targetId).then(setB)
    api.getUser(intro.seekerId).then(setC)
  }, [intro])

  // What can the current user do?
  const iAmIntroducer = intro.introducerId === meId
  const iAmTarget = intro.targetId === meId
  const iAmSeeker = intro.seekerId === meId
  const canApprove = iAmIntroducer && intro.status === 'pending_A'
  const canOptIn = iAmTarget && intro.status === 'pending_B'
  const canReject =
    (iAmIntroducer && intro.status === 'pending_A') ||
    (iAmTarget && intro.status === 'pending_B')
  const canTip = iAmSeeker && intro.status === 'accepted' && !intro.tipAmount

  async function act(fn) {
    setBusy(true)
    setError('')
    try {
      await fn()
      await onChange()
    } catch (err) {
      setError(err.message || 'Action failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>{c?.name} (seeker)</span>
          <span>→</span>
          <span className="font-medium text-app-text">{a?.name} (introducer)</span>
          <span>→</span>
          <span>{b?.name} (target)</span>
        </div>
        <IntroStatusBadge status={intro.status} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {a && (
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <Avatar name={a.name} size="h-9 w-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-app-text">{a.name}</p>
              <p className="text-xs text-gray-500">{a.industry}</p>
            </div>
            <div className="ml-auto">
              <ReputationBadge score={a.reputationScore} />
            </div>
          </div>
        )}
        {c && (
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <Avatar name={c.name} size="h-9 w-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-app-text">{c.name}</p>
              <p className="text-xs text-gray-500">{c.industry}</p>
            </div>
            <div className="ml-auto">
              <ReputationBadge score={c.reputationScore} />
            </div>
          </div>
        )}
      </div>

      {intro.message && (
        <blockquote className="mt-4 border-l-2 border-primary/40 pl-3 text-sm italic text-gray-600">
          "{intro.message}"
        </blockquote>
      )}
      {intro.reason && (
        <p className="mt-2 text-xs text-gray-400">
          Intent: {intro.reason}
        </p>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {/* Actions */}
      {(canApprove || canOptIn || canReject) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {canApprove && (
            <button
              disabled={busy}
              onClick={() => act(() => api.approveIntro(intro.introId))}
              className="btn-secondary"
            >
              Approve & send to target
            </button>
          )}
          {canOptIn && (
            <button
              disabled={busy}
              onClick={() => act(() => api.acceptIntro(intro.introId))}
              className="btn-secondary"
            >
              Accept introduction (opt in)
            </button>
          )}
          {canReject && (
            <button
              disabled={busy}
              onClick={() => act(() => api.rejectIntro(intro.introId))}
              className="btn-danger"
            >
              {iAmIntroducer ? 'Reject request' : 'Decline introduction'}
            </button>
          )}
        </div>
      )}

      {/* Tipping */}
      {canTip && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 p-3">
          <p className="text-sm text-amber-900">
            {a?.name} made a successful introduction. Say thanks with a tip.
          </p>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-gray-500">$</span>
            <input
              type="number"
              min={1}
              max={500}
              className="input w-24"
              value={tipAmount}
              onChange={(e) => setTipAmount(Number(e.target.value))}
            />
            <button
              disabled={busy}
              onClick={() =>
                act(() => api.tipIntro(intro.introId, Number(tipAmount)))
              }
              className="btn-accent"
            >
              Tip ${tipAmount}
            </button>
          </div>
        </div>
      )}

      {intro.tipAmount > 0 && (
        <p className="mt-3 text-xs text-emerald-700">
          ✓ Tipped ${intro.tipAmount} to {a?.name}
        </p>
      )}
    </div>
  )
}
