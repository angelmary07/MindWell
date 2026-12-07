# MindNest — Product & Engineering Roadmap

**Project:** MindNest — A Smart Wellbeing Companion  
**Architecture:** Full-Stack Multi-App Monorepo (`app/`, `website/`, `database/`, `admin/`)  
**Target Audience:** Personal Portfolio & Technical Company Demo  

---

## 1. Executive Summary & System Architecture

MindNest is a privacy-conscious digital wellbeing ecosystem built to help people slow racing thoughts, track daily emotional patterns, practice guided breathwork, journal reflectively, and unwind before sleep.

Instead of a single static frontend prototype, MindNest is engineered as a **4-pillar full-stack system**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         MINDNEST ECOSYSTEM                              │
├───────────────────┬─────────────────────┬───────────────────────────────┤
│   website/        │   app/              │   admin/                      │
│   Port 3001       │   Port 3000         │   Port 3002                   │
│   Public Marketing│   User Companion    │   Operations & CMS Console    │
│   • Landing page  │   • Mood check-ins  │   • KPI & Mood Analytics      │
│   • Live stats    │   • Breath studio   │   • User directory            │
│   • Mini-breathe  │   • Private journal │   • Prompt & Pattern CMS      │
│   • Waitlist form │   • Rest sanctuary  │   • Waitlist CRM & CSV export │
│                   │   • AI reflections  │                               │
└─────────┬─────────┴──────────┬──────────┴───────────────┬───────────────┘
          │                    │                          │
          │  REST JSON         │  REST JSON + JWT         │  REST JSON + Admin RBAC
          ▼                    ▼                          ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        database/ (Port 4000)                            │
│   Node.js + Express + TypeScript + Prisma ORM + SQLite (PG-Ready)       │
│   • Scrypt password hashing & HMAC-SHA256 JWT authentication            │
│   • Relational persistence for users, mood logs, journals & breath data │
│   • Dynamic CMS tables (BreathingPatternContent, JournalPromptContent)  │
│   • Optional Gemini AI Gentle Reflection service (@google/genai)        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Folder-by-Folder Blueprint

### 2.1 `database/` — Persistence, Schema & REST API (`http://localhost:4000`)

**How the database is designed and implemented:**
- **ORM & Engine:** Uses **Prisma ORM** over **SQLite** (`prisma/dev.db`) for zero-friction local/demo portability — any reviewer can clone and run the entire stack without installing Docker or external database servers. The schema uses standard relational primitives so switching to **PostgreSQL** in production requires only changing `provider = "postgresql"` and `DATABASE_URL` in `prisma/schema.prisma`.
- **Relational Data Model:**

```
User (1) ──────────< MoodCheckIn (N)
  │
  ├────────────────< JournalEntry (N)
  │
  ├────────────────< BreathSessionLog (N)
  │
  └────────────────< WindDownTaskState (N)

BreathingPatternContent   (Admin CMS-managed, served to app/)
JournalPromptContent      (Admin CMS-managed, served to app/)
WaitlistLead              (Captured by website/, triaged by admin/)
```

- **Key Tables & Fields:**
  - `User`: `id`, `email` (unique), `passwordHash` (salted `crypto.scryptSync`), `name`, `role` (`member` | `admin`), `intention`, `dailyGoalMinutes`, `darkMode`, `hasCompletedOnboarding`, `createdAt`.
  - `MoodCheckIn`: `id`, `userId`, `mood`, `note`, `dateKey` (`YYYY-MM-DD`), `createdAt`.
  - `JournalEntry`: `id`, `userId`, `title`, `content`, `promptUsed`, `mood`, `dateKey`, `createdAt`, `updatedAt`.
  - `BreathSessionLog`: `id`, `userId`, `patternId`, `patternName`, `minutes`, `cyclesCompleted`, `dateKey`, `createdAt`.
  - `WindDownTaskState`: `id`, `userId`, `taskId`, `label`, `detail`, `completed`, `sortOrder`.
  - `BreathingPatternContent`: `id`, `slug`, `name`, `cadenceLabel`, `description`, `bestFor`, `inhaleSec`, `holdTopSec`, `exhaleSec`, `holdBottomSec`, `defaultCycles`, `isActive`.
  - `JournalPromptContent`: `id`, `promptText`, `category`, `isActive`.
  - `WaitlistLead`: `id`, `name`, `email` (unique), `intention`, `source`, `status` (`new` | `invited` | `onboarded`), `createdAt`.
- **Security & Auth:**
  - Password hashing via Node's native `crypto.scryptSync` with per-user 16-byte random salt and constant-time `timingSafeEqual` verification.
  - Stateless HMAC-SHA256 JWT bearer tokens with `requireAuth` and `requireAdmin` Express middleware.
- **API Endpoints:**
  - `GET /api/health` — Database connectivity & service status.
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `GET /api/auth/me`
  - `GET /api/bootstrap` — Hydrates the user's preferences, check-ins, journals, breath logs, wind-down tasks, and active CMS patterns/prompts in one round-trip.
  - `PATCH /api/preferences`, `POST /api/checkins`, `POST /api/journal`, `PATCH /api/journal/:id`, `DELETE /api/journal/:id`, `POST /api/breath-logs`, `PATCH /api/winddown/:taskId/toggle`, `POST /api/winddown/reset`
  - `POST /api/insights` — Generates a calm, non-clinical reflection from recent mood & journal context using `@google/genai` (when `GEMINI_API_KEY` is provided) with a deterministic rule-based fallback.
  - `GET /api/public/stats`, `POST /api/public/waitlist` — Public website endpoints.
  - `GET /api/admin/overview`, `GET /api/admin/users`, `GET/POST/PATCH/DELETE /api/admin/content/*`, `GET/PATCH /api/admin/waitlist/*` — Role-protected admin routes.

---

### 2.2 `website/` — Public Product & Marketing Website (`http://localhost:3001`)

**How the website is designed and implemented:**
- **Goal:** Present MindNest as a polished, trustworthy consumer SaaS product to visitors, investors, and hiring managers, while driving live conversions into the database.
- **Design Language:** Shares MindNest's warm cream (`#FFF7EB`), soft lavender (`#B8A5D3`), sage green (`#C8D8C0`), and deep plum (`#554A61`) visual identity with `Poppins` headings and `DM Sans` body copy.
- **Core Sections:**
  1. **Navbar:** Brand mark, section anchors, live links to open the User App (`:3000`) and Admin Console (`:3002`), plus primary "Join Waitlist" CTA.
  2. **Hero + Live Metrics Strip:** Product positioning with real-time community counters (members, mindful minutes, reflections written) fetched live from `GET /api/public/stats`.
  3. **Interactive Breathing Preview:** Visitors can test a live 4-4-4-4 / 4-7-8 breathing orb directly on the marketing page without signing up.
  4. **Feature Sanctuary Grid:** Showcases Daily Check-ins, Web Audio Soundscapes, Private Journaling, and Evening Rest.
  5. **Engineering & Architecture Showcase:** Transparently explains the 4-folder architecture, privacy-first design, and AI reflection layer — tailored specifically for technical reviewers.
  6. **Plans & Access Tiers:** Clear Personal Sanctuary (Free), MindNest+ (Individual), and Workplace Calm (Team) breakdown.
  7. **Working Early-Access / Waitlist Form:** Submits `name`, `email`, and `intention` to `POST /api/public/waitlist`, persisting directly into SQLite and appearing immediately in `admin/`.

---

### 2.3 `app/` — MindNest User Wellbeing Companion (`http://localhost:3000`)

**How the user app is structured and upgraded:**
- **Core Flows:**
  - `SplashScreen` → `OnboardingWelcome` → `HomeSanctuary` / `BreatheStudio` / `JournalView` / `RestSanctuary`.
- **Full-Stack Sync + Offline Resilience:**
  - Hydrates from `/api/bootstrap` when signed in (with a 1-click **Demo Member** sign-in and full Sign Up / Sign In modal).
  - Mirrors state cleanly to `localStorage` so the app remains usable even if started standalone without the API server.
  - Consumes CMS-published breathing patterns and journal prompts from `database/`, so edits made by an admin in `admin/` appear in `app/`.
  - Synthesizes ambient soundscapes (`Soft Rain`, `Eucalyptus Wind`, `Singing Bowl`, `Quiet Brook`) and breath chimes via the built-in Web Audio API (`soundEngine.ts`) with zero external MP3 dependencies.
  - Includes an **AI Gentle Reflection** card on the Today Sanctuary backed by `POST /api/insights`.

---

### 2.4 `admin/` — Operations, Analytics & CMS Dashboard (`http://localhost:3002`)

**How the admin portal is built:**
- **Authentication:** Role-gated login (`role === 'admin'`) with a 1-click demo credential autofill (`admin@mindnest.app` / `admin123`) for fast portfolio walkthroughs.
- **4 Operational Modules:**
  1. **Overview & Wellbeing Analytics:** Total users, check-ins, breathing minutes, journal entries, waitlist conversion metrics, mood distribution breakdown, and a 7-day engagement trend chart.
  2. **User Directory:** Searchable member table displaying onboarding intentions, daily goals, activity totals, and join dates.
  3. **Content CMS:** Live CRUD management for **Journal Prompts** and **Breathing Patterns** (cadence timings, default cycles, active/inactive toggles) that directly power `app/`.
  4. **Waitlist CRM:** Manage leads submitted on `website/` (`new` → `invited` → `onboarded`), filter by status, and export leads to CSV.

---

## 3. Phased Delivery Roadmap

| Phase | Milestone | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **UI/UX Prototype** | Botanical design system, Splash, Onboarding, Breathe Studio, Journal, Web Audio Rest Sanctuary, `localStorage` state. | ✅ Completed |
| **Phase 2** | **Full-Stack Split & Persistence** | 4-folder monorepo (`app/`, `website/`, `database/`, `admin/`), Prisma + SQLite schema, Express REST API, scrypt/JWT auth, seed data, live CMS sync, AI reflection endpoint, public marketing site, and admin console. | ✅ Completed |
| **Phase 3** | **Quality, Testing & AI Depth** | Vitest unit tests for breath timing & API routes, Playwright end-to-end smoke suite, streaming Gemini reflections, weekly mood digest export (PDF/JSON). | 🔜 Next |
| **Phase 4** | **Production Cloud Deployment** | Switch Prisma provider to managed PostgreSQL (Neon/Supabase/RDS), deploy `database/` to Render/Railway, deploy `app/`, `website/`, `admin/` to Vercel/Cloudflare Pages, add GitHub Actions CI/CD & rate limiting. | 🗓️ Planned |

---

## 4. Production Migration Notes (SQLite → PostgreSQL)

When taking MindNest from a local portfolio demo to cloud production:
1. Update `database/prisma/schema.prisma` `datasource db` provider from `"sqlite"` to `"postgresql"`.
2. Provision a managed PostgreSQL instance and set `DATABASE_URL` + a strong `JWT_SECRET` + `GEMINI_API_KEY`.
3. Run `npx prisma migrate deploy` and `npx tsx prisma/seed.ts`.
4. Configure `CORS_ORIGINS` with production domains (`mindnest.app`, `app.mindnest.app`, `admin.mindnest.app`).
