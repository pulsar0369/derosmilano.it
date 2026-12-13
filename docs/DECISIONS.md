# Decisions log

| # | Date | Decision | Why |
|---|---|---|---|
| 1 | 2026-12-13 | Deploy as a **private staging** site (`SITE_INDEXABLE=false`: robots disallow, `noindex`, `X-Robots-Tag`) | The owner has the restaurant's permission, but content needs the restaurant's approval before going public |
| 2 | 2026-12-13 | **SevenRooms** stays the default reservation channel (`ReservationSettings.mode = external`); the request form and phone are alternative modes | The audit found SevenRooms is the existing provider; the brief says to preserve existing integrations |
| 3 | 2026-12-13 | Reservation requests are never shown as confirmed; no availability is displayed | Brief: never invent availability or auto-confirm without a real integration |
| 4 | 2026-12-13 | Italian is the primary locale (unprefixed URLs); English lives under `/en` | Italian slugs already exist; the brief says Italian is primary |
| 5 | 2026-12-13 | The menu is imported verbatim (IT + EN as published), **without prices** | The official menu has no prices; prices are never invented |
| 6 | 2026-12-13 | Italian versions of the English homepage copy are **drafts flagged `needsReview`** | No Italian source exists; automatic translation is not a substitute for reviewed copy |
| 7 | 2026-12-13 | Only the 30 available real DeRos photos are used; stock and template images are excluded | Never present unrelated or generated images as the restaurant's |
| 8 | 2026-12-13 | The 77 MB homepage video is not reused | Performance (LCP / page weight); it can be re-added as a short, compressed, muted clip later |
| 9 | 2026-12-13 | The Google Map is **click-to-load** (no Google request before consent) and uses the key-less embed | GDPR; no cookie banner is needed while no other third-party scripts or analytics exist |
| 10 | 2026-12-13 | The logo is used in tone-on-tone variants (ivory/charcoal) derived from the original PNG | It must read on the olive/ivory palette; a vector original and approval are requested |
| 11 | 2026-12-13 | Rate limiting is Postgres-backed (no Redis) | Avoids an extra service; works on Vercel serverless |
| 12 | 2026-12-13 | No testimonials are seeded; the section stays hidden until approved items with permission exist | Never fabricate feedback |
| 13 | 2026-12-13 | Deploys go out from a clean `git archive` export | Vercel Hobby blocks commits whose author is not a team member |
