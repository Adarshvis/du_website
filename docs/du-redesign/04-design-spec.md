# DU redesign — Phase 4: home page design spec

**Builds on:** [01 inventory](01-home-inventory.md) · [02 comparison](02-home-comparison.md) ·
[03 content map](03-home-content-map.md) (keep-all rule: every current home-page item stays).
**Target:** Template 4 ("du") in the CMS, built on our Template 2 (ox) foundation: the same token
system, fluid type scale and block library, with DU tokens, DU-specific components and Hindi
support added.
**Status:** draft for sign-off. Open decisions are listed in §10.

---

## 1. Design principles

1. **Keep everything, show it clearly.** All current content stays (doc 03); the work is grouping,
   hierarchy and readability.
2. **Tasks before stories.** Admissions, exams, notices and colleges come first; reputation
   content follows.
3. **Text is text.** No headlines inside images. Everything is real HTML: readable on phones,
   translatable, searchable and accessible.
4. **Movement is always under the visitor's control.** No marquee. The hero is a carousel (DU
   posts its latest highlights there), so it auto-advances only with a visible Pause button, holds
   while hovered or focused, stops after any manual navigation, and never auto-plays for
   reduced-motion users (WCAG 2.2.2).
5. **One brand colour, used with discipline.** DU purple carries the identity; gold is the single
   accent; everything else is neutral. Every text colour passes WCAG AA.
6. **Hindi renders properly.** Hindi text on English pages (logo, word of the day, notice
   titles) gets matched fonts and a correct `lang` attribute. A full Hindi version is out of scope
   for now (decision 5): the हिंदी link goes to DU's existing Hindi site.

---

## 2. Colour

### 2.1 Palette (primitive tokens)

| Token | Hex | Use |
|---|---|---|
| `--c-purple-50` | `#f7f2fa` | utility bar, inactive tab background |
| `--c-purple-100` | `#efe4f5` | tags, soft panels |
| `--c-purple-200` | `#dcc5e9` | borders on purple, secondary text on dark purple |
| `--c-purple-300` | `#c09bd6` | decorative only |
| `--c-purple-400` | `#9d6cbb` | decorative only |
| `--c-purple-500` | `#80449c` | decorative only |
| `--c-purple-600` | `#72378d` | decorative / hover tints |
| `--c-purple-700` | **`#652b7c`** | **DU brand purple**: links, primary buttons, active tabs |
| `--c-purple-800` | `#51216a` | headings |
| `--c-purple-900` | `#3e1952` | header pills, dark bands, hover |
| `--c-purple-950` | `#291036` | footer, menu overlay, text on gold |
| `--c-gold-100` | `#fdf3d3` | highlights strip |
| `--c-gold-200` | `#fbe6a4` | date badges, date chips |
| `--c-gold-300` | `#f5c84c` | **accent**: secondary buttons, footer headings, stat numbers on dark |
| `--c-gold-500` | `#c9920f` | decorative only |
| `--c-gold-700` | `#7a5600` | gold text on white (rare) |
| `--c-ink` | `#1d1622` | strongest text |
| `--c-text` | `#4a4352` | body text |
| `--c-muted` | `#655e6d` | dates, captions, meta |
| `--c-border` | `#e3dce8` | rules, card borders |
| `--c-surface` | `#f7f4f9` | alternate section background |
| `--c-red-700` | `#b3261e` | urgent items, errors |
| `--c-green-700` | `#1e7a34` | success |

Retired: `#d15eff` (old accent, 3.11:1 on white), `#8c609d` (old footer text, 1.95:1),
`#acb1cd` / `#abafc6` (old greys, about 2:1).

### 2.2 Semantic roles (same role names as the ox template)

| Role | Value | | Role | Value |
|---|---|---|---|---|
| `--surface` | purple-50 | | `--btn-bg` | purple-700 |
| `--accent` | gold-300 | | `--btn-text` | white |
| `--border` | border | | `--btn-hover-bg` | purple-900 |
| `--heading` | purple-800 | | `--btn-alt-bg` | gold-300 |
| `--text-strong` | ink | | `--btn-alt-text` | purple-950 |
| `--text` | text | | `--tag-bg` / `--tag-text` | purple-100 / purple-800 |
| `--link` / `--link-hover` | purple-700 / purple-900 | | `--date-bg` / `--date-text` | gold-200 / purple-950 |
| `--dark-bg` / `--dark-text` | purple-900 / white | | `--footer-bg` / `--footer-text` / `--footer-head` | purple-950 / purple-200 / gold-300 |

**Focus indicator:** keep the ox template's double ring, a 4 px dark ring plus a 2 px white
outline. It is visible on white, purple and photos alike. (A gold-only ring was tested and fails 3:1
on white.)

### 2.3 Contrast proof

All 27 text/background and focus-ring pairs the design uses were computed with the WCAG 2.1 formula. **All 27
pass AA** (minimum 4.5:1 for text, 3:1 for focus rings):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| Body text on white | 9.48 | | Active tab (white / purple-700) | 9.59 |
| Body text on surface | 8.69 | | Inactive tab (purple-800 / purple-50) | 10.72 |
| Muted text on white | 6.22 | | Tag (purple-800 / purple-100) | 9.62 |
| Muted text on surface | 5.71 | | Footer text (purple-200 / purple-950) | 9.01+ |
| Headings on white | 11.83 | | Footer headings (gold-300 / purple-900) | 9.04 |
| Links on white | 9.59 | | Utility bar (purple-900 / purple-50) | 12.99 |
| Primary button (white / purple-700) | 9.59 | | Urgent item (white / red-700) | 6.54 |
| Accent button (purple-950 / gold-300) | 10.84 | | Highlights strip (purple-950 / gold-100) | 15.50 |
| Date badge (purple-950 / gold-200) | 13.88 | | Focus ring on purple-700 (gold-300) | 6.05 |

Text over photographs always sits on a gradient scrim that reaches at least 70% purple-950 behind
the text, so it passes regardless of the photo.

---

## 3. Typography

### 3.00 Revision 2 (24 Nov): Newsreader + DM Sans, as Oxford does it

Why Oxford's type looks good, measured on ox.ac.uk: **body DM Sans (same as ours); headings
Tiempos Headline (a licensed serif) at regular weight**, 45 px section headings and 25 px card titles at
line height 1.2, no tracking, in one blue. The look also depends on **short headlines** and **clean
photos**. Tiempos cannot be used without a licence, so free serifs were rendered next to a live Oxford
crop ([`screens/heading-fonts-2.jpg`](screens/heading-fonts-2.jpg)). **Newsreader** (Production
Type, OFL) is the closest match.

| Role | Font | Weight |
|---|---|---|
| All headings, card and task titles, stat numbers, notice day numbers | **Newsreader** (optical sizes 6–72) | **500** only: the weight that is loaded; `font-synthesis: none` so the browser never fakes bold |
| Body, notice titles, links, UI | DM Sans | 400–500 |

Plus Jakarta Sans (Revision 1 below) stays available as a one-line alternative in `--font-heading`.
Headline hygiene: a trailing "(Month D, YYYY)" moves into the date chip; ALL-CAPS titles are set in
title case; the hero headline stops at the first " - " (the rest is in the summary); headlines over 48
characters drop one size. Dates are written "20 November 2026".

### 3.0 Revision 1 (review of 24 Nov): Plus Jakarta Sans + DM Sans, Hindi parked (superseded by 3.00 for headings)

The serif headings (Source Serif 4) and the Devanagari web fonts were rejected in review. Six
heading options were rendered with real mock-up content
([`screens/heading-fonts.jpg`](screens/heading-fonts.jpg)) and checked in Chrome's font report so
that each one really rendered. **Chosen: Plus Jakarta Sans for headings, DM Sans for everything
else.**

| Role | Font | Weight / tracking |
|---|---|---|
| Hero, section headings (H1/H2), stat numbers, notice day numbers | Plus Jakarta Sans | 700, letter-spacing −0.02 to −0.025em |
| Card, task and menu titles (H3), footer headings | Plus Jakarta Sans | 600, −0.01em |
| Body, notice titles, links, UI, utility bar | DM Sans | 400–500 |

- One CSS variable (`--font-heading`) holds the heading font, so option 2 (DM Sans only) is a
  one-line change.
- **Hindi for now:** no Devanagari web fonts are loaded and no decorative Hindi headings are used.
  DU content that is itself Hindi (the हिंदी link, डीयू कुलगीत, the word of the day, the Hindi
  domains, Hindi news titles) stays and renders in the device's built-in Devanagari font.
  Revisit when the Hindi version is in scope.
- Page weight dropped from 1.0 MB to 0.7 MB as a result.

The rest of §3 below is the original proposal, kept for the record; §3.0 overrides it.

### 3.1 Typefaces (original proposal, superseded by 3.0)

| Role | Latin | Devanagari | Stack |
|---|---|---|---|
| Body, UI | DM Sans | Noto Sans Devanagari | `"DM Sans", "Noto Sans Devanagari", Arial, sans-serif` |
| Headings | Source Serif 4 | Noto Serif Devanagari | `"Source Serif 4", "Noto Serif Devanagari", Georgia, serif` |

All four are free (SIL Open Font License) and served from Google Fonts or self-hosted. Because
the stacks fall back glyph by glyph, **mixed lines like "Cyber सतर्कता 1.0" pick the right font for
each script automatically.** Specimen of all four options tested with real DU text:
[`screens/font-pairings.jpg`](screens/font-pairings.jpg).

| Option | Verdict |
|---|---|
| **A: Noto Sans / Serif Devanagari** | **Recommended.** Matches DM Sans and Source Serif in weight and scale; widest coverage of conjuncts and marks (important for official Hindi). |
| B: Mukta / Tiro Devanagari Hindi | Good body match; Tiro headings look lighter and calligraphic. Acceptable alternative. |
| C: Hind / Martel | Martel headings are heavier than Source Serif and look unbalanced in mixed headlines. |
| D: Poppins only (DU's current font) | Continuity with today's site, but heavy geometric headings lose the editorial feel and long text is harder to read. Use only if DU requires Poppins. |

### 3.2 Scale (the ox template's fluid scale, unchanged)

Sizes grow smoothly from a 320 px to a 1920 px screen. At 390 px and 1440 px:

Values computed from the token formulas in `public/ox-assets/css/tokens.css`; they match the
sizes measured on the ox template in doc 02 (56 / 45 / 25 / 20 / 17 px).

| Token | Use | Mobile 390 | Desktop 1440 | Weight / line height |
|---|---|---|---|---|
| `--fs-4xl` | featured headline, stat numbers | 30.5 px | 55.6 px | serif 400 / 1.15 (1.25 with Devanagari) |
| `--fs-3xl` | section headings (H2) | 26.9 px | 45.3 px | serif 400 / 1.2 (1.25 with Devanagari) |
| `--fs-xl` | sub-headings, panel titles | 20.9 px | 30.1 px | serif 400 / 1.25 |
| `--fs-lg` | card titles (H3), lead text | 18.4 px | 24.7 px | serif 400 (titles) or sans 400 (lead) / 1.3–1.6 |
| `--fs-base` | body, notice titles | 16.3 px | 20.2 px | sans 400–500 / 1.6 |
| `--fs-sm` | meta, tags, dates, utility bar | 14.4 px | 16.6 px | sans 500 / 1.5 |
| `--fs-xs` | **not used for DU content** (12.7 px on phones is below the 14 px minimum) | 12.7 px | 13.6 px | — |

**Hindi rules:**
- Headings that contain Devanagari use a line height of **at least 1.25**, so marks above and below
  the line are never clipped.
- Hindi text carries `lang="hi"` (the whole page on the Hindi version; inline spans on English
  pages), so screen readers switch voice.
- **The minimum is 14 px.** DU's current page uses 12–13 px for dates and addresses; nothing
  goes below 14 px.

---

## 4. Layout

| Item | Value |
|---|---|
| Breakpoints | **390** (phone) · **768** (tablet) · **1024** (small laptop) · **1440** (desktop) |
| Grid | 12 columns desktop, 8 tablet, 4 mobile; gap `--grid-gap` (16 → 22 px) |
| Container | max 1440 px of content (wider screens get margins); side gutter 16 → 66 px |
| Section spacing | `--section-pad` (32 → 66 px top and bottom) |
| Section rhythm | alternate white and `--c-surface` backgrounds; dark bands (purple-900) for stats and admissions only |
| Corners | cards 8–11 px, buttons and inputs 6 px, tags 5 px |
| Prose width | max 46 rem (~70 characters) |
| Touch targets | at least 44 × 44 px on mobile; at least 24 × 24 px anywhere (WCAG 2.2) |

---

## 5. Home page sections

Order and content are fixed by [doc 03](03-home-content-map.md). For each section, this gives
the anatomy, mobile behaviour, and which ox template block it builds on: **Ready** (use as is),
**Adapt** (exists, needs changes) or **Build** (new).

### S1 · Utility bar (Build)
- **Desktop:** one line, 40 px tall, `--surface` background. Three groups separated by thin
  dividers:
  - **left:** Institution of Eminence · NAAC
  - **centre:** Samarth@DU · Student Grievance Redressal · डीयू कुलगीत · UoD Foundation · Udhmodya Foundation
  - **right:** Home · Screen reader access · **हिंदी | English** (decision 5, minimal: हिंदी links to
    DU's existing `/hi/` site with `hreflang="hi"`; English links to the home page) · **A− A A+**
    (buttons with labels: A− 90%, A 100%, A+ steps to 115% then 130%; remembered per browser) ·
    High-contrast toggle
- **Mobile:** skip link, language switch and text-size controls stay visible. The seven centre and
  left links move into a **"Quick links ▾"** disclosure, so they're one tap away and the logo is no
  longer pushed 303 px down.
- The first focusable element on the page is **"Skip to main content"**.

### S2 · Header and menu (Adapt `OxHeader`)
- **Revision 4 (24 Nov), supersedes the bullets below:** DU's own three rows, refined, following
  [05-header-references.md](05-header-references.md):
  - light 40 px utility row with **Quick links ▾**
  - 96 px logo row with Colleges ▾ · Departments ▾ · Important Links ▾, search and an **Admissions
    2026-27** button
  - 52 px purple row with **all 12 DU menus and their dropdowns**, which **stays fixed while scrolling**
    (compact sticky by default: the DU emblem, search and Admissions appear once stuck)
  - Mobile: a sticky purple bar with Menu · Search · Admissions.
  - S1 (utility bar) is merged into this.
- **Revised (review of 24 Nov): two rows, logo directly on white, no tile.**
- **Row 1, white, about 104 px:**
  - **left:** the DU logo straight on white (it has a transparent background), 52–72 px tall. Alt
    text "University of Delhi — दिल्ली विश्वविद्यालय". Replace with DU's SVG when supplied.
  - **right, two quiet text lines (S1 merged in here):**
    - line 1: the 7 utility links in muted text
    - line 2: Home · Screen reader access · हिंदी / English (current one underlined in gold) ·
      A− A A+ · ◐ Contrast
  - No boxes or pills.
- **Row 2, purple-700, 56 px (decision 2):**
  - **left:** plain white text links **Admissions · Notices · Colleges ▾ · Departments ▾ · Important
    Links ▾**
  - **right:** Search · Menu
  - Hover and open state are a 3 px gold-300 underline. No pill backgrounds.
- **Mobile:** row 1 shows the logo plus Search and Menu icon buttons, with "Quick links ▾" and the
  language and text-size tools on one line beneath; row 2 is hidden (its links are in Menu).
- The three ▾ items open DU's existing full-width panels: 91 colleges A–Z in 3 columns, 80
    departments grouped by 16 faculties, and 76 important links in 11 groups. They open on
    click (not hover); Esc closes; one panel at a time.
- **Menu overlay:** full-screen purple-950 background.
  - **left:** all **12 DU menus** as large serif links (Home, About DU, Academics, Courses &
    Syllabi, Research, Libraries, Amenities, Alumni, Administration, Campuses, Tenders,
    News & Events)
  - **right:** selecting a menu shows its links (all 118 across the 12), in two columns
  - Keyboard: focus is trapped inside; Esc closes and returns focus to the Menu button.
- **Tablet:** Admissions, Notices, Search and Menu stay in the bar; the three panels move to the
  top of the Menu overlay.
- **Mobile:** logo, Search and Menu only; the overlay becomes an accordion with Colleges,
  Departments and Important Links first.
- **Search:** a labelled field ("Search du.ac.in") in a drop-down panel.

### S3 · Highlights strip (Build)
- `--c-gold-100` background, a "Highlights" label, then **all ticker items** as plain links
  separated by thin dots. It wraps to two lines at most on desktop.
- An item flagged **urgent** gets a red-700 background with white text and an "Urgent" prefix (not
  colour alone).
- Each item has an optional **expiry date** and disappears automatically afterwards.
- **Mobile:** one row that the visitor scrolls sideways (with snap points and a fade hinting at
  more items). It **never moves by itself**.

### S4 · Hero carousel (revised 24 Nov; Adapt `oxHero` + `oxCarousel`)
- **All five current highlights are slides** (DU updates this regularly). This replaces the "lead +
  4 cards" layout below.
- **Each slide:** full-width photo with a scrim, date chip, headline (text, not image), one-line
  summary and one gold button.
- **Controls** along the bottom: Pause/Play, five slide markers (buttons with the slide title as their
  label), a "1 / 5" counter and previous/next arrows.
- **Rules:**
  - advances every 7 s, with a visible Pause
  - holds while the mouse or keyboard focus is inside
  - any manual navigation stops autoplay
  - `prefers-reduced-motion` starts it paused
  - only the visible slide's links can be tabbed to
  - autoplay is silent to screen readers (`aria-live="off"`); manual changes are announced
    (`"polite"`)
- **Tested:** 13 automated checks covering all of the above.

### S4 (original) · Featured stories, superseded by the carousel above
- **Lead story (item 1 of 5):**
  - full-width photo (16:9, cropped by a focal point set in the CMS)
  - a gradient scrim from the bottom-left
  - a date chip (gold-200)
  - headline in serif `--fs-4xl` (white, text not image)
  - one-line summary
  - **one** button (gold-300: "Watch the convocation", "Read more" and so on)
- **Items 2–5:** four cards in one row below: photo 3:2, date chip, serif title. On tablet
  2 × 2.
- **Mobile:**
  - lead story: photo 4:3 with the text *below* it, not over it
  - items 2–5: compact rows (96 px thumbnail plus title), roughly 420 px for all four
- No rotation. All five are always visible.
- **Editor rules:** headline at most 90 characters; summary at most 160; photo at least
  1600 px wide with no text in the image; alt text required.

### S5 · Find a course + top tasks (Ready `oxSearchBand` + Adapt `oxTiles`)
- **Search band:** purple-900 panel.
  - heading: "Find a course · पाठ्यक्रम खोजें"
  - radio group: UG · PG · PhD
  - a labelled search field and a gold-300 "Search" button
  - Until DU has a course search, the button goes to Courses & Syllabi with the term passed
    along.
- **Task cards (6):** Admissions 2026-27 · Examination & Results · Work with DU ·
  NEP PGCF 2024 Syllabi · NEP UGCF 2022 Syllabi · Academic Bank of Credits.
  - Each card: line icon (24 px, purple-700), label (`--fs-base` 500) and a chevron.
  - Layout: 3 × 2 on desktop, 2 × 3 on tablet, and **list rows** on mobile (about 56 px each).
- Icons are one consistent outline set (for example Lucide, Material Symbols or Phosphor), not
  the current mix of styles.

### S6 · Notices (Build, using `oxTabs` + `oxNewsList`)
- **Heading:** "Notices & updates · सूचनाएं"
- **Tabs (8):** Notifications · Latest News · Press Releases · Events · Spotlight · Lecture
  Series · In Media · Examinations & Results.
  - Built with the ARIA tabs pattern (arrow keys move between tabs).
  - The active tab is white on purple-700; inactive tabs are purple-800 on purple-50 (both well
    above AA, unlike today's 2.4:1).
  - Mobile: tabs scroll sideways as chips.
- **Each tab is a stack of the 10 newest items** (decision 6): a new notice goes on top and the
  oldest drops off the home page (it stays in the archive). Editors can set the limit anywhere from
  5 to 20 in the CMS.
- **Desktop:** two columns of 5. **Mobile:** one column; the first 5 show, with a "Show 5 more"
  button for the rest (no scroll box inside the page). Each row has:
  - a **date badge** (gold-200, day number above the month, the format DU already uses)
  - the **title as one link** (`--fs-base` 500, purple-700)
  - meta: a category tag, plus **"PDF · 1.2 MB"** when the notice is a file and **"New"** for
    items under 7 days old (text, not a GIF)
- Under each panel: **"View all notifications →"**, which opens the archive pre-filtered to that
  tab.
- No age limit: the stack size alone decides what is on the home page.
- **Archive page (Build):** search, category, date-range filters and pagination (20 per page),
  with an RSS feed per category.

### S7 · Activities (Ready `oxCardGrid` + `oxTabs`)
- **Tabs:** Recent Activities · New Initiatives · Awards · Global Linkages.
- **Cards (4 per tab):** photo 3:2 (a branded placeholder when there is no photo; flyers go
  inside the article), date chip, serif title (`--fs-lg`), and a **View all** link.
- **Mobile:** compact rows, the same pattern as S4 items 2–5.

### S8 · DU at a glance (Ready `oxStats`)
- **Purple-900 band.** Each stat shows a large serif number (gold-300, `--fs-4xl`) over a white
  label.
- Stats (decision 4), **six facts, all from DU's own site:** **Established 1922** · **16
  Faculties** · **86 Departments** · **91 Colleges** (the three numbers still link to their
  pages, as today) · **7 lakh+ students** · **NAAC A++**. NIRF rank is left out until DU confirms
  the current figure. All six are editable in the CMS.
- **Layout:** 6 across on desktop, 3 × 2 on tablet, 2 × 3 on mobile.

### S9 · Explore DU (Ready `oxCardGrid`)
- **4 cards:**
  - **Colleges A–Z** (photo) → A–Z page
  - **Departments by faculty** (photo) → directory page
  - **Public Self Disclosure** (photo or icon)
  - **राजभाषा प्रकोष्ठ**, a text card on gold-100 with the **आज का शब्द** box, e.g.
    "उत्पादकता — Productivity", updated daily from the CMS
- **Mobile:** 1 column, with photos shown at 16:9.

### S10 · Admissions call to action (Ready `oxCtaBand`)
- Campus photo with a purple-950 scrim at 75% or more.
- Kicker "Want to know more about University of Delhi?", H2 "Ready to start your exciting
  journey?", a line on the 2026-27 registration, and a gold button **"Admission Website ↗"**
  (marked as opening an external site).

### S11 · DU in pictures and film (Adapt `oxFeature` + `oxGallery`)
- **Feature panel:** DU – Short Movie as a video thumbnail with a play button. The YouTube player
  loads **only on click**, so nothing downloads up front.
- **Three link cards:** Glimpses · DU Centenary · Highlights 2025.
- **Photo strip:** DU Gallery photos with arrows, pause control and real alt text, plus
  **"View entire gallery →"**.
- **Mobile:** the feature, then 1-column cards, then a strip that scrolls sideways by touch.

### S12 · Services (Ready `oxTiles`)
- **4 tiles:** IT Services (DUCC) · Placement Cell · HR & Trainings · Cyber Security.
- Each is a photo with a bottom scrim and a white label (always at least 4.5:1).
- 4 across on desktop, 2 × 2 on mobile.

### S13 · DU@Social Media (Build)
- **4 columns:** Facebook · UnivofDelhi on X · YouTube · CyberDost on X.
- Each column header has an icon, the account name and an "Open ↗" link.
- **Feeds load only when the section scrolls into view.** Until then, and whenever a widget is
  blocked, the column shows a "View posts on Facebook / X" link, so **it is never an empty
  box**.
- X: one script for both feeds (not 6), limited to 3 posts each.
- YouTube: the latest 4 videos as a plain link list (no embed).
- **Mobile:** stacked; each feed shows at most 3 posts.

### S14 · Contact strip (Adapt `OxFooter`)
- Logo, DU Map (a thumbnail linking to Google Maps), **North Campus** and **South Campus**
  addresses, and social icons.
- Each icon has an accessible name (for example "DU on YouTube").

### S15 · Footer (Adapt `OxFooter`)
- **Purple-950 background.**
- **Columns:**
  - **About DU** (About DU, University Handbooks, Courses Offered, Alumni)
  - **DU Governance** (Administration, Committees, Guidelines & Notifications, Rules & Policies)
  - **Contact Us** (Locate Colleges, Telephone Directory, Student Grievance Redressal)
  - **Important Links** (Ministry of Education, University Grants Commission)
  - **Website policies:** Privacy Policy, Disclaimer, Site Map, plus the GIGW additions:
    Accessibility Statement, Help, Feedback, Terms of Use, Copyright Policy, Hyperlinking Policy
- **Headings** gold-300; links purple-200, white on hover.
- **Bottom bar:**
  - "© 2026 University of Delhi"
  - Powered by Samarth · Maintained by DUCC
  - the three Hindi domains
  - the security-audit badge (SVG or a small PNG under 20 KB)
  - **"Last updated: 24 November 2026"** (GIGW)

---

## 5b. Visual language (added after review, 24 Nov)

The first mock-up used Oxford's type but not its *look*: it boxed everything. Measured on the
same 1440 px page: Oxford has 1 bordered element and photos covering 61% of the page; mock-up v1
had 69 bordered elements, 45 fully boxed and 12 pill shapes, with 23% photo coverage. These rules
prevent that:

1. **No borders around content.** Cards are photo + text with no frame or background. Lists
   (notices, tasks, social links) are separated by 1 px hairlines only.
2. **Photos carry the page.** Full-width hero; photo-led cards (image on top, serif title below,
   as in Oxford's "Explore the University"); a split image-and-text feature. Text goes *over* a photo
   only with a scrim and only when the photo has no text of its own.
3. **Tabs are underlined text**, not pills: the active tab has a 3 px purple underline.
4. **Dates are typographic:** a large serif day number with a small uppercase month, not a coloured
   box.
5. **Colour comes in bands, not boxes:** white, a light tint, the dark purple band (course search and
   tasks), the purple stats band, the full-width admissions photo.
6. **Only three shapes are rounded:** photos (10 px), buttons (6 px) and the circular arrow and
   social buttons.

Result for mock-up v2 on the same measure: **3 fully boxed elements (was 45), 0 pills (was 12)**,
37% photo coverage (limited by DU's current images, most of which are posters). Side-by-side
images: [`screens/compare/`](screens/compare/).

## 6. States and interaction

| Element | Rules |
|---|---|
| Links | purple-700, underlined in body text; hover purple-900 with a thicker underline; visited same colour |
| Buttons | primary purple-700 → hover purple-900; accent gold-300 → hover gold-200; disabled 40% with `aria-disabled` |
| Focus | double ring (4 px dark + 2 px white) on **every** interactive element; never removed |
| External links | ↗ icon plus visually hidden "(opens external site)"; open in the same tab unless DU requires a new one |
| File links | type and size shown: "PDF · 1.2 MB" |
| Motion | transitions of 150–300 ms only; everything respects `prefers-reduced-motion` |
| Loading | cards and lists reserve space so the page doesn't jump |

---

## 7. Accessibility and GIGW checklist

| Requirement | How it is met |
|---|---|
| Skip link, landmarks | "Skip to main content" first; `<header>`, `<nav>`, `<main>`, `<footer>` |
| One H1 | visually hidden "University of Delhi — दिल्ली विश्वविद्यालय"; sections use H2, cards H3 |
| Language | `<html lang>` per version; inline `lang="hi"`; hreflang links between versions |
| Text resize | A− / A / A+ up to 130%, and layouts survive 200% browser zoom |
| Contrast | §2.3: every text pair at least 4.5:1; a high-contrast mode is available |
| Keyboard | everything reachable; menus and panels close with Esc; tabs use arrow keys |
| No auto-movement | no marquee or auto-carousel; reduced-motion respected |
| Images | alt text required in the CMS; decorative images marked `alt=""` |
| Forms | every field labelled; errors described in text |
| Documents | PDF links state type and size; HTML versions preferred for notices |
| GIGW pages | Screen reader access, Accessibility Statement, Help, Feedback, Terms, Privacy, Copyright, Hyperlinking, Site Map, last-updated date |

---

## 8. Performance budget (home page)

| Measure | DU today | Budget |
|---|---|---|
| Total download (first load) | 14.5 MB | **≤ 2 MB** |
| HTML | 751 KB | ≤ 150 KB (menus and panels load once, not with every page's HTML) |
| Hero / lead image | 2.2 MB PNG | ≤ 250 KB (AVIF/WebP, `srcset`, sized per screen) |
| Images below the first screen | loaded at once | `loading="lazy"` |
| Third-party scripts | X ×6, Facebook, GTM, 3× jQuery | social only when in view; analytics deferred; no jQuery |
| Largest contentful paint (4G phone) | not measured | ≤ 2.5 s |

---

## 9. Content rules for editors

1. **No text inside images.** Posters and flyers go in the article body, not in hero or card
   slots.
2. **Every image needs alt text** describing what it shows ("Vice-Chancellor addressing
   graduates at the 103rd convocation"), not "First slide".
3. Headline at most 90 characters; summary at most 160; notice titles say what the notice
   *is* ("Recruitment: TGT posts, last date 30 Nov 2026").
4. Set an **expiry** on highlights and urgent items.
5. Upload notices as HTML text where possible; when a PDF is needed, it must be text-searchable,
   not a scan.

---

## 10. Decisions (agreed 2026-11-24)

| # | Decision | Agreed |
|---|---|---|
| 1 | Font pairing | **Option A:** DM Sans + Source Serif 4 + Noto Sans / Serif Devanagari |
| 2 | Header colour | **Two rows:** white logo row (logo directly on white) + purple-700 navigation row (revised after review) |
| 3 | Lead story layout | Text over the photo with a scrim on desktop; text below the photo on mobile |
| 4 | Stats in S8 | Established 1922 · 16 Faculties · 86 Departments · 91 Colleges · 7 lakh+ students · NAAC A++ |
| 5 | Hindi scope | **Minimal:** हिंदी links to DU's existing `/hi/` site; no Hindi pages built now; Hindi text on English pages still gets proper fonts and `lang="hi"` |
| 6 | Notices on home | **A stack of the 10 newest per tab** (editable 5–20); oldest drops off to the archive; no age limit |

### Still with DU

| # | Item | Notes |
|---|---|---|
| 7 | **Assets** | (a) DU logo as an SVG vector file from DU's media office or DUCC (the current PNG blurs when enlarged); (b) 15–20 high-resolution photos of campus, students and events **with no text on them**. The mock-up uses current DU images as placeholders until then. |
| 8 | **Six outdated items** (doc 03 §3) | Proposed defaults, awaiting DU: exam tab → add current notices · hidden Study/Work panes → leave hidden · copyright → one line "© 2026 University of Delhi" · IE 8 support line → remove · OWASP 2017 badge → keep until a newer certificate · "English" link → point to the English page |

## Next step

A **clickable HTML mock-up** of this home page (desktop and mobile) using these tokens and the
agreed decisions, for visual sign-off; then Phase 5: Template 4 built in the CMS.
