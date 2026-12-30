import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { ReputationBadge, ReputationBar, IntroStatusBadge, Avatar, EmptyState } from '../components/ui.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const [introductions, setIntroductions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api.listIntrosForUser(user.userId).then((res) => {
      if (active) {
        setIntroductions(res.introductions || [])
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [user.userId])

  const pendingForMe = introductions.filter((i) => {
    if (user.role === 'introducer') return i.status === 'pending_A' && i.introducerId === user.userId
    if (user.role === 'target') return i.status === 'pending_B' && i.targetId === user.userId
    return false
  })

  const roleLabel =
    user.role === 'introducer'
      ? 'Introducer'
      : user.role === 'target'
        ? 'Target'
        : 'Seeker'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="h-14 w-14" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-app-text">{user.name}</h1>
                <ReputationBadge score={user.reputationScore} />
              </div>
              <p className="text-sm text-gray-500">
                {roleLabel} · {user.industry || 'No industry set'}
                {user.isVerified ? ' · ✓ Verified' : ' · Unverified'}
              </p>
            </div>
          </div>
          <div className="w-56">
            <ReputationBar score={user.reputationScore} />
          </div>
        </div>
      </div>

      {/* Role-specific CTA */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/search" className="card p-5 transition hover:shadow-md">
          <p className="font-semibold text-app-text">Find people</p>
          <p className="mt-1 text-sm text-gray-500">Search for someone to meet or introduce.</p>
        </Link>
        <Link to="/requests" className="card p-5 transition hover:shadow-md">
          <p className="font-semibold text-app-text">My introductions</p>
          <p className="mt-1 text-sm text-gray-500">
            {introductions.length} total · {pendingForMe.length} pending action
          </p>
        </Link>
        <Link to="/profile" className="card p-5 transition hover:shadow-md">
          <p className="font-semibold text-app-text">Edit profile</p>
          <p className="mt-1 text-sm text-gray-500">
            {user.isVerified ? 'Manage your verified profile' : 'Complete your profile to unlock intros'}
          </p>
        </Link>
      </div>

      {/* Pending actions */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-app-text">
          {user.role === 'introducer' && 'Pending introductions to review'}
          {user.role === 'target' && 'Introductions waiting for your opt-in'}
          {user.role === 'seeker' && 'Your active requests'}
        </h2>

        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : pendingForMe.length === 0 && user.role !== 'seeker' ? (
          <EmptyState
            title="No pending requests"
            message="When someone requests an introduction, it will appear here."
            actionLabel="Find people"
            actionTo="/search"
          />
        ) : (
          <div className="space-y-3">
            {(user.role === 'seeker' ? introductions : pendingForMe).map((intro) => (
              <DashboardIntroCard key={intro.introId} intro={intro} meId={user.userId} />
            ))}
            {user.role === 'seeker' && introductions.length === 0 && (
              <EmptyState
                title="No requests yet"
                message="Search the network and request your first introduction."
                actionLabel="Search people"
                actionTo="/search"
              />
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function DashboardIntroCard({ intro, meId }) {
  const [a, setA] = useState(null)
  const [b, setB] = useState(null)
  const [c, setC] = useState(null)

  useEffect(() => {
    api.getUser(intro.introducerId).then(setA)
    api.getUser(intro.targetId).then(setB)
    api.getUser(intro.seekerId).then(setC)
  }, [intro])

  return (
    <Link to="/requests" className="card block p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{c?.name}</span>
            <span>→</span>
            <span>{a?.name}</span>
            <span>→</span>
            <span>{b?.name}</span>
          </div>
          <p className="mt-2 truncate text-app-text">{intro.message}</p>
        </div>
        <IntroStatusBadge status={intro.status} />
      </div>
    </Link>
  )
}
