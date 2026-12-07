# MindNest — A Smart Wellbeing Companion

A full-stack digital wellbeing ecosystem built across four cleanly separated layers: user application (`app/`), public marketing website (`website/`), relational persistence & REST API (`database/`), and operations/CMS console (`admin/`).

> See [ROADMAP.md](./ROADMAP.md) for the complete system architecture, ER schema, API design, and phased engineering roadmap.  
> See [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy all four services to **Vercel + Render + Neon/Supabase PostgreSQL** in ~10 minutes.

---

## Live Demo & Credentials

| Surface | Local URL | Cloud Deploy Target | Demo Credentials |
| :--- | :--- | :--- | :--- |
| **Marketing Website** | `http://localhost:3001` | Vercel (`website/`) — *See [DEPLOYMENT.md](./DEPLOYMENT.md)* | Public + live waitlist capture |
| **User App** | `http://localhost:3000` | Vercel (`app/`) — *See [DEPLOYMENT.md](./DEPLOYMENT.md)* | `maya@mindnest.app` / `mindnest123` |
| **Admin Console** | `http://localhost:3002` | Vercel (`admin/`) — *See [DEPLOYMENT.md](./DEPLOYMENT.md)* | `admin@mindnest.app` / `admin123` |
| **Database & API** | `http://localhost:4000/api/health` | Render (`database/`) + PostgreSQL | Express + Prisma ORM |

---

## Screenshots

### 1. Public Marketing Website (`website/`)
![MindNest Marketing Website](./docs/screenshots/01-website-landing.png)

### 2. MindNest User App — Today Sanctuary & AI Reflection (`app/`)
![MindNest App Today Sanctuary](./docs/screenshots/02-app-today.png)

### 3. Guided Breathing Studio (`app/`)
![MindNest Guided Breathing Studio](./docs/screenshots/03-app-breathe.png)

### 4. Operations, Analytics & Content CMS Console (`admin/`)
![MindNest Admin Analytics Console](./docs/screenshots/04-admin-analytics.png)

---

## Project Structure

```text
├── app/                   # MindNest User App (React 19, Vite, Tailwind v4, Web Audio API) -> :3000
├── website/               # Public Marketing Site & Waitlist Capture (React 19, Vite)     -> :3001
├── admin/                 # Operations, Analytics, CRM & Content CMS Console              -> :3002
├── database/              # Express REST API + Prisma ORM + SQLite / PostgreSQL           -> :4000
├── docs/screenshots/      # Live UI screenshots
├── .github/workflows/     # GitHub Actions CI (lint, Vitest integration tests, builds)
├── design/                # Original Stitch UI provenance & visual specifications
├── scripts/               # Cross-platform monorepo dev launcher
├── render.yaml            # Render Blueprint for database/ API
├── DEPLOYMENT.md          # Step-by-step cloud deployment guide
└── ROADMAP.md             # Full technical & product roadmap
```

---

## Quick Start (All 4 Services)

### 1. First-time setup
Install dependencies across all four folders, generate Prisma Client, push the SQLite schema, and seed demo records:
```bash
npm run setup
```

### 2. Run the full ecosystem
Start `database/` (`:4000`), `app/` (`:3000`), `website/` (`:3001`), and `admin/` (`:3002`) simultaneously:
```bash
npm run dev
```

### 3. Type-check, test, and build
```bash
npm run lint
npm test
npm run build
```

---

## Engineering Highlights (Security, Testing & CI)
- **Schema Validation (`zod`)**: All incoming auth, journal, check-in, breath log, waitlist, and admin CMS payloads are strictly validated with typed Zod schemas (`database/src/lib/validation.ts`).
- **Rate Limiting (`express-rate-limit`)**: Protects `/api/auth/login`, `/api/auth/register`, `/api/public/waitlist`, and `/api/*` against brute-force or spam traffic.
- **Auth & RBAC**: Salted `crypto.scryptSync` password hashing, constant-time `timingSafeEqual` checks, HMAC-SHA256 JWT bearer tokens, and `requireAuth` / `requireAdmin` middleware.
- **Integration Test Suite (`Vitest` + `Supertest`)**: Automated tests in `database/tests/api.test.ts` run against an isolated test database verifying health, Zod 400 validation, duplicate account 409 handling, 401/403 RBAC enforcement, per-user journal ownership isolation, admin-to-app CMS sync, and HTTP 429 rate limiting.
- **Continuous Integration**: `.github/workflows/ci.yml` automatically runs `npm run lint`, `npm test`, and `npm run build` on every push and pull request.
