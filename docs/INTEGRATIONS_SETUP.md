# Integrations setup (MongoDB, Groq, Socket.io, Resend, R2, Sentry, Axiom)

This guide matches the environment variables in `lib/env.ts` and `.env.example`. Use `.env.local` for local development (Next.js loads it automatically).

## MongoDB

1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (or run `mongod` locally).
2. Create a database user with read/write access to your database.
3. Network access: for Atlas, add your IP (or `0.0.0.0/0`   for quick dev only).
4. Copy the connection string (SRV). Set:

   `MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.../gpsai?...`

5. Put `MONGODB_URI` in `.env.local` (same as the Next app). Then initialize data and indexes:

   ```bash
   npm run seed
   ```

   The seed script loads `.env` and `.env.local`, so you do not need to prefix the command unless you want a one-off override: `MONGODB_URI="..." npm run seed`.

   This creates a demo district and school and ensures indexes. It also creates the bootstrap district admin `samuel.otten@greenwichschools.org` with password `samsam` if that user does not exist yet (or sets `passwordHash` if the user exists but has no password).

## Groq

1. Sign in at [console.groq.com](https://console.groq.com) and create an API key.
2. Set `GROQ_API_KEY=gsk_...` in `.env.local`.
3. Chat and space features call Groq when this key is present; an empty key skips or degrades those features depending on the route.

## Socket.io (real-time)

The Next.js app talks to a small Node server in `socket-server/` for teacher dashboards and notifications.

**Local**

1. Use the same `SOCKET_SECRET` in both the Next app and the socket process (any long random string; defaults exist for dev but should be changed outside localhost).
2. Run the socket server:

   ```bash
   SOCKET_SECRET=your-secret npm run socket
   ```

3. Point the app at it:

   - `SOCKET_SERVER_URL=http://localhost:3001` (server-side HTTP calls to emit events)
   - `NEXT_PUBLIC_SOCKET_URL=http://localhost:3001` (browser Socket.io client)

**Production**

Deploy `socket-server/` to a host that keeps a long-lived process (for example Railway, Fly.io, or a small VPS). Set `SOCKET_SECRET` and the public URL of that service in both environments. Ensure CORS/origin settings in `socket-server/index.js` match your deployed app URL if you tighten them.

## Resend (email)

1. Create an account at [resend.com](https://resend.com) and verify your sending domain (DNS records they provide).
2. Create an API key and set `RESEND_API_KEY=re_...`.
3. Set `RESEND_FROM` to an address on a verified domain (must pass `z.string().email()` in env validation).

Cron routes that email parents check for `RESEND_API_KEY` and no-op or skip when it is missing.

## Cloudflare R2 (object storage)

R2 is S3-compatible. The app uses `@aws-sdk/client-s3` with a custom endpoint.

1. In Cloudflare Dashboard → R2, create a bucket (name should match `R2_BUCKET_NAME`, default `gpsai-media`).
2. Create R2 API tokens (Account ID, Access Key ID, Secret Access Key).
3. Set:

   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`

If any of these are empty, `lib/r2.ts` treats R2 as disabled and upload paths should fail gracefully or skip.

## Sentry (errors)

1. Create a project in [Sentry](https://sentry.io) for Next.js.
2. Copy the DSN into `SENTRY_DSN`.
3. `instrumentation.ts` loads `@sentry/nextjs` only when `SENTRY_DSN` is set (`register()` in Next.js instrumentation hook).

For full source maps and release tracking, follow Sentry’s Next.js wizard docs; the repo currently uses a minimal `Sentry.init` in instrumentation.

## Axiom (logs)

1. Create a dataset in [Axiom](https://axiom.co) (name should match `AXIOM_DATASET`, default `gpsai`).
2. Create an ingest token and set `AXIOM_TOKEN`.
3. `lib/logger.ts` POSTs JSON events to `https://api.axiom.co/v1/datasets/{AXIOM_DATASET}/ingest` when both `AXIOM_TOKEN` and `AXIOM_DATASET` are set (fire-and-forget).

## Auth-related env (brief)

- `NEXTAUTH_SECRET`: long random string (32+ characters) for JWT/session signing.
- `NEXTAUTH_URL`: canonical app URL (e.g. `https://your-app.vercel.app` in production).
- `ALLOWED_EMAIL_DOMAINS`: comma-separated list; sign-in is only allowed for emails whose domain appears in this list.

Administrators create and maintain accounts from **District → Accounts** (`/district/accounts`) or **School admin → Accounts** (`/admin/accounts`), or via `POST /api/admin/users` and `PATCH /api/admin/users/[id]`. New accounts (and admin password resets) set **`mustChangePassword`**, which sends users to **`/account/password`** until they choose a new password (min 8 characters). Run seed for the bootstrap district admin (seed sets `mustChangePassword: false` for that account).
