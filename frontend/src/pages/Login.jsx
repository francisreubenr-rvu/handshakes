import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const demoAccounts = [
  ['admin@handshakes.app', 'admin', 'Admin'],
  ['aisha@handshakes.app', 'aisha', 'Introducer'],
  ['ben@handshakes.app', 'ben', 'Target'],
  ['chloe@handshakes.app', 'chloe', 'Seeker'],
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login({ email, password })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  async function quickDemo(acc) {
    const [e, p] = acc
    setEmail(e)
    setPassword(p)
    setBusy(true)
    setError('')
    try {
      await login({ email: e, password: p })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-app-text">Welcome back</h1>
        <p className="mt-1 text-sm text-gray-500">Sign in to your Handshakes account.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          No account?{' '}
          <Link to="/signup" className="font-semibold text-primary hover:underline">
            Join the beta
          </Link>
        </p>
      </div>

      <div className="card mt-4 p-6">
        <p className="text-sm font-semibold text-app-text">Quick demo accounts</p>
        <p className="mt-1 text-xs text-gray-500">One-click sign-in for exploring each role.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demoAccounts.map((acc) => (
            <button
              key={acc[0]}
              onClick={() => quickDemo(acc)}
              disabled={busy}
              className="btn-ghost justify-start text-left text-xs"
            >
              <span className="font-semibold">{acc[2]}</span>
              <span className="block text-gray-400">{acc[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
