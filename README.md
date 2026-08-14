# Lummora_EngineeringWebsite

LUMMORA Engineering Projects — public website + admin panel, with a **shared backend**: every admin edit is instantly visible to every visitor, on any device.

**Stack:** static HTML/CSS/JS front end + Vercel serverless functions (`/api`) + Upstash Redis (site content) + Vercel Blob (photos/videos). No framework, no build step for the front end.

## Deploy (one time, ~10 minutes)

1. **Push this folder to a GitHub repo.**
2. **Import it into Vercel** → [vercel.com/new](https://vercel.com/new) → select the repo → Deploy (it will deploy successfully but the site won't work yet — that's expected, next steps fix that).
3. **Connect Redis:** In your Vercel project → **Storage** tab → **Create Database / Marketplace** → search **"Upstash for Redis"** → install it → connect it to this project.
4. **Connect Blob:** Same **Storage** tab → **Create** → **Blob** → connect it to this project.
5. **Redeploy:** Project → Deployments → ⋯ on the latest deployment → **Redeploy** (this picks up the new environment variables from steps 3–4).
6. Open your site's `/admin.html` URL → set your admin password → start editing. Open `/` to see the live public site.

That's it — no manual environment variables needed, Vercel injects them automatically once the integrations above are connected.

## Local development
```
npm install -g vercel      # one-time
vercel link                # connects this folder to your Vercel project
vercel env pull .env.local # pulls the real Redis/Blob credentials down
vercel dev                 # runs the site + /api functions together at localhost:3000
```
Opening `index.html` directly as a file (or with a plain static server) will **not** work locally, since the `/api` functions need `vercel dev` to run.

## How it works
- `GET /api/data` (public) — every visitor loads current content from Redis.
- `POST /api/data`, `/api/media`, password endpoints — require an admin session (httpOnly cookie), set after logging in at `/admin.html`.
- Photos/videos upload to Vercel Blob (public URLs, ~3MB per file via direct upload — for larger videos, paste a YouTube/Vimeo link instead, which every service/gallery item supports).
- **Settings → Backup** in the admin panel exports/imports your full content (including photo/video links) as JSON any time.

## Folder structure
```
index.html, admin.html   → the two pages
assets/css/, assets/js/  → styles + client logic (storage.js talks to the API below)
api/                     → serverless functions (data, media, auth)
api/_lib/                → shared server helpers (Redis client, auth, seed content)
```
