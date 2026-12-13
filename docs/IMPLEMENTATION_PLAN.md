# DeRos Milano — Website Redesign: Discovery Findings & Implementation Plan

> **Status**: approved 2026-12-13. **Update after the audit** (see `PROJECT_AUDIT.md`): the live site was crawled. The existing booking provider is **SevenRooms**, so `ReservationSettings` defaults to `external` mode with the SevenRooms URL, and the request form and phone are alternative modes. The official menu (25 items, IT and EN) has no prices. The redirect map is in the audit, section 1. The "Discovery findings" table below reflects the state *before* the crawl.

## Context

DeRos is a seafood fine-dining restaurant (Via Romagnosi 4, 20121 Milano). You asked for a premium, bilingual (IT/EN), CMS-driven rebuild of https://www.derosmilano.it/ on Next.js + Payload + PostgreSQL + Tailwind, deployed to your Vercel account from `pulsar0369/derosmilano.it`.

Your answers: **you have the restaurant's permission** → deploy as a **private staging site (noindex)** until they approve · bookings = **reservation-request form + pluggable provider interface** · **email notifications now** (Resend) · assets **from the current site first, originals later**.

### What discovery found so far (confirmed vs. unverified)

| Item | Status |
|---|---|
| Repo `pulsar0369/derosmilano.it` | **Confirmed empty** — new build. Proven patterns can be reused from `/home/user/cltest`. |
| Live site derosmilano.it | **Exists** (search index shows title "FINE DINING RESTAURANT") but **could not be fetched**: this session's network blocks it. Full audit needs the host allowed (step 1 below). |
| Address | Via Romagnosi, 4, 20121 Milano — on official site (search snippet) + multiple listings |
| Phone | +39 02 3651 7680 — on official site (snippet) + Tripadvisor |
| Hours | Official site snippet: "DINE IN Monday – Sunday 12:00 – 15:00, 19:00 – 23:00". **Conflicts**: Quandoo & Tuttamilano say closed Monday → must confirm with restaurant |
| Booking providers | Listings exist on **Quandoo** and **OpenTable** (not yet verified as active/official) |
| Menu | Not seen on official site yet; a 3rd-party PDF exists but **will not be used** (unverified prices) |
| Email, P.IVA, socials, chef, history, prices, allergens, geo | **Unknown** → CMS fields marked "needs confirmation"; nothing invented |

Sources: [derosmilano.it (search result)](https://www.derosmilano.it/), [Tripadvisor](https://www.tripadvisor.com/Restaurant_Review-g187849-d11951685-Reviews-DeRos-Milan_Lombardy.html), [Quandoo](https://www.quandoo.it/en/place/deros-49922), [OpenTable](https://www.opentable.com/r/deros-milan), [Tuttamilano](https://www.tuttamilano.it/deros-milano-693).

---

## Phase 1 — Complete discovery (first step after approval)

1. Propose (via approval prompt) allowing `www.derosmilano.it` + `derosmilano.it` (and any image CDN host it uses) in the **cltest/derosmilano** environment.
2. Crawl every page: nav, footer, languages, menu, contact, location, legal, reservation links/widgets, platform (WordPress/Wix/etc.), SEO tags, JSON-LD, hreflang, image inventory, existing URLs (for redirects).
3. Download existing photos/logo into `seed/assets/` (only assets actually on the site; recorded with source URL).
4. Write **`docs/PROJECT_AUDIT.md`**: confirmed problems vs. improvement opportunities (design, UX, nav, content, mobile, SEO, performance, a11y, security, missing features) + **missing-information checklist** for the restaurant. Measure the current site with Lighthouse for a before/after baseline.
5. Commit this plan as **`docs/IMPLEMENTATION_PLAN.md`**; record decisions in `docs/DECISIONS.md`.

If the audit reveals anything that changes this plan (e.g. an active Quandoo widget, different URL structure), I adapt the provider config/redirects without re-architecting; only a major change comes back to you.

---

## Architecture

**Stack** (same versions proven in cltest): Next.js 16 App Router, TypeScript strict, Tailwind v4, Payload 3.96, `@payloadcms/db-postgres`, Zod. New deps (justified): `next-intl` (localised routing, pathnames, UI strings, hreflang), `@payloadcms/email-resend` (notifications), `@payloadcms/storage-vercel-blob` (media on Vercel), `@axe-core/playwright` (a11y tests, dev only).

**Reuse from `/home/user/cltest`** (copy + adapt, not re-invent):
- RBAC helpers pattern: `src/access/roles.ts`, `src/access/index.ts` (`staffOrOwnClient` → becomes role-scoped helpers)
- Validation: `src/lib/validation.ts` (`isSafeHref`, `slugify`, `fieldErrorsOf`), `src/fields/link.ts`, `src/fields/slug.ts`
- Forms: `src/actions/types.ts`, `src/components/forms/{FormField,SubmitButton,FormMessage}.tsx` (restyled)
- `src/lib/serverURL.ts`, Blob storage + CSRF config in `src/payload.config.ts`, `vercel-build` script, `.vercelignore`, vitest projects config + `vitest.setup.ts`, Playwright config, ESLint flat config, CI workflow.

**Structure**
```
src/
  app/(frontend)/[locale]/   page, our-story, menu, gallery, contact, location, reservations, privacy, cookies, not-found
  app/(frontend)/            sitemap.ts, robots.ts, api/cron/retention (secured)
  app/(payload)/             admin + REST/GraphQL (generated)
  i18n/                      next-intl routing (it default, unprefixed; en under /en), localized pathnames, messages/{it,en}.json (UI strings only)
  middleware.ts              locale routing; excludes /admin, /api, assets
  payload/collections|globals|access|fields|blocks|hooks
  components/layout|home|menu|reservations|gallery|ui
  lib/payload (typed queries, all overrideAccess:false) · validation · seo (metadata + JSON-LD builders) · rateLimit · email · reservations/provider
```
- **URLs**: Italian primary, unprefixed and in Italian (`/`, `/la-nostra-storia`, `/menu`, `/galleria`, `/contatti`, `/dove-siamo`, `/prenota`); English under `/en/...` (`/en/our-story`, …). Old URLs → permanent redirects from the audit map (`next.config.ts`).
- **Server Components by default**; client components only for mobile nav, language switcher, forms, gallery lightbox, map click-to-load.
- **Caching**: CMS reads tagged with `unstable_cache`/`revalidateTag`; Payload `afterChange` hooks revalidate affected tags → fast pages, instant editor updates.

## Payload CMS model (localised fields via Payload localization: `it` default, `en`, fallback to `it`)

| Collection | Key fields | Access |
|---|---|---|
| **Users** | name, role: `superAdmin`/`admin`/`editor`/`reservationManager` | users mgmt: superAdmin only; role field: superAdmin only; first user → superAdmin |
| **Media** | alt*, caption* (localised), category, credit/source, `isPlaceholder`; image MIME + 10 MB limit; Vercel Blob | public read; upload: editor+ |
| **MenuCategories** | name*, slug, description*, parent (subcategories), kind (food/wine/drinks), order | public read; edit: editor+ |
| **MenuItems** | name*, description*, category →, price (optional), priceNote* ("prezzo di mercato"), currency (EUR), image →, allergens (EU 14), dietary labels, available, seasonal, signature, order, **verified**, drafts | public sees only published + verified + available; edit: editor+ |
| **GalleryImages** | image →, category (food/interior/ingredients/preparation/experience), order, featured | public read; edit: editor+ |
| **Testimonials** | quote*, author, source, date, **permissionConfirmed**, status (pending/approved) | public: approved + permission only; none seeded (never fabricated) |
| **Pages** | title*, slug, SEO fields*, blocks (story/legal/text-image/etc.), drafts, `needsLegalReview` | public: published only |
| **ReservationRequests** | date, time, guests, name, email, phone, requests, consent + timestamp, locale, status (requested/confirmed/declined/cancelled/no-show), staff notes, provider ref | **no public REST access**; created only by the validated server action; read/update: superAdmin, admin, reservationManager |
| **ContactMessages** | name, email, phone?, subject, message, consent, status | create via server action only; read: superAdmin/admin |
| **RateLimits** (hidden) | key hash, action, count, window | internal only |

**Globals**: RestaurantInfo (name, legal name, P.IVA, address, geo, cuisine, priceRange — each with "confirmed" flag), OpeningHours (structured weekly slots + closures/holidays + note), ContactInfo, SocialLinks, Navigation, Footer, SeoDefaults (title template, default description*, OG image, `indexable` mirror), ReservationSettings (mode: `request` / `external` / `phone`, provider + URL, guest min/max, lead time, booking window, service times, notification emails, confirmation copy*), legal entity for privacy pages. Language list itself is code config (Payload + next-intl), not editable.

**Data integrity**: Postgres via Payload migrations (one per change, committed), relationship FKs + indexes on slugs/category/status/date, no second DB layer. Retention: Vercel Cron → `/api/cron/retention` (secret-protected) deletes reservation requests/contact messages older than a configurable period (default 24 months — to confirm). Backups: Neon point-in-time restore (documented).

## Reservations (honest by design)
- Form: date, guests, preferred time (from configured service times — **not** availability), name, email, phone, requests, privacy consent.
- Result page says **"Richiesta inviata — non è ancora una conferma"**; staff confirm from admin; emails: staff notification + guest "request received" acknowledgement (Resend).
- Abuse protection: Zod validation (client + server), honeypot, minimum fill time, **Postgres-backed rate limiting** per hashed IP + email, payload size limits.
- `ReservationProvider` interface (`lib/reservations/provider.ts`) with `RequestProvider` (CMS) now; `ExternalLinkProvider` (Quandoo/OpenTable/TheFork URL) switchable in ReservationSettings — frontend unchanged.

## Design system
Tokens in Tailwind `@theme`: olive `#20241F`, ivory `#E8E1D5`, champagne `#A58B68`, stone `#77776B`, off-white `#F8F6F1`, charcoal `#252520` (+ contrast-checked text/focus variants). Fonts via `next/font`: **Cormorant Garamond** (display) + **Inter** (body/nav). Editorial layouts: full-bleed hero photo, asymmetric text/image splits, thin champagne rules, restrained motion (respects reduced-motion), square/soft corners only where purposeful — no card-grid sameness. Homepage sections exactly as your brief (nav → hero → intro → signature dishes → philosophy → experience → menu preview → testimonials (hidden when none) → gallery → location & reservation → footer). Placeholders are visibly labelled and flagged in CMS; no AI images presented as real.

## SEO, performance, accessibility, security
- Per-page localised metadata, canonical, hreflang (it/en/x-default), OG/Twitter, sitemap.xml, robots.txt; **staging: `SITE_INDEXABLE=false` → robots disallow + `noindex` meta + `X-Robots-Tag`**.
- JSON-LD `Restaurant` built only from **confirmed** CMS fields (+ `hasMenu`, `acceptsReservations`, `openingHoursSpecification`).
- next/image with sized, prioritised hero; lazy below-the-fold; font `display: swap`; no third-party scripts except click-to-load Google Maps embed (GDPR-friendly; no cookie banner needed unless analytics are added — documented). Lighthouse measured locally on the prod build and on Vercel; numbers reported, not claimed.
- WCAG 2.2 AA: semantic landmarks, skip link, keyboard nav, visible focus, labelled fields, aria-live form errors, contrast verified with axe.
- Security headers (CSP for frontend, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors), Payload CSRF + secure cookies, login lockout, upload MIME/size checks, no PII in public queries, secrets only in env (`.env.example` placeholders).

## Testing
- **Unit (Vitest + RTL)**: role access matrix, Zod schemas (reservation/contact), opening-hours logic, price/allergen formatting, JSON-LD builder (omits unconfirmed data), href safety, components (MenuItem, LanguageSwitcher).
- **Integration (real Postgres)**: each role vs. each collection; public cannot read reservations/messages; unpublished/unverified menu items & unapproved testimonials hidden; rate limiter; retention job.
- **E2E (Playwright, desktop + mobile)**: navigation, language switch keeps page, menu renders from CMS, reservation + contact validation and success ("request" wording), mobile nav by keyboard, axe scans on every page, **viewport sweep 375/390/430/768/1024/1440/1920 asserting no horizontal overflow** + screenshots.
- CI workflow runs lint, typecheck, unit, int, build, e2e.

## Deployment (your Vercel account)
New project **`derosmilano`** (separate from cltest): new Neon DB, Blob store, `PAYLOAD_SECRET`, `CRON_SECRET`, `SITE_INDEXABLE=false`; migrations run in `vercel-build`; deploy from a clean export (Hobby commit-author rule); verify live pages + screenshots.
**Needs from you at that point**: (a) a fresh Vercel token in the environment's Network secrets (yesterday's 1-day token has likely expired) — same steps as before; (b) a **Resend** account and its API key entered by you in Vercel → Environment Variables as `RESEND_API_KEY` (I never see it). Until the restaurant's domain is verified in Resend, emails can only be delivered to your own Resend account address — documented.

## Deliverables & order
1. `docs/PROJECT_AUDIT.md` → 2. `docs/IMPLEMENTATION_PLAN.md` → 3. foundation (tokens, i18n, Payload, RBAC) → 4. **homepage polished first** (screenshots for your review) → 5. remaining pages + CMS → 6. reservations, contact, email, map, SEO → 7. full test pass + Lighthouse + responsive sweep, fixing issues → 8. Vercel staging deploy → 9. `docs/FINAL_REPORT.md` + README (setup, deploy, backup, editor guide) + `CLAUDE.md` with your rules.

## Verification
`pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e` all green; Lighthouse (mobile + desktop) on local prod build and staging URL; axe zero serious violations; manual screenshot review at all 7 viewports; live checks on Vercel (pages 200, `/api/reservation-requests` 403 publicly, robots noindex present, JSON-LD valid).

## Information to request from the restaurant (tracked in the audit)
Confirmed opening hours (Monday conflict), email, legal name + P.IVA, price range, geo/directions/transport/parking, menu with current prices + allergens, wine list, signature dishes, story/philosophy copy (IT + EN reviewed), chef/team (if they want it), approved testimonials with permission, high-res photos + logo (vector), social accounts, notification email address(es), privacy-policy data controller details + retention period, whether Quandoo/OpenTable is their official booking channel.
