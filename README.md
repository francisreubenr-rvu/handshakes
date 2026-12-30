<p align="center">
  <img src="docs/images/banner.webp" alt="Handshakes. Introductions, only if both say yes. You ask and say why, they vouch or say no, both agree and you meet." width="100%">
</p>

# Handshakes

Handshakes is a network for professional introductions. You ask someone you both know to introduce you. They decide whether to vouch for you, and the other person decides whether to meet. Nobody gets a cold message they didn't agree to.

It's a working prototype with made-up people, so you can try every step from both sides.

<p align="center">
  <img src="docs/images/dashboard.webp" alt="The dashboard of a made-up member, with a reputation score and two introductions in progress." width="100%">
</p>

## How an introduction works

```mermaid
flowchart LR
  A["You ask, with a<br/>message and a reason"] --> B{"Introducer<br/>agrees?"}
  B -->|yes| C{"The other person<br/>agrees?"}
  B -->|no| X["It stops"]
  C -->|yes| D["You're introduced"]
  C -->|no| X
```

Everyone has a reputation score. It goes up when an introduction works and down when one is turned away, so vouching carelessly costs something.

## What's in it

- Profiles with a verified mark, tags and a reputation score
- Search by name, industry and tag
- Requests with a message, a reason and a monthly limit
- An optional tip to the introducer afterwards. It's only recorded, and no money moves
- An admin page for checking identities and seeing how the network is doing

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/francisreubenr-rvu/handshakes.git
cd handshakes
npm run install:all
npm run dev:frontend      # http://localhost:5173
```

That's enough to try everything, because the page has its own stand-in data when no server is running. To use the real API too, open a second terminal:

```bash
npm run dev:backend       # http://localhost:3001
```

Sign in with a button on the login page, or use one of these demo accounts:

| To try | Email | Password |
|---|---|---|
| Asking for an introduction | `chloe@handshakes.app` | `chloe` |
| Vouching for someone | `aisha@handshakes.app` | `aisha` |
| Being introduced | `ben@handshakes.app` | `ben` |
| Running the network | `admin@handshakes.app` | `admin` |

To run the ten API tests: `npm run test:backend`

## Not ready for real people

Everything is kept in memory and clears on restart, passwords aren't protected, and the list of requests can be read without signing in. [The API page](docs/api.md) lists what to change first.

## Files

```text
frontend/    the app: React, Vite and Tailwind CSS
backend/     the API: Node.js and Express, with its tests
docs/        the API reference
```
