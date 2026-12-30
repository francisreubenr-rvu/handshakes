import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const statusStyles = {
  pending_A: 'bg-amber-100 text-amber-800',
  pending_B: 'bg-blue-100 text-blue-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
}

const statusLabels = {
  pending_A: 'Awaiting introducer',
  pending_B: 'Awaiting target',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

export function Badge({ children, className = '' }) {
  return <span className={`badge ${className}`}>{children}</span>
}

export function IntroStatusBadge({ status }) {
  return (
    <Badge className={statusStyles[status] || 'bg-gray-100 text-gray-800'}>
      {statusLabels[status] || status}
    </Badge>
  )
}

export function ReputationBadge({ score }) {
  const tone =
    score >= 80
      ? 'bg-emerald-100 text-emerald-800'
      : score >= 60
        ? 'bg-blue-100 text-blue-800'
        : 'bg-amber-100 text-amber-800'
  return <Badge className={tone}>★ {score}/100</Badge>
}

export function Avatar({ name, size = 'h-10 w-10' }) {
  const initials = name
    ?.split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <div
      className={`${size} flex items-center justify-center rounded-full bg-primary text-white font-semibold`}
    >
      {initials || '?'}
    </div>
  )
}

export function ReputationBar({ score }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Reputation</span>
        <span>{score}/100</span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-secondary"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}

export function EmptyState({ title, message, actionLabel, actionTo }) {
  return (
    <div className="card p-10 text-center">
      <p className="text-lg font-semibold text-app-text">{title}</p>
      {message && <p className="mt-1 text-sm text-gray-500">{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-4">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
