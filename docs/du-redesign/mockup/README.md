# DU home page mock-up

A static, clickable mock-up of the redesigned du.ac.in home page, built to
[04-design-spec.md](../04-design-spec.md) with **real DU content** (snapshot of 24 Nov 2026) and
the keep-all rule from [03-home-content-map.md](../03-home-content-map.md). It is for visual
sign-off and is **not** the CMS template (that is Phase 5).

**Revision 2 (24 Nov 2026), after review:** two-row header (logo on white plus a purple
navigation row), no boxed content, photo-led cards, underlined tabs, typographic notice dates and
an Oxford-style footer. See [spec §5b](../04-design-spec.md) and the Oxford-vs-DU side-by-side
images in [`../screens/compare/`](../screens/compare/). `build.mjs` now also runs a **keep-all
check** on every build: all 435 link labels from the current DU home page must appear (4
intentional rewordings are listed in the script).

**Revision 3 (24 Nov 2026):** the hero is now an accessible **carousel** of all five DU highlights
(the separate "In the spotlight" row is gone, since its items are slides 2–5), and headings use
**Newsreader** at weight 500, the closest free match to Oxford's Tiempos (spec §3.00). Notices now
start at 1,827 px on mobile (DU today: 5,067 px).

**Open:** double-click `index.html`. It needs an internet connection for the Google Fonts only.

## Rebuild

```sh
node docs/du-redesign/mockup/extract.mjs   # proto-du/raw/home.html  -> data.json (real content)
node docs/du-redesign/mockup/images.mjs    # proto-du/assets images  -> img/*.webp (resized)
node docs/du-redesign/mockup/build.mjs     # data.json + img         -> index.html
```

Run from the repository root. Uses `cheerio` and `sharp` from the project's dependencies.

## What to try

- **Header:** Colleges ▾ / Departments ▾ / Important Links ▾ open DU's full panels; Menu opens all
  12 menus (arrow keys move between them, Esc closes).
- **Utility bar:** A− / A / A+ text size, ◐ Contrast. On a phone, "Quick links" opens the 7 links.
- **Notices:** 8 tabs, each a stack of the 10 newest items; on a phone 5 show, then "Show 5 more".
- **Keyboard:** press Tab once on load and "Skip to main content" appears.

## Checked (24 Nov 2026)

| Check | Result |
|---|---|
| Widths 360 / 390 / 768 / 1024 / 1280 / 1440 / 1920 px | no horizontal scrolling |
| Interaction script (16 checks: skip link, panels, menu focus and Esc, ARIA tabs, text size to 130%, contrast, mobile show-more, quick links) | all pass, no JS errors |
| Same audit as DU and Oxford (doc 02) | 1.0 MB total (DU 14.5 MB), 1 h1, skip link, `<main>`, 0 images without alt, 0 unlabelled fields, 1 contrast flag (a visually hidden heading: false positive) |
| Mobile position of Notices | 2,149 px (DU today: 5,067 px); page height 9,560 px (DU today: 12,319 px) |

## Known placeholders

- **Photos:** current DU banners and flyers, which have text baked in. DU is to supply photos
  without text (spec §10, item 7).
- **Logo:** current PNG on a white tile, until DU supplies an SVG.
- **Social feeds:** shown as "load on scroll" placeholders with working links (no live embeds in the
  mock-up).
- **Course search, site search, Screen reader page, GIGW policy pages:** not wired up (`#`).
- **Social icons in the contact strip:** letters stand in for brand icons.
- **Content flag found while building:** DU's own colleges list includes "Rajkumari Amrit Kaur
  College of Nursing" twice (kept as on the live site).

Screenshots: [`../screens/mockup/`](../screens/mockup/).

## 26 Nov 2026: photo trial and running-text marquee

- **Photo trial (layout unchanged):** `node docs/du-redesign/mockup/photos.mjs` then
  `node docs/du-redesign/mockup/build.mjs` builds `index.html` with photos (since 26 Nov the default; `--posters` builds `index-posters.html` with the original DU posters). 13 poster images
  are replaced with photographs from https://glimpses.du.ac.in: HD "Campus Life", the Vice Regal
  Lodge, and real event photos for Viksit Bharat (Hindi) and Cyber सतर्कता. Each photo and its source
  page is listed in `img/photos.json`; originals are cached in `proto-du/glimpses/`. Comparison:
  `screens/mockup/photos-before-after-top.jpg` and `-full.jpg`.
- **Highlights marquee (option A):** replaces DU's `<marquee>` in the same 40 px strip.
  - a CSS loop over two copies of the list; the copy is `inert` and `aria-hidden`
  - about 50 px/s whatever the number of items
  - a visible pause button; pauses on hover and on keyboard focus
  - "Urgent" tag on the Refund of Fee item
  - with reduced motion: still and scrollable
  - 15 automated checks pass; screens `v6-marquee-1440.jpg` and `v6-marquee-390.jpg`
  - CMS later: label, link, urgent on/off, start and end dates

## 26 Nov 2026: hero and marquee colour trials

The cream strip and the dark purple hero were judged not good. These are alternatives, switchable in
the address bar with no change to the default:
- **Hero:** `?hero=white`, `?hero=tint` (DU lavender) or `?hero=photo`. The photo version is
  LAPL-style: a full-width photo with text over a darkened lower and left edge.
- **Highlights strip:** `?bar=white` or `?bar=lavender` (both with a purple label), or `?bar=gold`
  (a LAPL-style alert band).
- **Screens:** `screens/mockup/v7-looks-compare.jpg`, `v7-looks-mobile.jpg` and
  `v7-hero-photo-slides.jpg` (all 5 slides in photo mode).

**Decision (26 Nov 2026):** the full-width photo hero (`hero=photo`) and the white highlights strip
(`bar=white`) are now the default, set on `<html data-hero="photo" data-bar="white">`. To compare
with earlier looks, use `?hero=classic&bar=cream` (the old dark purple hero and cream strip) or the
other trial values. Screens: `screens/mockup/v8-default-1440.jpg`, `-1024.jpg` and `-390.jpg`.

## 26 Nov 2026: five sections reworked (ideas taken from a reference concept)

Every DU link is kept; the keep-all check reports 0 missing.
- **Quick access:** the six top tasks are now one white card that overlaps the foot of the hero
  (6 columns on desktop, 3 at tablet, 2 on phones). "Start your DU journey" keeps the course search.
- **Notices and Latest events side by side:** Events moved out of the notice tabs into their own
  column (6 items, then "All events (74)"). The other 7 tabs remain; each shows 6 notices with
  "Show 4 more". DU's events feed carries posting dates, not event dates, so the column is titled
  "Latest events", not "Upcoming".
- **DU in Focus** (was Activities at DU): per tab, one feature card (image plus purple panel) and a
  compact list of the rest.
- **DU at a glance:** an icon above each figure, centred.
- **DU in pictures and film:** a campus mosaic. A large Short Movie tile with three photos from
  glimpses.du.ac.in (slots `mosaic-1` to `mosaic-3` in photos.mjs), Glimpses, DU Centenary, then
  Highlights 2025. The old 3-photo gallery strip is removed.
- **Screens:** `screens/mockup/v10-*.jpg` (desktop and `-390` phone).
- **Start your DU journey** (follow-up, 26 Nov): it was left almost empty once the task links moved
  into quick access. It is now one white card:
  - a short intro
  - a pill switch for Undergraduate / Postgraduate / Ph.D. above the course search
  - a **Browse** row of 10 chips, all existing DU links from the Courses & Syllabi and Academics menus
  - tighter spacing above Notices

## 26 Nov 2026: LAPL elements added (nothing removed)

Every DU link is kept; the keep-all check reports 0 missing.
- **"What can we help you find?"** replaces the quick-access row and the journey card. It is one card
  over the foot of the hero:
  - left: kicker "Start your DU journey", level switch, a large search, and **Search courses** /
    **Search the website** buttons, then the Browse chips
  - right: the six top tasks as an underlined icon list
  - arch scallops along the lower edge echo the Vice Regal Lodge
- **Spotlight:** DU Centenary and University Highlights 2025, each a photo with an overlapping gradient
  panel.
- **Find a college:** a Vice Regal Lodge photo with a search card that filters all 91 colleges and
  institutions as you type:
  - up to 6 results, with a polite live count for screen readers
  - Enter opens the first match
  - "Browse all colleges A–Z"
- **Information for:** six photo cards with coloured bars: prospective students, students,
  international students, researchers, faculty, alumni. Each links to an existing DU page.
- **Points of pride:** a three-photo strip with an overlapping card of four tiles: IoE, NAAC A++, NIRF,
  rankings. Each links to DU's own page.
- **Jaali divider:** a diamond lattice in lavender and gold.
- **Photos:** photos.mjs now caches per width and falls back to the glimpses original, so no photo is
  upscaled. Screens: `screens/mockup/v11-*.jpg`.
- **Page order:** hero, find card, notices + events, DU in Focus, stats, spotlight, find a college,
  explore, admissions banner, information for, pictures and film, points of pride, services, social,
  footer.
- **Follow-up (26 Nov):**
  - The quick-access cards are restored over the hero.
  - "What can we help you find?" is now one compact bar: title, Courses / Whole website switch, field,
    one Search button. Below it is a single "Popular" line of 6 links. The UG/PG/PhD switch, the
    second button and the 10 chips are gone.
  - The Spotlight title link colours are set explicitly, including visited links.
