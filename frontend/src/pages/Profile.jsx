import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import {
  Avatar,
  ReputationBadge,
  ReputationBar,
  Badge,
} from '../components/ui.jsx'

export default function Profile() {
  const { userId } = useParams()
  const { user: currentUser, refreshUser } = useAuth()
  const targetId = userId || currentUser.userId
  const isOwn = !userId || userId === currentUser.userId

  const [profile, setProfile] = useState(null)
  const [reputation, setReputation] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let active = true
    api.getUser(targetId).then((u) => {
      if (active) {
        setProfile(u)
        setForm({
          name: u.name,
          industry: u.industry,
          bio: u.bio,
          tags: (u.tags || []).join(', '),
          linkedInUrl: u.linkedInUrl || '',
        })
      }
    })
    api.getReputation(targetId).then(setReputation)
    return () => {
      active = false
    }
  }, [targetId])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    try {
      const updated = await api.updateProfile(targetId, {
        name: form.name,
        industry: form.industry,
        bio: form.bio,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        linkedInUrl: form.linkedInUrl,
      })
      setProfile(updated)
      setEditing(false)
      setMsg('Profile saved.')
      if (isOwn) await refreshUser()
    } catch (err) {
      setMsg(err.message || 'Could not save')
    } finally {
      setBusy(false)
    }
  }

  async function requestVerification() {
    if (!form.linkedInUrl) {
      setMsg('Add a LinkedIn URL first.')
      return
    }
    setBusy(true)
    setMsg('')
    try {
      await api.requestVerification({ userId: targetId, linkedInUrl: form.linkedInUrl })
      setMsg('Verification request submitted for review.')
    } catch (err) {
      setMsg(err.message || 'Could not request verification')
    } finally {
      setBusy(false)
    }
  }

  if (!profile || !form) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={profile.name} size="h-16 w-16" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-app-text">{profile.name}</h1>
              <ReputationBadge score={profile.reputationScore} />
              {profile.isVerified && (
                <Badge className="bg-emerald-100 text-emerald-800">✓ Verified</Badge>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {profile.role} · {profile.industry || 'No industry set'}
            </p>
          </div>
          {isOwn && !editing && (
            <button onClick={() => setEditing(true)} className="btn-ghost ml-auto">
              Edit profile
            </button>
          )}
        </div>

        <div className="mt-4 w-full max-w-sm">
          <ReputationBar score={profile.reputationScore} />
        </div>
      </div>

      {editing ? (
        <form onSubmit={save} className="card space-y-4 p-6">
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label className="label">Industry</label>
            <input className="input" value={form.industry} onChange={(e) => set('industry', e.target.value)} />
          </div>
          <div>
            <label className="label">Tags (comma-separated)</label>
            <input className="input" value={form.tags} onChange={(e) => set('tags', e.target.value)} />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea className="input" rows={3} value={form.bio} onChange={(e) => set('bio', e.target.value)} />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input className="input" value={form.linkedInUrl} onChange={(e) => set('linkedInUrl', e.target.value)} placeholder="https://linkedin.com/in/you" />
          </div>
          {msg && <p className="text-sm text-primary">{msg}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      ) : (
        <>
          {profile.bio && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold uppercase text-gray-400">About</h2>
              <p className="mt-2 text-app-text">{profile.bio}</p>
            </div>
          )}
          {profile.tags?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold uppercase text-gray-400">Tags</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {profile.tags.map((t) => (
                  <span key={t} className="badge bg-gray-100 text-gray-600">{t}</span>
                ))}
              </div>
            </div>
          )}
          {reputation?.history?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold uppercase text-gray-400">Reputation activity</h2>
              <ul className="mt-3 space-y-2">
                {reputation.history.slice(-5).reverse().map((h, i) => (
                  <li key={i} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{labelFor(h.action)}</span>
                    <span className={h.delta >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                      {h.delta >= 0 ? '+' : ''}{h.delta}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {isOwn && !profile.isVerified && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold uppercase text-gray-400">Verification</h2>
              <p className="mt-2 text-sm text-gray-600">
                Verified profiles build trust and unlock introductions. Add your LinkedIn URL and request manual verification.
              </p>
              {msg && <p className="mt-2 text-sm text-primary">{msg}</p>}
              <button disabled={busy} onClick={requestVerification} className="btn-primary mt-3">
                Request verification
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function labelFor(action) {
  return {
    approved_intro: 'Approved an introduction',
    rejected_intro: 'Rejected an introduction',
    accepted_intro: 'Introduction accepted by target',
  }[action] || action
}
