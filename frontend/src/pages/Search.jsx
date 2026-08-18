import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { Avatar, ReputationBadge, EmptyState } from '../components/ui.jsx'

export default function Search() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [industry, setIndustry] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    const t = setTimeout(() => {
      api.search(query, industry ? { industry } : undefined).then((res) => {
        if (active) {
          // Exclude self and admins from discovery.
          setResults(
            (res.users || []).filter(
              (u) => u.userId !== user.userId && u.role !== 'admin',
            ),
          )
          setLoading(false)
        }
      })
    }, 250)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [query, industry, user.userId])

  const industries = Array.from(new Set(results.map((r) => r.industry).filter(Boolean)))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Discover people</h1>
        <p className="text-sm text-gray-500">
          Find someone to meet, then request an introduction from a mutual connector.
        </p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <input
            className="input flex-1"
            placeholder="Search by name, industry, or tag…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="input w-auto"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          >
            <option value="">All industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Searching…</p>
      ) : results.length === 0 ? (
        <EmptyState
          title="No matches"
          message="Try a different name, industry, or tag."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((u) => (
            <div key={u.userId} className="card p-5">
              <div className="flex items-center gap-3">
                <Link to={`/profile/${u.userId}`}>
                  <Avatar name={u.name} />
                </Link>
                <div className="min-w-0">
                  <Link to={`/profile/${u.userId}`} className="font-semibold text-app-text hover:underline">
                    {u.name}
                  </Link>
                  <p className="truncate text-sm text-gray-500">
                    {u.role === 'introducer'
                      ? 'Introducer'
                      : u.role === 'target'
                        ? 'Target'
                        : 'Seeker'}
                    {' · '}
                    {u.industry || 'No industry'}
                  </p>
                </div>
                <div className="ml-auto">
                  <ReputationBadge score={u.reputationScore} />
                </div>
              </div>
              {u.bio && <p className="mt-3 text-sm text-gray-600">{u.bio}</p>}
              {u.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {u.tags.map((t) => (
                    <span key={t} className="badge bg-gray-100 text-gray-600">{t}</span>
                  ))}
                </div>
              )}
              <div className="mt-4">
                <Link
                  to={`/request/${user.userId}/${u.userId}`}
                  className="btn-primary w-full"
                >
                  Request an introduction
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
