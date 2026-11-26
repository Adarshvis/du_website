# Template 4 ("Unique") — Schema & Rendering Contract

Selected with **Site Settings → Site template = "Template 4 — Unique (best of 1–3)"** (`siteTemplate: 'unique'`).
Unique combines all three templates: the **look is Template 1 (usf / DU)** — evergreen / USF green / gold,
Barlow Condensed uppercase headings with the diagonal hatch, Open Sans, always-visible main menu,
"Start your journey" gateway, open feature splits with » links over connected-line patterns, dark
footer — the **component library is Template 2 (ox)** (schemas, runtime, content / listing / form
blocks) and **Template 3 (ub)** adds the hero slider, stats band, testimonials, CTA band, document list,
"Info for" menu and the footer stripe / contact row. Nothing in Templates 1–3 is imported at runtime.

## 1. Where things live

| Piece | File |
|---|---|
| Blocks (schema) | `src/blocks/unique/*` (`uq*` slugs, `Uq*` interface names, admin groups "Template 4 · …") |
| Pages collection `uq-pages` | `src/collections/UqPages.ts` |
| Media collection `uq-media` → `public/media-unique/` (git-tracked) | `src/collections/UqMedia.ts` |
| Globals `uq-header`, `uq-footer`, `uq-theme-settings` | `src/globals/Uq*.ts` |
| Renderers / page shell / header / footer / article, event, 404 | `src/components/unique/*` |
| Behaviour | `components/unique/runtime.ts` (Template 2 base) + `runtime-extras.ts` (borrowed blocks) |
| Data getters | `src/lib/unique.ts` |
| Content-bridge adapter | `src/lib/bridge/unique.ts` |
| Styles | `public/unique-assets/css/` — `fonts.css` (self-hosted Template 1 fonts), `tokens.css` (Template 1 values on Template 2 token names), `base.css` / `components.css` / `pages/*` (Template 2 components), `unique.css` (borrowed components), `look.css` (the Template 1 look, loaded last). Tokens only. |
| Demo content | `src/scripts/seed-unique.ts` (`npm run seed:unique`) |
| Schema push (Template 4 tables only) | `src/scripts/push-schema-unique.ts` (`npm run db:push:unique`) |
| Static prototype | `proto-unique/` (`node proto-unique/build.mjs`, `styleguide.html`) |

Table names: the header menu arrays use `uq_items`, `uq_h_l2`, `uq_h_l3` (a plain `dbName` is a whole
table name — never reuse another template's).

## 2. Content bridge — Template 4 is the hub

Template 4 is the centralised template: content written in **any** template shows in every other one,
and every template keeps its own pages individually editable (a native page for a slug always wins).
`FALLBACK_ORDER` (`src/lib/bridge/index.ts`), used by `resolvePage()` in `src/lib/payload.ts`:

| Active template | Own page, then |
|---|---|
| Template 1 `usf` | `uq-pages` → `ox-pages` → `ub-pages` |
| Template 2 `ox` | `uq-pages` → `pages` → `ub-pages` |
| Template 3 `ub` | `uq-pages` → `ox-pages` → `pages` |
| Template 4 `unique` | `pages` (Template 1, where a site's own content lives) → `ox-pages` → `ub-pages` |

The first match is translated into the active template's blocks at render time (nothing is copied), so
editing a page in any template updates every template that does not own that slug. A `uq-pages` page
is read through `withoutMissingMedia` in every template. `not-found` is never borrowed: each template
keeps its own 404, so the editable Unique 404 below never shows in Templates 1–3; the `/demo` pages do.
Site search in every template lists the pages it shows (own first, then this order, one per slug).

Header / footer: in Templates 1–3, empty header / footer content is filled from the raw `uq-header` /
`uq-footer` first, then from the template's previous fallback (`getChrome()`). Empty `uq-header` /
`uq-footer` content is filled from the (already filled) Template 2 globals, plus the Template 1
call-to-action buttons, audience links, address and phone (`uqHeaderWithFallback`, `uqFooterWithFallback`),
never from another template's filled globals that already used Unique (no cycles). The seed leaves their
content empty on purpose.
Built-ins when nothing exists: `/news` (news list with filters + pager), `/search` (search results), 404.
Template 2 body blocks stored on shared News / Events (`ox.layout`) render via `fromOxBlocks()`.

## 3. Blocks

All Template 2 blocks except Map, Share and the watermark, plus:

| Block | Source | Notes |
|---|---|---|
| `uqHeroSlider` | Template 3 slider + Template 1 height / image focus + Template 2 button pair | image / MP4 slides, dots, prev / pause / next, sr-only H1 |
| `uqQuotes` | Template 3 "Faces & voices" | portrait quotes, avatar switcher |
| `uqFileList` | Template 3 | file icon, label, size; new tab |
| `uqDivider` | Template 1 | `<hr>` |
| `uqGateway` | Template 1 audience gateway | "Start your journey: [select] Explore" bar; translated usf `audienceGateway` lands here |
| `uqStats` `style: band`, `prefix`/`suffix`/`source`, `cta` | Template 3 stats band | dark band with optional photo |
| `uqCtaBand` `image` / `video` / `secondary` | Template 3 CTA band | video pause button |
| `uqFeature` `links` | Template 1 chevron links / Template 3 feature stack | 2-column chevron list |
| `uqEventList` `featureFirst` | Template 3 events | framed first event |
| `uqAzIndex` `links` (flat) + `filter` | Template 3 auto-grouping + Template 1 directory search | |
| `uqSidenav` `sticky` | Template 1 side navbar | |
| Person cards / profile without photo | Template 1 profile cards | initials avatar |

Header (`uq-header`): Template 1 structure — logo row with "Quick links" dropdown, outlined call-to-action
buttons and the main menu always visible on desktop (≥1200px) with dropdown panels — plus the Template 3
"Info for" dropdown, the Template 2 search panel and slide-in menu (tablets / phones) and the Template 1
alert banner. Footer (`uq-footer`): Template 2 footer +
colour stripe and `contact` row (address / phone / button) from Template 3.

## 4. Demo content and missing files

* `npm run seed:unique` puts the demo pages under **/demo** (`/demo`, `/demo/about`, …) so they never
  replace a real page; only the editable 404 (`not-found`) is a real Unique page.
* Uploads whose file is missing on disk (a database copied without `public/media*`) are removed from the
  data before rendering (`src/lib/unique-media.ts`): no broken images or empty frames. Without media the
  home hero becomes a compact banner, a feature box becomes a title / text split, a card becomes a panel,
  an empty gallery disappears, and the header / footer logo becomes a text wordmark of the site name.
* Translated Template 1 content keeps its DU layout: features → open splits with » links (pattern panel
  when the image is missing), statistics → big-number band, audience gateway → `uqGateway`, video cards
  → cards linking to the video with a play badge.
