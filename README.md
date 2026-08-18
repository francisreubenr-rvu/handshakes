# Handshakes

> A private network where verified professionals can request and offer introductions — with consent. Connect with the right people, without the noise.

Handshakes moves away from paid introductions toward **verified, opt-in networking**. Only reputation-backed introducers can make introductions, and every target (B) must explicitly opt in before an introduction happens.

## Roles

| Role | Description |
| --- | --- |
| **Seeker (C)** | Wants to meet someone and requests an introduction. |
| **Introducer (A)** | Reviews and approves/rejects introduction requests from their network. |
| **Target (B)** | Receives the request and opts in or out of being introduced. |
| **Admin** | Verifies identities, monitors abuse, and views platform analytics. |

## Features (MVP)

- **User profiles** with verification, reputation score, and tags.
- **Introduction requests** with a structured message + intent, and free-tier monthly limits.
- **Opt-in system for B** — targets review A's reputation and C's message before accepting.
- **Reputation system** that rewards successful intros and penalizes rejections.
- **Search & discovery** by name, industry, and tags.
- **Optional tipping** from the seeker to the introducer after a successful intro.
- **Admin dashboard** for verification queue, abuse monitoring, and stats.

## Tech stack

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router
- **Backend:** Node.js + Express (REST API)
- **Data layer:** In-memory store mirroring the Firestore schema in the PRD, so the MVP runs without a live Firebase project. The store is the only seam that needs to be swapped for Firestore/PostgreSQL in production.
- **Auth:** Token-based middleware (placeholder for Firebase Auth / Auth0).

## Project structure

```
handshakes/
├── frontend/               # React + Vite + Tailwind app
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI (navbar, badges, cards)
│   │   ├── context/        # AuthContext
│   │   ├── data/            # Mock seed data
│   │   ├── lib/             # api.js (backend client + mock fallback)
│   │   ├── pages/           # Landing, Login, Signup, Dashboard, Profile,
│   │   │                    # Search, Requests, RequestIntro, Admin
│   │   ├── styles/          # Tailwind CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                # Node + Express REST API
│   ├── src/
│   │   ├── data/            # store + seed (Firestore-shaped models)
│   │   ├── middleware/      # auth (authRequired, adminRequired)
│   │   ├── routes/          # auth, users, intros, misc (reputation/search/admin)
│   │   └── server.js
│   ├── test/                # node:test integration tests
│   └── package.json
├── .env.example
├── .gitignore
└── package.json             # orchestration scripts
```

## Getting started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Install

From the repository root:

```bash
npm run install:all
```

This installs dependencies for both `frontend/` and `backend/`.

### Run the backend

```bash
npm run dev:backend
# API at http://localhost:3001
```

### Run the frontend

In a separate terminal:

```bash
npm run dev:frontend
# App at http://localhost:5173
```

The Vite dev server proxies `/api/*` to the backend on port 3001. If the backend is not running, the frontend automatically falls back to an in-browser mock store seeded with demo data, so you can explore every flow standalone.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@handshakes.app` | `admin` |
| Introducer | `aisha@handshakes.app` | `aisha` |
| Target | `ben@handshakes.app` | `ben` |
| Seeker | `chloe@handshakes.app` | `chloe` |
| Introducer | `daniel@handshakes.app` | `daniel` |
| Target | `elena@handshakes.app` | `elena` |

The login page also has one-click demo sign-in buttons.

## Introduction flow

1. **Seeker (C)** searches the network and picks a target (B), then a mutual connector (A) to introduce them.
2. **C** fills out a request: a message to B and the reason for wanting to meet.
3. **Introducer (A)** reviews the request and approves or rejects it.
4. On approval, **Target (B)** sees A's reputation, C's message, and opts in or out.
5. If B opts in, the introduction is **accepted**. C may then optionally tip A.

Reputation is updated automatically:
- A approves an intro → A +5
- B accepts an intro → C +5, A +5
- A rejects a request → A −5
- B declines an intro → C −10

## API reference

All endpoints are prefixed with `/api`.

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/auth/signup` | POST | — | Sign up `{ email, password, name, role }` → `{ userId, token, user }` |
| `/auth/login` | POST | — | Log in `{ email, password }` → `{ userId, token, user }` |
| `/users/:id` | GET | — | Get a user profile → `{ user }` |
| `/users/:id` | PATCH | Bearer | Update own profile fields |
| `/users/verify` | POST | Bearer | Request manual verification `{ userId, linkedInUrl }` |
| `/intros` | GET | — | List intros (optional `?userId=`) → `{ introductions }` |
| `/intros/request` | POST | Bearer | C requests an intro `{ seekerId, introducerId, targetId, message, reason }` |
| `/intros/:id/approve` | POST | Bearer | A approves the request |
| `/intros/:id/accept` | POST | Bearer | B opts in / accepts |
| `/intros/:id/reject` | POST | Bearer | A or B rejects `{ reason }` |
| `/intros/:id/tip` | POST | Bearer | C tips A `{ amount }` |
| `/reputation/:userId` | GET | — | Get reputation `{ score, history }` |
| `/search` | GET | — | Search users `?q=&industry=&tag=` → `{ users }` |
| `/admin/verifications` | GET | Bearer (admin) | List verification requests |
| `/admin/verifications/:id` | POST | Bearer (admin) | Approve/reject `{ status }` |
| `/admin/stats` | GET | Bearer (admin) | Platform analytics |
| `/health` | GET | — | Health check |

## Testing

Backend integration tests cover the full intro lifecycle, auth, the monthly limit, search, reputation deltas, and the admin verification flow:

```bash
npm run test:backend
```

## Production notes

The MVP uses an in-memory store so it runs without external services. To ship to production:

1. **Swap the data layer** — replace `backend/src/data/store.js` (and the frontend's `lib/api.js` mock fallback) with Firestore or PostgreSQL. Route handlers and components do not need to change.
2. **Auth** — replace `backend/src/middleware/auth.js` with Firebase Auth / Auth0 token verification.
3. **Reputation triggers** — move reputation delta logic into Firestore Cloud Functions triggers (per the PRD).
4. **Deploy** — frontend to Vercel, backend (Cloud Functions or a Node host) to your provider of choice.

## License

Provided for the Handshakes project. See repository for terms.
