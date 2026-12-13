# DeRos Milano — Audit of the current website

Audit date: 2026-12-13 · Audited site: https://www.derosmilano.it/

The audit was done like an ordinary visitor: page fetches, the public WordPress REST API and a Lighthouse run. The hosting header says *"This is a production environment, you are not allowed to pentest this"*. No security testing was done.

Labels used in this document:

- **Confirmed**: seen on the official site.
- **Unverified**: found only on third-party listings or conflicting.
- **Opportunity**: an improvement, not a defect.

---

## 1. Platform and structure

| Item | Finding |
|---|---|
| CMS / builder | WordPress 7.2, Elementor 3.32.5, Astra 4.11.9 theme, Kadence Blocks (two page builders on one site) |
| Hosting | Aruba (WAF in front) |
| Canonical host | `https://derosmilano.it/` → 301 → `https://www.derosmilano.it/` ✔ |
| Published URLs (from `wp-sitemap.xml`) | `/`, `/menu/`, `/contatti/`, `/dove-siamo/`, `/homepage/`, `/author/wp_18231308/` |
| Languages | `<html lang="it-IT">`, but **the content is in English**. There is no English/Italian switch. The menu is bilingual inline (IT line + EN line). |
| Navigation | Home · Contacts · Find Us · Facebook · Instagram · TikTok. The footer menu also lists "Homepage" and "homepage" twice. |

### Old URLs → redirect strategy (no SEO-relevant URL is dropped)

| Old URL | New URL | Type |
|---|---|---|
| `/` | `/` | same |
| `/menu/` | `/menu` | 308 (trailing slash) |
| `/contatti/` | `/contatti` | 308 |
| `/dove-siamo/` | `/dove-siamo` | 308 |
| `/homepage/` | `/` | 308 permanent |
| `/author/:slug*` | `/` | 308 permanent |
| `/wp-sitemap.xml` | `/sitemap.xml` | 308 permanent |
| `/feed/`, `/comments/feed/` | `/` | 308 permanent |

## 2. Content found on the official site (confirmed)

| Field | Value on the site | Notes |
|---|---|---|
| Name | DeRos | Logo reads "DeRos – Fine Restaurant" |
| Tagline / title | "FINE DINING RESTAURANT" | Also used as the `<title>` of every page |
| Address | Via Romagnosi, 4, 20121 Milano MI, Italy | |
| Phone | +39 02 3651 7680 (`tel:+390236517680`) | |
| Opening hours | "DINE IN · Monday – Sunday · 12:00 – 15:00 · 19:00 – 23:00" | ⚠ Tuttamilano and Quandoo list **closed on Monday**, so this **must be confirmed** |
| Since | "since 2016, has proudly served guests in Milan and beyond" | |
| Reservation | **SevenRooms**: `https://www.sevenrooms.com/reservations/ristorantederos` | Existing provider, **kept as the default booking channel** |
| Social | facebook.com/deros.ristorante · instagram.com/deros.ristorantemilano · tiktok.com/@derosristorante | |
| Map | Google Maps embed + `https://maps.app.goo.gl/t5BjE6xVXBp1mNLd6` | |
| Email, legal name, P.IVA | **Not published** | Required for the privacy policy (data controller) |
| Prices | **Not published** anywhere on the official menu | Not invented; the price field is optional and hidden when empty |
| Allergens | **Not published** | Required by EU Reg. 1169/2011 (written or on request); CMS field provided |
| Chef / team, awards, reviews | **Not published** | Not invented; testimonials section hidden until approved items exist |

### Copy on the site (English, verbatim; source for seed content)

> **AUTHENTIC. REFINED. ITALIAN.** A journey through authentic italian flavours. An intimate fine-dining restaurant with an exceptional culinary offering, DeRos fish restaurant presents an extensive menu of delights, crafted with the freshest ingredients to bring homemade creations straight to your table. Join us for an unforgettable dining experience today.

> **About Us.** DeRos is a restaurant of excellence and authenticity that, since 2016, has proudly served guests in Milan and beyond. Our mission has always been to offer high-quality cuisine to all who seek to combine a warm, inviting atmosphere with masterful cooking, creating a truly extraordinary dining experience.

> **Menù.** The food we serve at DeRos is both wholesome and delicious. We use only the freshest ingredients and cater to every dietary need. Discover our menu, rich in flavor, and contact us to reserve your table today!

There is no Italian version of this copy, so the Italian text in the new site is a **draft translation marked "needs review"** in the CMS. Machine translation is not a substitute for professionally reviewed copy.

### Menu (page `/menu/`, last modified 2026-02-24)

The menu has four categories (Entrees, First course, Main course, Dessert) and 25 items. Items have an Italian name and, for 23 of the 25, an English translation; **there are no prices.** Every item is imported verbatim, **including spelling as published** ("iukari", "Cruditè", "Tiramisu’"), so that the restaurant can correct it. The import is flagged `verified = true` (published by the restaurant) with the source date. Prices stay empty.

## 3. Media inventory

62 media items:

- **34 real photographs** of DeRos listed (uploaded 2025-08). 30 of them can be downloaded:
  - interior and entrance;
  - wine service;
  - dishes that match the current menu: red tuna carpaccio, spaghetti with clams and datterini tomatoes, red mullet tempura with artichokes, and a dessert.

  These are used as seed images. Alt text is written from what is visible and can be edited.
- **Logo**: `logo-scontorn-1.png`, a navy script logo on a transparent background (900×901). Tone-on-tone variants (ivory for dark backgrounds) are derived from it. **A vector original should be requested.**
- **Videos**: `deros-sito.mp4` is **77 MB** and is loaded on the homepage. It is not reused as is; it needs to be re-encoded or posted on social media.
- **Not used**:
  - 12 stock photos (Pexels-style). Some show pizza, sushi omakase and gin, which are not DeRos.
  - 4 "Example-B-Roll" template images.
  - 6 `logo-placeholder` images.
- 5 photos listed in the media library return 404 (deros-11, -13, -22, -40 and the second logo file).
- **All real photos have empty alt text** on the current site.

## 4. Confirmed problems

### Design and UX
- Generic template look (Astra/Elementor defaults). Headings use the Pinyon Script and Roboto fonts, inconsistent with the logo.
- Two page builders (Elementor and Kadence) on the same site make styles inconsistent and pages heavy.
- **"Contatti" and "Dove siamo" are empty pages** (header and footer only, no content, no form).
- No visible privacy policy or cookie policy link. This is a **GDPR gap**: the site embeds Google Maps, which loads Google resources without consent.
- Duplicate pages: `/homepage/` (empty) and `/`. The footer lists "Homepage" twice.
- Reservations go only to SevenRooms. There is no in-site path for visitors who prefer a request form or phone.

### Content
- The site language is mixed: `lang="it-IT"` with English copy, Italian slugs and an Italian/English menu.
- Hours conflict with third-party listings (Monday).
- No menu prices, allergens or dietary information. Dietary needs are mentioned ("cater to every dietary need") but not shown.

### SEO
- **No meta description** on any page; the same `<title>` "FINE DINING RESTAURANT" everywhere (the brand name is missing from titles).
- No Open Graph or Twitter cards, no JSON-LD (`Restaurant`), no hreflang.
- Four `<h1>` elements on the homepage ("AUTHENTIC. REFINED. ITALIAN.", "Open Hours", "About Us", "Find Us"); headings are out of order.
- An author archive (`/author/wp_18231308/`) is exposed in the sitemap.
- Broken development references in production:
  - `http://de-ros.local/wp-content/uploads/elementor/google-fonts/css/roboto.css`
  - `…/robotoslab.css`
  - a link to `http://de-ros.local/menu/` (mixed content and a dead link).

### Performance (Lighthouse 12, headless Chromium, 2026-12-13)

| Metric | Mobile | Desktop |
|---|---|---|
| Performance score | 86 | 83 |
| LCP | 3.2 s ✖ (target < 2.5 s) | 0.8 s |
| CLS | 0 | **0.311 ✖** (target < 0.1) |
| TBT | 100 ms | 0 ms |
| Page weight | **43.7 MB** | **53.2 MB** |
| Accessibility | 94 | 95 |
| Best practices | 75 | 74 |
| SEO | 92 | 92 |

The weight comes mainly from the 77 MB video and full-size images.

Caveat: this sandbox blocks some third-party hosts (e.g. `www.google.com` for the map), so real-world numbers are likely somewhat worse.

### Accessibility
- Links without a discernible name (icon-only social links).
- ARIA roles used on incompatible elements.
- Heading order is not sequential.
- Empty alt text on every real photo.

### Security / privacy
- A Google Maps Embed API key is visible in the page source (normal for the Embed API). It **should be restricted by HTTP referrer** in Google Cloud. The new site uses a key-less click-to-load embed instead.
- No privacy notice for data that SevenRooms and Google Maps process.

## 5. Opportunities
- Bilingual site (Italian primary, English) with proper hreflang and translated slugs.
- A structured, editable menu with allergens, dietary labels, optional prices and "market price" notes.
- Reservation options:
  - Keep SevenRooms as the primary channel.
  - Add an honest request form and a phone fallback, switchable in the CMS.
- Editorial design that lets the strong photography lead (white plates and blue velvet interior against the olive and ivory palette).
- JSON-LD `Restaurant` built only from confirmed data, so it can improve rich results.
- Lightweight pages: optimised images and no autoplay video.
- Accessible navigation, a skip link, visible focus and labelled forms.

## 6. Missing information: checklist for the restaurant

- [ ] **Opening hours**: is the restaurant open on Monday? Any lunch/dinner differences, closing days, holidays?
- [ ] Public **email** address and the address(es) that should receive reservation/contact notifications.
- [ ] **Legal name, P.IVA, registered office**: the data controller for the privacy policy.
- [ ] Is **SevenRooms** the official booking channel? Are the Quandoo/OpenTable listings still active?
- [ ] **Menu**: current dishes, **prices**, **allergens**, dietary labels, seasonal items. Spelling corrections ("iukari", "Cruditè").
- [ ] Wine list / drinks (the photos show Champagne and wine service).
- [ ] Which dishes are **signature dishes**?
- [ ] Story / philosophy copy in **Italian and English**, professionally reviewed.
- [ ] Chef / team presentation (only if they want it).
- [ ] Testimonials, with **written permission** from each guest.
- [ ] Awards or press mentions (only verified ones).
- [ ] **Vector logo** and brand colours; approval to show the logo in ivory on dark backgrounds.
- [ ] High-resolution photo originals and the photographer credit.
- [ ] Price range (€€€ / €€€€) for structured data.
- [ ] Transport, parking and accessibility info (step-free access?).
- [ ] Data retention period for reservation requests and contact messages (default proposed: 24 months).
- [ ] Approval of the staging site before it is made indexable on the real domain.
