# DeRos Milano — Final report (staging)

**Staging site:** https://derosmilano.vercel.app (private: `noindex` everywhere until the restaurant approves)
**Admin:** https://derosmilano.vercel.app/admin
**Repository:** https://github.com/pulsar0369/derosmilano.it (branch `main`)
**Date:** 13 December 2026

Related documents: [PROJECT_AUDIT.md](PROJECT_AUDIT.md) · [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) ·
[DECISIONS.md](DECISIONS.md) · [README](../README.md) · [CLAUDE.md](../CLAUDE.md)

---

## 1. What was inspected

- **The current site, www.derosmilano.it**, crawled like a normal visitor (the host forbids penetration testing).
  - Pages inspected: homepage, `/menu/`, `/contatti/`, `/dove-siamo/`, `/homepage/`, the author archive, the sitemap and the feeds.
  - Also examined: headers, meta tags, structured data, images, links and the SevenRooms booking link.
- **Platform:** WordPress + Elementor (Astra/Kadence themes) on Aruba hosting.
- **The repository** `pulsar0369/derosmilano.it` was **empty**. This is a new build that reuses the proven patterns of the
  earlier `cltest` project (RBAC helpers, validation, Payload/Vercel Blob configuration, test setup).
- **A baseline Lighthouse run** of the current site (see § 9).

## 2. Problems identified (confirmed)

Full details are in [PROJECT_AUDIT.md](PROJECT_AUDIT.md) § 4. In short:

- **Content:** the Contatti and Dove siamo pages are empty. The copy is English-only on an Italian site. Some menu items have no English line.
- **SEO:** the same title on every page, no meta descriptions, no Open Graph, no hreflang, no JSON-LD. There are four `<h1>` elements on the
  homepage, and an author archive is exposed in the sitemap.
- **Technical errors:** links to a development host (`de-ros.local`) left in production. A Google Maps API key is visible in the source.
- **Performance:**
  - Mobile LCP is 3.2 s and desktop CLS is 0.311, both failing.
  - Pages weigh **43.7 MB (mobile) and 53.2 MB (desktop)**, mostly a 77 MB background video and full-size images.
- **Accessibility:** empty image alt texts and heading order problems.
- **Privacy:** no privacy or cookie policy link.

## 3. What was implemented

**Pages.** All pages exist in Italian (primary, no prefix) and English (`/en`), with localized URLs:

| Page                                  | Italian             | English         |
| ------------------------------------- | ------------------- | --------------- |
| Home (11 sections, as briefed)        | `/`                 | `/en`           |
| Our story                             | `/la-nostra-storia` | `/en/our-story` |
| Menu                                  | `/menu`             | `/en/menu`      |
| Gallery (filters + keyboard lightbox) | `/galleria`         | `/en/gallery`   |
| Contact (form, map, hours)            | `/contatti`         | `/en/contact`   |
| Location (map, directions)            | `/dove-siamo`       | `/en/location`  |
| Reservations                          | `/prenota`          | `/en/book`      |
| Request sent                          | `/prenota/inviata`  | `/en/book/sent` |
| Privacy                               | `/privacy`          | `/en/privacy`   |
| Cookies                               | `/cookie`           | `/en/cookies`   |

**Redirects.** All old WordPress URLs redirect permanently: `/homepage/` → `/`, `/author/*` → `/`, `/wp-sitemap.xml` → `/sitemap.xml`, feeds → `/`.
The trailing-slash forms of the old URLs (`/menu/`, `/contatti/`, `/dove-siamo/`) redirect to the new pages.

**Homepage sections.**

- Navigation: sticky, with language switch and a "Prenota un tavolo" button.
- Hero: "L'ARTE DEL MARE." / "THE ART OF SEAFOOD." with a real photo of the dining room.
- Introduction.
- Three signature dishes from the real menu.
- Philosophy.
- Experience: three real photos.
- Menu preview: the real categories (Antipasti, Primi, Secondi, Dolci).
- Testimonials: **hidden** until approved ones exist.
- Gallery preview.
- Location and reservation.
- Footer.

**Design system.**

- Colours: the brief's palette as Tailwind `@theme` tokens, plus contrast-checked variants for small text (`champagne-deep`, `stone-deep`, …).
- Fonts: Cormorant Garamond with Inter, loaded through `next/font`.
- Editorial layouts with varied compositions rather than identical cards; restrained motion that respects reduced-motion settings.

**Content.** Everything comes from the current site and is stored in Payload, so staff edit it without code:

- 25 menu items, quoted verbatim, **without prices**.
- 30 real photos plus the logo.
- The opening hours as published, marked "awaiting confirmation" because listings disagree about Monday.
- SevenRooms as the booking channel.
- Social links.

**Reservations, designed to be honest.**

- **SevenRooms** remains the main way to book, so the existing integration is preserved.
- A **request form** is also available:
  - It collects date, time (configured service times only, **not** availability), guests, name, email, phone, notes and consent.
  - The result says "Richiesta inviata — non è ancora una conferma"; it is never presented as a confirmed booking.
  - Staff confirm requests in the admin.
- The booking mode (SevenRooms link / request form / phone only) is switchable in _Reservation settings_.

**Contact form.**

- Validated in the browser and on the server.
- Messages are stored in the CMS and visible to administrators only.

**Maps.** The Google map is **click-to-load**, so nothing contacts Google until the visitor asks for it (privacy friendly, no cookie banner needed).

**Downloadable menu PDF.**

- Optional, one per language; the link appears only once staff upload an approved PDF.
- None was uploaded: the only PDF found online is a third-party file with unverified prices.

## 4. Architecture decisions (summary — see [DECISIONS.md](DECISIONS.md))

- **Stack, as mandated:**
  - Next.js 16 App Router (Server Components by default).
  - TypeScript strict, Tailwind v4.
  - Payload CMS 3 with the PostgreSQL adapter.
  - next-intl for routing and UI strings; Payload localization (it/en, fallback to Italian) for content.
- **Client JavaScript only where needed:**
  - Mobile menu, language switcher, forms, gallery lightbox and the map button.
  - Form validation code (zod) stays on the server; a shared helper had been pulling it into every page, and this was fixed.
- **Caching:**
  - Pages are pre-rendered and revalidated hourly.
  - Saving anything in the CMS revalidates the site immediately.
- **Queries:**
  - All public reads go through `src/lib/queries.ts` with `overrideAccess: false` and `draft: false`.
  - Unpublished or unverified content therefore cannot reach visitors.
- **Database migrations:**
  - The schema changes only through committed migrations (`src/migrations`).
  - Automatic schema push is disabled on Vercel and in CI.
- **Deploy pipeline:**
  - `vercel-build` runs `payload migrate` → `pnpm seed` (does nothing once content exists) → `next build`.
- **Navigation and footer structure live in code.** Their labels are translated UI strings.
  - All business facts (address, phone, hours, social links, menu) are CMS-managed.
  - The page structure is tied to routes, so making it editable would add risk without benefit.
- **Language settings live in code (it/en).** Adding a language requires translated copy and routes anyway.

## 5. Database structure (PostgreSQL via Payload)

**Collections** (each has its own table, `_locales` tables for translated fields, and `_v` tables where drafts exist):

| Collection             | Purpose                     | Notes                                                                                                                 |
| ---------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `users`                | Staff accounts              | role (4 roles), login lockout                                                                                         |
| `media`                | Public photos               | localized alt/caption, category, credit, `isPlaceholder`, focal point                                                 |
| `documents`            | Public PDFs (e.g. the menu) | PDF only                                                                                                              |
| `menu-categories`      | Menu sections               | order, optional parent (subcategories), kind (food/wine/drinks)                                                       |
| `menu-items`           | Dishes                      | drafts; optional price + price note; EU-14 allergens; dietary labels; `verified`, `available`, `seasonal`, `featured` |
| `gallery-images`       | Gallery                     | category, featured, order → media                                                                                     |
| `testimonials`         | Reviews                     | public only if approved **and** permission confirmed                                                                  |
| `pages`                | Page copy and blocks        | drafts; `needsReview`; SEO fields; optional menu PDF                                                                  |
| `reservation-requests` | Booking requests            | status: requested/confirmed/declined/cancelled/noShow; consent time; privacy version                                  |
| `contact-messages`     | Contact form                | admin only                                                                                                            |
| `rate-limits`          | Abuse protection            | hidden, hashed keys only                                                                                              |

**Integrity and data handling:**

- Relationships use foreign keys, with indexes on slugs, keys, status and date.
- A daily Vercel Cron job deletes reservation requests and contact messages older than 24 months (`DATA_RETENTION_MONTHS`).

**Globals:** Restaurant info (with a **Confirmed** flag per fact group), Opening hours, Social links, SEO defaults, Reservation settings and Home page.

**Backups:**

- Neon keeps point-in-time history.
- Media files are stored in Vercel Blob.

## 6. Roles and permissions (enforced on the server in Payload access functions)

|                                               | Super Admin | Administrator |   Editor    | Reservation Manager |
| --------------------------------------------- | :---------: | :-----------: | :---------: | :-----------------: |
| Users and roles                               |      ✔      |  own account  | own account |     own account     |
| Pages, menu, media, gallery, testimonials     |      ✔      |       ✔       |      ✔      |          —          |
| Restaurant facts, hours, reservation settings |      ✔      |       ✔       |      —      |          —          |
| Reservation requests                          |      ✔      |       ✔       |      —      |          ✔          |
| Contact messages                              |      ✔      |       ✔       |      —      |          —          |

Further rules:

- The first account becomes Super Admin, and the last Super Admin can be neither demoted nor deleted.
- Nobody, staff included, can create reservation requests or messages through the API. Only the validated server actions can.

## 7. Security implementation

- **Validation:**
  - Zod schemas are shared by client and server, and every value is checked again on the server.
  - Text is cleaned and HTML-escaped in emails; links are checked for safe protocols.
- **Abuse protection:**
  - A hidden honeypot field and a minimum fill time.
  - **Rate limiting in PostgreSQL**: 5 submissions per hour per hashed IP. IPs are salted and hashed, never stored raw.
- **Headers:**
  - Content-Security-Policy, HSTS, `X-Frame-Options`, `nosniff`, Referrer-Policy and Permissions-Policy.
  - `X-Robots-Tag: noindex` while on staging.
- **Authentication:**
  - Payload auth with 4-hour sessions, lockout after 5 failed attempts and SameSite cookies.
  - CSRF protection covers the site's own origins.
- **Uploads:** images limited to JPEG/PNG/WebP/AVIF and documents to PDF only, with a 10 MB limit. Invalid files are rejected (verified).
- **Secrets:**
  - Only in Vercel environment variables.
  - `.env` is git-ignored; `.env.example` holds placeholders only.
  - `PAYLOAD_SECRET` and `CRON_SECRET` were generated randomly and never displayed.
- **Live checks on staging:**
  - `/api/users`, `/api/reservation-requests`, `/api/contact-messages` and `/api/rate-limits` → **403** for the public.
  - `/api/cron/retention` → **401** without the secret.
  - A wrong admin password → **401**.

## 8. Testing results (final run)

| Check                                              | Result                                                                                                               |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| ESLint                                             | 0 errors, 0 warnings                                                                                                 |
| TypeScript (strict)                                | 0 errors                                                                                                             |
| Unit tests (Vitest + React Testing Library)        | **43 passed**                                                                                                        |
| Integration tests (real PostgreSQL)                | **18 passed**: role matrix, public vs private data, drafts hidden, testimonials, rate limiting, retention, documents |
| End-to-end (Playwright, desktop + Pixel 7)         | **66 passed**, 8 skipped (desktop-only checks on the mobile project)                                                 |
| Accessibility (axe, WCAG 2.2 AA rules)             | 0 violations on all 18 pages × 2 devices                                                                             |
| Responsive sweep 375/390/430/768/1024/1440/1920 px | no horizontal overflow; screenshots reviewed                                                                         |
| Production build                                   | succeeds with no warnings                                                                                            |
| Fresh-database deploy (migrate → seed → build)     | verified locally and on Vercel                                                                                       |

The end-to-end tests cover:

- Navigation, and language switching that keeps the current page.
- Old URL redirects and the 404 page.
- The menu from the CMS, with no invented prices.
- Keyboard use of the mobile menu, and of the gallery lightbox.
- The click-to-load map.
- The SevenRooms link.
- The reservation form: validation, and the "request, not confirmed" wording.
- Contact form submission.
- Staging `noindex`.

## 9. Performance measurements

All measured with Lighthouse 12 (headless Chromium). Mobile figures are the median of 3 runs and use Lighthouse's
_simulated_ slow-4G and mid-range-phone throttling; desktop figures are from 1 run.

**Staging (https://derosmilano.vercel.app):**

| Page      | Mobile perf. | Mobile LCP | CLS | TBT   | Desktop perf. | Desktop LCP | A11y | Best pr. |
| --------- | ------------ | ---------- | --- | ----- | ------------- | ----------- | ---- | -------- |
| Home      | 89           | 3.7 s      | 0   | 62 ms | 100           | 0.8 s       | 100  | 100      |
| Our story | 91           | 3.5 s      | 0   | 60 ms | 99            | 0.9 s       | 100  | 100      |
| Menu      | 93           | 3.2 s      | 0   | 64 ms | 99            | 0.9 s       | 100  | 100      |
| Gallery   | 88           | 3.8 s      | 0   | 67 ms | 99            | 1.0 s       | 100  | 100      |
| Contact   | 91           | 3.5 s      | 0   | 67 ms | 99            | 0.8 s       | 100  | 100      |
| Book (EN) | 91           | 3.5 s      | 0   | 70 ms | 99            | 0.8 s       | 100  | 100      |

SEO scores 69 on every page **only because of the deliberate staging `noindex`**. It will rise once `SITE_INDEXABLE=true`.

**Before → after (homepage, mobile):**

|                | Before  | After       |
| -------------- | ------- | ----------- |
| Page weight    | 43.7 MB | **0.46 MB** |
| Desktop CLS    | 0.311   | **0**       |
| Accessibility  | 94      | **100**     |
| Best practices | 75      | **100**     |

**Against the targets:**

- **CLS < 0.1:** met everywhere (0).
- **LCP < 2.5 s:**
  - Met on desktop (0.8–1.0 s).
  - **Not met in Lighthouse's simulated mobile test (3.2–3.8 s).**
  - In the same runs, the LCP the browser actually recorded was 0.27–0.45 s. The simulation models a slow phone on slow 4G.
  - Improvements made along the way:
    - The form-validation library was removed from every page (−33 KB of JS).
    - Fonts trimmed and the italic font no longer preloaded.
    - Icons are 85% smaller.
    - The hero image has high fetch priority.
  - Remaining weight is mainly the Next.js/React runtime (~170 KB compressed) and three web fonts.
  - Next options, if field data shows a need:
    - A smaller or more compressed mobile hero image.
    - Dropping one font weight.
- **INP < 200 ms:** cannot be measured in a lab test. The lab proxy, Total Blocking Time, is 60–70 ms on mobile. Real INP and LCP should be
  confirmed with field data (Chrome UX Report / PageSpeed Insights) once the site is public and has traffic.

## 10. Remaining dependencies (what the restaurant or owner must provide)

**Before launch: information** (full checklist in [PROJECT_AUDIT.md](PROJECT_AUDIT.md) § 6)

- **Opening hours.** Is the restaurant open on Monday? Then tick _Confirmed_.
- **Public email**, plus the notification address(es) for requests.
- **Legal name, P.IVA and registered office.** These complete the privacy and cookie pages, which contain `[DA COMPLETARE]` markers and need legal review.
- **Menu.** Prices (optional), allergens, dietary labels, and the wine list if they want one online.
- **Copy review.** The Italian copy is a draft marked _Needs review_, and the English is the site's own English text. Both need professional review.
- **Testimonials.** Only with each guest's written permission.
- **Vector logo and original photos**, with the photographer credit.
- **Price range and geo coordinates**, if they should appear in structured data.

**Technical (owner):**

- **Email (Resend):**
  1. Create a Resend account.
  2. In Vercel → _Settings → Environment Variables_, add `RESEND_API_KEY` and `EMAIL_FROM`.
  3. Verify the restaurant's domain in Resend.
  - Until then, notifications are only logged; nothing is sent.
- **First admin sign-in:**
  1. The seeded account's email is `superadmin@deros-staging.invalid`.
  2. Its password is the `SEED_ADMIN_PASSWORD` variable, shown in Vercel → derosmilano → _Settings → Environment Variables_.
  3. After signing in, change the email and password in the admin.
  4. Delete the `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` variables.
- **Notification emails:** add them in the admin, under _Reservation settings_ → notification emails.
- **Database credentials:** create a least-privilege role in the Neon console. Use it as `DATABASE_URL` for the app, and keep the owner role for migrations only.
  - Today the app uses the owner role created by the Neon integration.

## 11. Deployment instructions

**Current setup** (Vercel project `derosmilano`, team scope `pulsars-projects`):

- Functions run in `fra1` (Frankfurt), on Node 22.
- Neon Postgres `deros-db` (Frankfurt) and Vercel Blob `deros-media` are connected.
- Environment variables: `PAYLOAD_SECRET`, `CRON_SECRET`, `SITE_INDEXABLE=false`, plus the seed admin variables.

**To deploy a new version:**

- Use the Vercel dashboard, or the CLI: `vercel deploy --prod`.
- Every deploy runs the migrations first.
- After changing a collection: run `pnpm generate:types`, then `pnpm payload migrate:create <name>`, and commit the migration.
- The Vercel Hobby plan accepts deploys only from commits by team members, so automatic Git deploys may need the commit author set
  to your own GitHub account.

**To go live:**

1. The restaurant approves the content.
2. Set `SITE_INDEXABLE=true` in Vercel.
3. Add the `derosmilano.it` and `www.derosmilano.it` domains to the project.
4. Point DNS at Vercel from the registrar (Aruba).
5. Redeploy.
6. Submit `/sitemap.xml` in Google Search Console.
7. Remove the Google Maps API key from the old site, or restrict it.

**Local setup, checks and the editor guide:** see [README.md](../README.md).

## 12. Issues found and fixed during deployment

- **Seeded photos missing from Blob.** The seed script reused one request-context object for every operation. The storage plugin leaves a
  "skip upload" flag on such an object, so only the first of 31 photos reached Blob.
  - Fixed with a fresh context per operation.
  - The 30 missing files were restored by a one-off repair step (`SEED_REPAIR_MEDIA`, now switched off again).
  - All 31 images now return 200.
- **Interactive prompt during the build.** The seed step had pushed the schema in development mode, which made the build stop with a
  question. Schema push is now always off on Vercel.
- **Homepage gallery gap.** The last frame now spans the full width.

## 13. Added after the report: WhatsApp chat button

- **Where it appears:** a round WhatsApp button at the bottom right of every page, plus a WhatsApp entry on the
  contact page, in the homepage "visit" section and in the footer.
- **How it works:** a plain link to `https://wa.me/<number>` with a pre-filled greeting in the visitor's language.
  There is no script and there are no cookies; nothing reaches WhatsApp until the visitor taps the button.
- **Before the number is known**, the button is still shown, but it never opens WhatsApp: without a number, WhatsApp
  would send the guest's message to a contact the guest picks, not to DeRos. Instead, a note says "WhatsApp in arrivo"
  ("coming soon") and offers the phone number and the contact form.
- **Once the number is entered** in _Restaurant info → WhatsApp number_, the same button opens a chat with DeRos, and
  WhatsApp links also appear on the contact page, in the "visit" section and in the footer. The number must include
  the country code (`+39 …`); the admin rejects anything else.
- **On/off switch:** _Show the WhatsApp button_ (on by default) hides the button completely if the restaurant decides
  not to use WhatsApp.
- **Greeting:** _WhatsApp pre-filled message_ sets it per language. If left empty, the standard greeting is used.
- **Privacy:** the privacy and cookie pages now mention WhatsApp (Meta), in the live pages and the starting content.
- **Tests:** unit (number validation and link building), integration (the admin rejects numbers without a country
  code), end-to-end (the "coming soon" note, no wa.me link without a number) and axe accessibility checks with the button shown.
  - Results: 44 unit, 19 integration and 68 end-to-end tests pass.

## 14. Added after the report: attention animations

- **Logo:** a gold light sweeps across the DeRos logo when a page opens, and again on hover or keyboard focus.
- **Homepage hero:** the photo settles in with a slow zoom, and a thin champagne wave line draws itself under the title.
- **Photos on the homepage:** they open like a curtain as they scroll into view (browsers with scroll-driven
  animations; elsewhere they simply show).
- **WhatsApp button:** three soft pulse rings two seconds after a page opens, then it stays still.
- **Accessibility:** every animation is short and runs once (or on hover / while scrolling), so nothing keeps moving
  for more than 5 seconds (WCAG 2.2.2). All of them are turned off for visitors whose device asks for reduced motion.
  Text is never hidden by them, and the zoom moves the hero image without delaying it, so page speed is unaffected.
- **Code:** CSS only, no new dependencies: `logo-shine`, `hero-zoom`, `wave-draw`, `image-reveal` and
  `attention-pulse` in `src/app/(frontend)/globals.css`.
- **Tests:** lint, typecheck, 44 unit, 19 integration and the full end-to-end suite (68 passed, 8 skipped), including
  axe scans of every page. The axe test now waits only for timed animations, because scroll-linked ones finish
  only when scrolled to (they clip images, never text).
