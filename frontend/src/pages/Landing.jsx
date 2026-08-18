import { Link } from 'react-router-dom'

const features = [
  {
    title: 'Verified introducers',
    body: 'Only reputation-backed connectors can make introductions — no spam, no scams.',
  },
  {
    title: 'Opt-in by design',
    body: 'Targets (B) explicitly accept or decline every request before any intro is made.',
  },
  {
    title: 'Trust you can see',
    body: 'Reputation scores on every profile, earned through successful introductions.',
  },
]

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="badge bg-blue-100 text-primary mb-4">Private beta · scientists &amp; founders</span>
            <h1 className="text-4xl font-extrabold tracking-tight text-app-text sm:text-5xl">
              Connect with the right people.{' '}
              <span className="text-primary">No noise.</span>
            </h1>
            <p className="mt-5 text-lg text-gray-600">
              Handshakes is a private network where verified professionals can
              request and offer introductions — with consent. Find the person
              who can open the right door.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-accent text-base">
                Join the Beta
              </Link>
              <Link to="/login" className="btn-ghost text-base">
                I have an account
              </Link>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Demo logins available on the sign-in page.
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-secondary/10 blur-3xl" />
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-app-text">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ['C seeks', 'A seeker finds a target and asks a mutual connector to make the intro.'],
            ['A approves', 'The introducer reviews the request and approves or rejects it.'],
            ['B opts in', 'The target reviews the message and decides whether to accept.'],
          ].map(([step, desc], i) => (
            <li key={step} className="card p-6">
              <div className="mb-3 grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-bold text-white">
                {i + 1}
              </div>
              <p className="font-semibold text-app-text">{step}</p>
              <p className="mt-1 text-sm text-gray-600">{desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <p className="font-semibold text-app-text">{f.title}</p>
              <p className="mt-1 text-sm text-gray-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="card overflow-hidden bg-primary p-10 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to make the right connection?</h2>
          <p className="mt-2 text-blue-100">
            Join a high-trust network of scientists, founders, and operators.
          </p>
          <Link to="/signup" className="btn-accent mt-6 text-base">
            Join the Beta
          </Link>
        </div>
      </section>
    </div>
  )
}
