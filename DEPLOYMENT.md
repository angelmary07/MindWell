# MindNest Production Deployment Guide

Deploy the 4-folder MindNest ecosystem in ~10 minutes using **Neon/Supabase (PostgreSQL)** + **Render (Backend API)** + **Vercel (Website, App, Admin)**.

---

## Step 1: Provision Free PostgreSQL (Neon or Supabase)
1. Create a free PostgreSQL database on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the PostgreSQL connection string (`postgresql://user:pass@host/db?sslmode=require`).
3. In `database/prisma/schema.prisma`, switch `provider = "sqlite"` to `provider = "postgresql"`.
4. Commit and push your repository to GitHub (this also triggers `.github/workflows/ci.yml`).

---

## Step 2: Deploy `database/` API to Render
This repository includes a pre-configured [`render.yaml`](./render.yaml) blueprint.
1. Go to [Render](https://render.com) → **New** → **Blueprint** (or **Web Service**) and connect your GitHub repo.
2. Set the **Root Directory** to `database`.
3. Add environment variables:
   - `DATABASE_URL`: Your Neon/Supabase PostgreSQL URL
   - `JWT_SECRET`: Any long random secret string
   - `GEMINI_API_KEY`: Optional Google Gemini API key for live AI reflections
   - `CORS_ORIGINS`: Comma-separated Vercel URLs (update after Step 3), e.g. `https://mindnest-site.vercel.app,https://mindnest-app.vercel.app,https://mindnest-admin.vercel.app`
4. Verify `https://<your-render-url>/api/health` returns `{"status":"ok","database":"connected"}`.

---

## Step 3: Deploy `website/`, `app/`, and `admin/` to Vercel
Each frontend folder already includes a `vercel.json` with SPA rewrites. Import the **same GitHub repository 3 times** in Vercel:

| Project | Root Directory | Required Environment Variables |
| :--- | :--- | :--- |
| **MindNest Website** | `website` | `VITE_API_URL=https://<render-url>/api`<br>`VITE_APP_URL=https://<app-vercel-url>`<br>`VITE_ADMIN_URL=https://<admin-vercel-url>` |
| **MindNest App** | `app` | `VITE_API_URL=https://<render-url>/api` |
| **MindNest Admin** | `admin` | `VITE_API_URL=https://<render-url>/api` |

---

## Step 4: Update `README.md` Live Links
Replace the `Pending Deployment` links in the **Live Demo** table at the top of `README.md` with your three Vercel URLs and Render health URL.
