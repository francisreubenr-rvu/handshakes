import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { Avatar, ReputationBadge } from '../components/ui.jsx'

export default function RequestIntro() {
  const { introducerId, targetId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [introducer, setIntroducer] = useState(null)
  const [target, setTarget] = useState(null)
  const [message, setMessage] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getUser(introducerId).then(setIntroducer)
    api.getUser(targetId).then(setTarget)
  }, [introducerId, targetId])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api.requestIntro({
        seekerId: user.userId,
        introducerId,
        targetId,
        message,
        reason,
      })
      navigate('/requests')
    } catch (err) {
      setError(err.message || 'Could not submit request')
    } finally {
      setBusy(false)
    }
  }

  if (!introducer || !target) {
    return <p className="text-sm text-gray-500">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link to="/search" className="text-sm text-primary hover:underline">← Back to search</Link>
        <h1 className="mt-2 text-2xl font-bold text-app-text">Request an introduction</h1>
        <p className="text-sm text-gray-500">
          Your request goes to the introducer first. If approved, the target decides whether to opt in.
        </p>
      </div>

      {/* Parties */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-400">Introducer (A)</p>
          <div className="flex items-center gap-3">
            <Avatar name={introducer.name} />
            <div>
              <p className="font-semibold text-app-text">{introducer.name}</p>
              <p className="text-sm text-gray-500">{introducer.industry}</p>
            </div>
            <div className="ml-auto">
              <ReputationBadge score={introducer.reputationScore} />
            </div>
          </div>
        </div>
        <div className="card p-5">
          <p className="mb-3 text-xs font-semibold uppercase text-gray-400">Target (B)</p>
          <div className="flex items-center gap-3">
            <Avatar name={target.name} />
            <div>
              <p className="font-semibold text-app-text">{target.name}</p>
              <p className="text-sm text-gray-500">{target.industry}</p>
            </div>
            <div className="ml-auto">
              <ReputationBadge score={target.reputationScore} />
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="reason">Why do you want to meet {target.name.split(' ')[0]}?</label>
          <textarea
            id="reason"
            required
            rows={2}
            className="input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Briefly explain your intent and what you hope to gain."
          />
        </div>
        <div>
          <label className="label" htmlFor="message">Message to {target.name.split(' ')[0]}</label>
          <textarea
            id="message"
            required
            rows={4}
            className="input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="The message the target will read before deciding to opt in."
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <Link to="/search" className="btn-ghost">Cancel</Link>
          <button type="submit" disabled={busy} className="btn-primary flex-1">
            {busy ? 'Sending request…' : 'Send request to introducer'}
          </button>
        </div>
        <p className="text-xs text-gray-400">
          You have {Math.max(0, user.introLimitPerMonth - user.introsUsedThisMonth)} of {user.introLimitPerMonth} monthly requests remaining.
        </p>
      </form>
    </div>
  )
}
