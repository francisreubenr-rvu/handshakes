# API reference

Every address starts with `/api`. "You" means the signed-in person, whose token goes in the `Authorization: Bearer` header.

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/auth/signup` | POST | No | Sign up `{ email, password, name, role }` returns `{ userId, token, user }` |
| `/auth/login` | POST | No | Log in `{ email, password }` returns `{ userId, token, user }` |
| `/users/:id` | GET | No | Get a user profile returns `{ user }` |
| `/users/:id` | PATCH | Bearer | Update own profile fields |
| `/users/verify` | POST | Bearer | Request manual verification `{ userId, linkedInUrl }` |
| `/intros` | GET | No | List intros (optional `?userId=`) returns `{ introductions }` |
| `/intros/request` | POST | Bearer | C requests an intro `{ seekerId, introducerId, targetId, message, reason }` |
| `/intros/:id/approve` | POST | Bearer | A approves the request |
| `/intros/:id/accept` | POST | Bearer | B opts in / accepts |
| `/intros/:id/reject` | POST | Bearer | A or B rejects `{ reason }` |
| `/intros/:id/tip` | POST | Bearer | C tips A `{ amount }` |
| `/reputation/:userId` | GET | No | Get reputation `{ score, history }` |
| `/search` | GET | No | Search users `?q=&industry=&tag=` returns `{ users }` |
| `/admin/verifications` | GET | Bearer (admin) | List verification requests |
| `/admin/verifications/:id` | POST | Bearer (admin) | Approve/reject `{ status }` |
| `/admin/stats` | GET | Bearer (admin) | Platform analytics |
| `/health` | GET | No | Health check |

## How reputation changes

| When | Change |
|---|---|
| The introducer approves a request | Introducer +5 |
| The other person accepts | Both the person who asked and the introducer +5 |
| The introducer says no | Introducer -5 |
| The other person says no | The person who asked -10 |

## Before using it for real

The prototype keeps everything in memory, so a restart clears it. To run it for real:

1. Replace `backend/src/data/store.js` with a database, and drop the stand-in data in `frontend/src/lib/api.js`.
2. Replace `backend/src/middleware/auth.js` with a real sign-in service. Demo passwords are kept in plain text.
3. Let the server choose roles. Today a sign-up request can ask to be an admin and get it.
4. Decide who can see what. `GET /intros` needs no sign-in today, so anyone who can reach the server can read every request.
