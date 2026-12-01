# Template 3 (Buffalo-style) — Implementation Plan

Branch: `dhruv-dev`. Status: **built** — see `CONTRACT.md` for what exists.

Changes from this plan made during the build:
* The `ox_temp` merge added the content bridge, so Template 3 joined it as a third template instead of
  being an isolated stack: it shows Template 1/2 pages translated, and empty header/footer fields fill
  from Template 2. Decision 1 below (separate stack) still holds for its own pages / media / globals.
* The page-level sidebar became the `ubColumns` block (same role, works inside translated pages).
* Demo pages reuse existing Template 1 slugs so seeding never adds pages to the other templates.

Template 3 adds a third public site design, modelled on the *layout and component patterns* of buffalo.edu,
selectable in **Site Settings → Site template**. It follows the same architecture as Template 2
(`docs/ox-template/CONTRACT.md`): its own pages collection, media, header/footer/theme globals and blocks, so
switching templates never touches another template's content.

---

## 1. Research summary (headless crawl, 2026-11-23)

Captured with Playwright + local Chrome at 1440×900 (full page) and 390×844 (mobile). 14 pages:
home, UB at a Glance, Academics, Research, Our Leadership, Schools & Colleges, Degree Programs, UBNow (news
listing), a UBNow article, Life at UB, Visiting UB, Contact, 404, plus mega-menu / Info-for / mobile-menu
states. (Admissions is a separate sub-site that redirects; skipped.)

### 1.1 Design tokens

| Token | Value | Use |
|---|---|---|
| `--ub-blue` | `#005BBB` | primary: links, buttons, footer, stats bands |
| `--ub-navy` | `#002F56` | header bar, section bars, news masthead |
| `--ub-sky` | `#2F9FD0` | event date tiles, framed boxes |
| `--ub-gold` | `#FFD86C` | numbers on dark, footer headings |
| `--ub-red` | `#DA3C28` | Apply/Give/Contact buttons, search icon, accordion "+" |
| `--ub-green` | `#427D10` | secondary CTA buttons (Schools/Degree buttons, form submit) |
| `--ub-grey-*` | `#666`, `#535353`, `#E4E4E4`, `#EEE` | body text, sidebar nav, rules |
| Accent stripe | blue / gold / teal / red / sky segments | top edge of card rows & footer |

**Type:** buffalo.edu uses *Sofia Pro* (sans, everything) and *More* (serif, H1s/lead text) — both commercial.
Substitutes (Google Fonts, swappable in Theme settings): **Figtree** for Sofia, **Literata** for More.
Scale: H1 serif ~40px; section H2 sans 700 ~32–56px blue; lead serif 18–20px grey; body sans 15–16px.
Rules use dotted/dashed lines; links in content are blue with a fine underline.

### 1.2 Global chrome

* **Header** — navy bar, 50px. Left: blue "flag" logo tab that hangs below the bar (ribbon notch at bottom).
  Primary nav (5 items) each opening a **mega panel**: headline, image + intro text, 1–3 link-group columns
  (serif group titles, chevron links), grey "You may also be interested in" link bar. Right: red search
  circle → search overlay, **Info for ▾** dropdown (audience links), red **Apply** / **Give** pills.
  Interior pages add breadcrumbs under the bar ("Homepage › Section › Page").
  *Sub-site variant* (Research, UBNow): wide navy masthead with site title + secondary nav — offered as a
  header option on a page, not a separate template.
* **Mobile** — logo + search/hamburger; full-screen drawer with search field and accordion sections
  (each section shows its mega-panel content collapsed into +/− groups).
* **Footer** — blue, colour stripe on top. 4 columns: link list (gold heading), link groups + social
  icons, map image, app badges/extra. Dashed rule, wordmark + address/phone + red Contact button, dashed rule,
  © line with Privacy | Accessibility.

### 1.3 Page types found

| Page type | Example | Composition |
|---|---|---|
| Home | `/` | full-viewport hero slider → intro "We have your major" → 3-up news cards → "See how our research…" line → events → Faces & Voices → stats band → video CTA band |
| Landing (photo) | Academics, Visiting | caption-box hero carousel → serif H1 + lead → button row → navy section bar → small image card row → icon carousel band / tabs + accordion |
| Landing (infographic) | UB at a Glance | dark photo hero + jump buttons → stats on photo → white tabbed panels on navy → icon-stat grids |
| Interior w/ sidebar | Leadership, Schools, Degree Programs | breadcrumbs, left grey section nav + related links, centre content, optional right rail |
| People directory | Leadership | grouped list: portrait, name, title, "› Visit …" link |
| Program A–Z | Degree Programs | tabs (Undergrad/Grad), letter jump bar, 2-col link lists per letter |
| Card listing | Schools | blue title bar + image + stacked green/outline buttons, repeated |
| Feature stack | Life at UB | green intro banner, social strip, big image + heading + text + 3-col link row (repeated), right rail with calendar highlight + teasers |
| News listing | UBNow | masthead + sub-nav, feature carousel (image + grey text panel), 4-col card grid (category label, title, date + excerpt), right rail (featured event, link lists, "in the news"), pager, media strip |
| News article | UBNow story | category label, serif H1, hero image + caption, byline/date, body with right-floated share + pull-quote aside, inline images |
| Contact | Contact | serif H1, boxed form (select, name, email, message, green submit) |
| 404 | any bad URL | image banner, "We're sorry" serif lead, remedies list with search, gold error box |

---

## 2. Ground rules (same as Template 2)

* **No Buffalo branding, copy or photos.** We copy layout/components only. Name = "University Name",
  original placeholder logo/wordmark, placeholder images (reuse `proto-ox/tools/placeholders.js` style SVGs or
  `ox-media`-style generated images), generic copy. Commercial fonts are not used.
* Reference captures stay **out of git** (`reference-ub/` gitignored) — they contain third-party images.
* No new npm dependencies for the frontend. Behaviour JS is small, opt-in via data attributes, works without
  JS (content visible, links usable).
* A11y: one H1, skip link, landmarks, `aria-expanded` on all toggles, slider pause button, reduced-motion.

---

## 3. Architecture

Key: `siteTemplate = 'ub'`, label **"Template 3 — Buffalo-style"**, admin group **"Template 3"**.

| Piece | New file(s) | Reuses |
|---|---|---|
| Template switch | edit `src/globals/SiteSettings.ts` (option) | — |
| Pages | `src/collections/UbPages.ts` (`ub-pages`: title, slug, breadcrumbs, meta, **sidebar** group, layout) | pattern of `OxPages.ts` |
| Media | `src/collections/UbMedia.ts` (`ub-media`, `public/media-ub/`, git-tracked like `media-ox`) | `OxMedia.ts` config + upload limits |
| Globals | `UbHeader.ts`, `UbFooter.ts`, `UbThemeSettings.ts` | `palette`/colour/font field helpers |
| Blocks | `src/blocks/ub/{heroes,content,lists,layout,interactive,index}.ts` | `src/blocks/ox/shared.ts` + `richtext.ts` factories (links, images, rich text, `sec`/`head` groups) |
| Renderers | `src/components/ub/*` (`UbPage`, `UbBlockRenderer`, `UbHeader`, `UbFooter`, `UbNewsArticle`, `UbEventDetail`, `UbNotFound`, `UbRuntime`, `blocks/*`) | `components/ox/lib.tsx` helpers (media URL, link resolve), `OxRichText` |
| CSS / JS | `public/ub-assets/css/{tokens,base,components,pages}.css`, `public/ub-assets/js/ub.js` | — |
| Data getters | `src/lib/payload.ts`: `getUbHeaderData`, `getUbFooterData`, `getUbThemeSettings`, `getUbPage`, `ubSearch` | cached-getter pattern of the ox ones |
| News / Events | **no new fields** — T3 article/event pages render the shared News/Events base fields (title, category, author, featuredImage, content, excerpt, dates, location) | `News.ts`, `Events.ts` |
| Config | register collections/globals in `src/payload.config.ts`; regenerate `payload-types.ts` + `importMap.js` | — |

### 3.1 Routing (each file gets a `'ub'` branch next to the existing `'ox'` one)

`(frontend)/layout.tsx` (fonts, ub CSS, theme CSS, header/footer), `page.tsx` (home = `ub-pages` "home"),
`[...slug]/page.tsx`, `news/page.tsx` (landing = `ub-pages` "news"), `news/[slug]/page.tsx`,
`events/[slug]/page.tsx`, `not-found.tsx`. Template 3 never falls back to Template 1/2 content.
To avoid a third copy of every `if`, add one helper `templateOf(settings)` returning `'usf' | 'ox' | 'ub'`
and switch on it.

### 3.2 Block catalogue (`ubBlocks`, ~24 blocks)

**Heroes**
1. `ubHeroSlider` — full-viewport slides (image or MP4), centred headline, dots + prev/pause/next.
2. `ubCaptionHero` — image carousel with translucent grey caption box (title, text, arrows, dots).
3. `ubPageHeader` — serif H1 + lead + optional share link (interior pages; breadcrumbs come from the page).
4. `ubBannerHero` — 1–2 images with a blue band headline across them (sub-site style), optional underline word.

**Content**
5. `ubRichText` — prose (rich text; lead paragraph style option).
6. `ubIntro` — centred heading; left column of highlighted prompts; right text + buttons.
7. `ubButtonRow` — 1–3 full-width buttons, style blue / green / red / outline.
8. `ubSectionBar` — navy bar heading + optional intro.
9. `ubStats` — big numbers (prefix/suffix/sub-label/source) on blue-net, navy or photo background, optional CTA.
10. `ubIconGrid` — icon/illustration + number + label grid; carousel mode with "+" reveal (Points of Pride).
11. `ubQuoteCarousel` — "Faces & Voices": circle portrait with decorative dots, quote, attribution, avatar switcher.
12. `ubCtaBand` — background video/image band, headline, up to 3 buttons, pause control.
13. `ubFeatureStack` — big image + heading + text + up-to-6 links in 3 columns (repeatable rows).
14. `ubFigure` / `ubPullQuote` — captioned image; floated pull-quote aside (articles).
15. `ubFileList` — document links with file-type icon and size.

**Lists**
16. `ubNewsCards` — 3-up image cards with coloured stripe and blue caption panel (manual or latest news).
17. `ubNewsGrid` — feature carousel + 4-col grid (category, title, date, excerpt) + pager; source = News.
18. `ubEvents` — featured event in sky frame + date-tile list + "See more" (source = Events or manual).
19. `ubCardRow` — 3–6 small image cards, title + underlined link text.
20. `ubPeopleList` — grouped people rows (portrait, name, title, links).
21. `ubProgramCards` — blue title bar + image + stacked buttons (Schools page).
22. `ubAzList` — tabs + letter jump bar + 2-col link lists (Degree Programs).
23. `ubLinkColumns` — chevron link list in 1–3 columns.

**Layout / interactive**
24. `ubTabs` — blue tab strip with nested blocks (Directions), `ubTabbedPanel` variant (white card, dotted
    arrow heading — UB at a Glance).
25. `ubAccordion` — red "+" items.
26. `ubColumns` — 2/3-column wrapper with nested blocks.
27. `ubRail` widgets (page-level `sidebar.right` field, not a block): calendar highlight, image teaser, link list.
28. `ubContactForm` — boxed form (select + name + email + message); submits like `oxContactForm`.

Page-level `sidebar` group on `ub-pages`: `left` (section title, links, related links) and `right` (rail
widgets). When empty the page is full-width.

---

## 4. Execution phases

| # | Phase | Output | Size |
|---|---|---|---|
| 1 | Reference & tokens | `reference-ub/` (gitignored) with captures; `tokens.css` + `base.css` (fonts, type scale, buttons, rules, stripe) | S |
| 2 | Schema | `UbPages`, `UbMedia`, 3 globals, all `ub*` block configs, config registration, `pnpm db:push`, regenerate types/import map | L |
| 3 | Chrome | `UbHeader` (flag logo, mega panels, Info-for, search overlay, mobile drawer), `UbFooter`, `ub.js` toggles | M |
| 4 | Blocks — render + CSS | renderers + `components.css` for §3.2, built in page order: Home → Landing → Interior → News → Contact/404 | XL |
| 5 | Routing | `templateOf()` helper + `'ub'` branches in the 7 route files; metadata; `UbNotFound` | S |
| 6 | Seed content | `src/scripts/seed-ub.ts` (`pnpm seed:ub`): placeholder media, header/footer/theme globals, ~10 demo pages mirroring §1.3 (home, about/glance, academics, leadership, schools, programs, life, visiting, news landing, contact, not-found) | M |
| 7 | Verify | `pnpm tsc --noEmit`, `pnpm build`; Playwright side-by-side screenshots (1440 + 390) of each seeded page vs. its reference; keyboard/no-JS pass; switch site template 1→2→3→1 and confirm each still renders | M |
| 8 | Docs | `docs/ub-template/CONTRACT.md` (fields, blocks, conventions) like the ox contract | S |

Each phase ends with a commit on `dhruv-dev` (no pushes unless asked).

---

## 5. Decisions (defaults chosen — say if you want otherwise)

1. **Separate content stack** (`ub-pages`, `ub-media`, `ub-*` globals) — matches Template 2's
   "independent content" rule. Alternative: reuse Template 2 pages/blocks with a new skin (much less schema,
   but the Buffalo layouts don't map cleanly onto ox blocks and the templates would be coupled).
2. **No static HTML prototype** (Template 2 had `proto-ox/`). CSS and React components are built directly and
   checked against the captured screenshots — avoids building every page twice.
3. **Fonts**: Figtree + Literata (Google Fonts), overridable in Template 3 Theme settings.
4. **Placeholder branding** "University Name" + original logo, same as Template 2.
5. **Template 1 and 2 untouched** apart from the shared route `if`s and Site Settings option.

## 6. Risks

* `pnpm db:push` on the restored database: new tables only, but the push script auto-accepts drizzle
  warnings — read its output; keep the `.sql` dump as backup.
* Payload `importMap.js` must be regenerated after adding admin components.
* Mega-menu + sliders need careful no-JS / keyboard behaviour; budget time in phase 7.
