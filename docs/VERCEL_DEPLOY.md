# Deploying GPS AI to Vercel

This app is a Next.js 14 project on the App Router. Use this checklist for a first production deployment.

## 1. Prerequisites

- **GitHub (or GitLab/Bitbucket)** repo connected to Vercel.
- **MongoDB Atlas** (or compatible) cluster with a connection string that allows Vercel’s egress IPs (Atlas: allow `0.0.0.0/0` for serverless, or use [Atlas IP access](https://www.mongodb.com/docs/atlas/security/ip-access-list/) if you prefer a tighter list).
- **Groq API key** for inference.
- **Cron secret** (random string) for `/api/cron/*` routes (must match `CRON_SECRET` in Vercel and what Vercel cron sends—see `lib/cron-auth.ts`).

## 2. Create the Vercel project

1. In Vercel: **Add New → Project** → import this repository.
2. **Framework Preset:** Next.js (auto-detected).
3. **Root directory:** repository root (unless you use a monorepo subfolder).
4. **Build command:** `next build` (default).
5. **Output:** Next.js default (no static export).

## 3. Environment variables

In the Vercel project → **Settings → Environment Variables**, add at least:

| Variable | Notes |
|----------|--------|
| `MONGODB_URI` | Atlas SRV URI with user/password. |
| `GROQ_API_KEY` | From Groq console. |
| `NEXTAUTH_SECRET` | Long random string (32+ chars). **Never** use the dev default in production. |
| `NEXTAUTH_URL` | Your production URL, e.g. `https://your-app.vercel.app` (or custom domain). |
| `NEXT_PUBLIC_APP_URL` | Same canonical URL as above (used in client/server links). |
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated domains for sign-in (e.g. `greenwich.k12.ct.us`). |
| `CRON_SECRET` | Secret Vercel crons must present (see your `verifyCron` implementation). |
| `NEXT_PUBLIC_SOCKET_URL` | Public URL of your **Socket.io** server (often **Railway** or similar), e.g. `https://socket.yourdistrict.org`. |
| `SOCKET_SERVER_URL` | Server-side URL to the same Socket service (for internal `emit`). |
| `SOCKET_SECRET` | Shared secret between Next.js and the socket server. |

Optional (enable when ready):

- `RESEND_API_KEY`, `RESEND_FROM` — email.
- R2 vars — media uploads.
- `SENTRY_DSN`, `AXIOM_*` — observability.

**Do not** set `SKIP_ENV_VALIDATION=1` in production unless you intentionally bypass schema checks.

After changing env vars, **Redeploy** so the build and runtime pick them up.

## 4. Cron jobs

`vercel.json` defines schedules for `/api/cron/*`. Ensure:

- `CRON_SECRET` is set.
- Vercel **Cron** is enabled on your plan (Hobby has limits; Pro for frequent crons).

## 5. Socket.io (not hosted on Vercel)

Vercel serverless functions are not a good fit for long-lived WebSockets. Run `socket-server/` on **Railway**, **Fly.io**, or a small **VM**, with:

- Same `SOCKET_SECRET` as Vercel.
- `NEXT_PUBLIC_SOCKET_URL` pointing at that service’s **HTTPS/WSS** URL.

## 6. Custom domain

1. Vercel → **Settings → Domains** → add `ai.greenwichschools.org` (example).
2. Update DNS per Vercel’s instructions.
3. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to the **final** HTTPS URL.

## 7. Post-deploy smoke test

1. Open `/login`, sign in with an allowed-domain account.
2. Teacher: **Classes** → create a roster; **Students** should list only assigned students; open **View profile** and confirm GPS + Space tabs load.
3. Admin: `/admin/students` → profile shows full school-scoped history.
4. Hit `/api/health` if exposed.

## 8. MongoDB indexes

Run your seed or a one-off script that calls `ensureIndexes` (`scripts/seed.ts` does this) against production once, so `classes` and other collections have indexes.

---

For integration details (email, R2, etc.), see `docs/INTEGRATIONS_SETUP.md`.
