import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const steps = ['Account', 'Profile', 'Verify']

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    role: 'seeker',
    industry: '',
    bio: '',
    tags: '',
    linkedInUrl: '',
  })

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function next(e) {
    e.preventDefault()
    setError('')
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signup({
        email: form.email,
        password: form.password,
        name: form.name,
        role: form.role,
        industry: form.industry,
        bio: form.bio,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        linkedInUrl: form.linkedInUrl,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Sign-up failed')
      setStep(0)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-app-text">Join Handshakes</h1>

        {/* Progress */}
        <div className="mt-4 flex items-center gap-2">
          {steps.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                  i <= step ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                }`}
              >
                {i + 1}
              </div>
              <span className={`text-xs ${i <= step ? 'text-app-text' : 'text-gray-400'}`}>
                {label}
              </span>
              {i < steps.length - 1 && <div className="h-px flex-1 bg-gray-200" />}
            </div>
          ))}
        </div>

        <form onSubmit={step < steps.length - 1 ? next : handleSubmit} className="mt-6 space-y-4">
          {step === 0 && (
            <>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  required
                  className="input"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  required
                  className="input"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="Create a password"
                />
              </div>
              <div>
                <label className="label">I want to…</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => set('role', e.target.value)}
                >
                  <option value="seeker">Request introductions (Seeker)</option>
                  <option value="introducer">Make introductions (Introducer)</option>
                  <option value="target">Be introduced to (Target)</option>
                </select>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <label className="label">Full name</label>
                <input
                  required
                  className="input"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="label">Industry / field</label>
                <input
                  className="input"
                  value={form.industry}
                  onChange={(e) => set('industry', e.target.value)}
                  placeholder="e.g. AI Research"
                />
              </div>
              <div>
                <label className="label">Tags (comma-separated)</label>
                <input
                  className="input"
                  value={form.tags}
                  onChange={(e) => set('tags', e.target.value)}
                  placeholder="AI Researcher, ML, Mentor"
                />
              </div>
              <div>
                <label className="label">Short bio</label>
                <textarea
                  className="input"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => set('bio', e.target.value)}
                  placeholder="Tell people who you are and what you're working on."
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="label">LinkedIn URL (for verification)</label>
                <input
                  type="url"
                  className="input"
                  value={form.linkedInUrl}
                  onChange={(e) => set('linkedInUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/your-name"
                />
              </div>
              <p className="text-xs text-gray-500">
                We verify identity to keep the network high-trust. High-profile
                users are reviewed manually. You can skip this and complete it
                later from your profile.
              </p>
            </>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="btn-ghost"
              >
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button type="submit" className="btn-primary flex-1">
                Continue
              </button>
            ) : (
              <button type="submit" disabled={busy} className="btn-primary flex-1">
                {busy ? 'Creating account…' : 'Create account'}
              </button>
            )}
          </div>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
