# DeRos Milano — website and CMS

New website for **DeRos**, seafood restaurant at Via Romagnosi 4, Milano.
Italian (primary) and English, with a content management system for the restaurant staff.

- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Payload CMS 3 · PostgreSQL · next-intl
- **Docs:** [audit of the current site](docs/PROJECT_AUDIT.md) · [implementation plan](docs/IMPLEMENTATION_PLAN.md) ·
  [decisions](docs/DECISIONS.md) · [final report](docs/FINAL_REPORT.md)
- **Rules for contributors (and AI assistants):** [CLAUDE.md](CLAUDE.md)

## Run it locally

Requirements: Node 22, pnpm 10, PostgreSQL 16 (or `docker compose up -d`).

```bash
pnpm install
cp .env.example .env      # then fill in real local values
pnpm seed                 # verified content + photos from the current site
pnpm dev                  # http://localhost:3000 — admin at http://localhost:3000/admin
```

With an empty database, the first account created at `/admin` becomes the **Super Admin**
(or set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` before `pnpm seed`).

## Checks

```bash
pnpm lint && pnpm typecheck
pnpm test        # unit + integration (needs TEST_DATABASE_URL, a separate database)
pnpm test:e2e    # Playwright on desktop + mobile, with axe accessibility scans
pnpm build
```

## Deployment (Vercel)

The Vercel project needs: a Neon Postgres database (`DATABASE_URL`), a Blob store (`BLOB_READ_WRITE_TOKEN`),
`PAYLOAD_SECRET`, `CRON_SECRET`, `SITE_INDEXABLE=false` (until the restaurant approves), and for email
`RESEND_API_KEY` + `EMAIL_FROM`.

`vercel-build` runs `payload migrate` → `pnpm seed` (does nothing once content exists) → `next build`.
A daily Vercel Cron calls `/api/cron/retention` to delete personal data older than `DATA_RETENTION_MONTHS` (24).

**Going live:** set `SITE_INDEXABLE=true`, add the `derosmilano.it` domain in Vercel, update DNS at the
registrar, and redeploy. Old WordPress URLs (`/homepage/`, `/author/…`, `/wp-sitemap.xml`, feeds) already redirect.

**Backups:** Neon keeps point-in-time history (restore from the Neon console). Media files are in Vercel Blob.

## For the restaurant staff (CMS)

- **Menu:** _Menu items_ — only items that are published, marked _Verified_ and _Available_ appear on the site.
  Prices are optional and appear only when filled in.
- **Opening hours, address, phone:** _Restaurant info_ and _Opening hours_. Tick **Confirmed** once checked:
  only confirmed facts appear in Google's structured data.
- **Reservations:** _Reservation settings_ chooses SevenRooms link / request form / phone.
  _Reservation requests_ lists requests; they are **not confirmed** until a staff member confirms them with the guest.
- **Testimonials:** shown only when _Approved_ and the guest's permission is confirmed.
- Items marked **Needs review** are drafts that still need the restaurant's approval.
