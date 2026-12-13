@AGENTS.md

# DeRos Milano — project rules and guide

Bilingual (IT primary, EN) website and CMS for DeRos, seafood restaurant, Via Romagnosi 4, Milano.
Next.js 16 App Router · TypeScript strict · Tailwind v4 · Payload CMS 3 · PostgreSQL · next-intl.

## Non-negotiable rules (from the project owner)

**Content honesty**

- Never invent restaurant information: dish prices, awards, testimonials, ratings, chef biographies,
  history, opening hours, contact details, reservation availability.
- Missing information → an editable CMS field marked as needing confirmation (`needsReview`,
  `confirmed` flags, `[DA COMPLETARE]` placeholders). Structured data (JSON-LD) uses confirmed facts only.
- Never present generated images as real photographs of the restaurant or its dishes.
- Never fabricate customer feedback. Testimonials are public only when approved AND permission is confirmed.
- No automatic translation in place of reviewed copy; Italian drafts stay `needsReview` until approved.

**Reservations**

- Never display invented availability. Never auto-confirm a reservation without a real booking integration.
- A request is always presented as a request ("non è ancora una conferma"), never as a confirmed booking.
- The existing SevenRooms page (ristorantederos) is preserved as the default booking channel.

**Security and privacy**

- Never expose API keys, database passwords, auth secrets, private env vars or customer personal data.
- Never commit `.env` files with real secrets; `.env.example` holds placeholders only.
- Least-privilege DB credentials. Unpublished CMS content is never public.
- Permissions are enforced on the server (Payload access functions), never only in the UI.

**Engineering**

- Do not replace the stack (Next.js, Payload, PostgreSQL, Tailwind) without explicit approval.
- No unnecessary dependencies. Do not suppress errors (lint/type/test) just to make a build pass.
- Do not fabricate integrations or claim performance targets without measuring them.
- Do not remove SEO-relevant URLs without a redirect (see `next.config.ts` → `redirects`).
- Keep the staging site `noindex` (`SITE_INDEXABLE=false`) until the restaurant approves it.

## Map of the code

| Path                                           | What it is                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/app/(frontend)/[locale]/`                 | Public pages (Server Components). IT has no prefix, EN is under `/en`.                               |
| `src/i18n/routing.ts`                          | Locales and localized pathnames (`/la-nostra-storia` ↔ `/en/our-story`, `/prenota` ↔ `/en/book`).    |
| `messages/{it,en}.json`                        | UI strings only. Restaurant content lives in Payload. Use `’` (not `'`) before rich tags in it.json. |
| `src/payload/`                                 | Collections, globals, access rules (`access/`), fields, blocks, revalidation hooks.                  |
| `src/lib/queries.ts`                           | All public CMS reads (`overrideAccess: false`, `draft: false`).                                      |
| `src/lib/seo.ts`                               | Metadata, hreflang, canonical, JSON-LD built from confirmed facts only.                              |
| `src/lib/validation.ts`                        | Zod schemas shared by forms and server actions; `href.ts`/`time.ts` are zod-free for client code.    |
| `src/actions/`                                 | Server actions (contact, reservation request): validation, honeypot, timing, Postgres rate limit.    |
| `src/lib/retention.ts` + `/api/cron/retention` | Deletes old personal data (Vercel Cron, Bearer `CRON_SECRET`).                                       |
| `src/seed/`                                    | Verified content from the current site (`docs/PROJECT_AUDIT.md`); `seed-assets/` holds the photos.   |
| `src/migrations/`                              | Committed Payload migrations. Production never pushes schema changes.                                |

Roles: `superAdmin` (users + everything), `admin` (content, settings, messages, reservations),
`editor` (content only), `reservationManager` (reservation requests only).

## Commands

```bash
service postgresql start          # local DB (role deros, databases deros and deros_test)
pnpm dev                          # http://localhost:3000, admin at /admin
pnpm seed                         # load verified content into an empty DB
pnpm lint && pnpm typecheck
pnpm test                         # unit (jsdom) + integration (real Postgres, TEST_DATABASE_URL)
pnpm test:e2e                     # Playwright + axe; always via this script
pnpm build
```

To test a production build locally, build against a database that only migrations have touched
(`DB_PUSH=false DATABASE_URL=<fresh db> pnpm vercel-build`). A database changed by `pnpm dev` (schema push)
makes the production build stop at an interactive "dev mode" prompt.

After changing a collection or global: `pnpm generate:types`, then `pnpm payload migrate:create <name>`
and commit the migration. Design tokens live in `src/app/(frontend)/globals.css` (`@theme`); use
the contrast-checked `*-deep` / `*-light` variants for small text.
