# proto-ox — Design system & build guide

Static HTML/CSS/JS design-reference prototype modelled on the **visual design** of the saved ox.ac.uk pages
(`reference/`). Branding, copy and imagery are **neutral placeholders** ("University Name", original crest
logo, generated SVG images). Phase-2 agents build every remaining page **only** from this document plus
`assets/css/*` and `assets/js/main.js` — do not add new CSS files or page-specific `<style>` blocks unless a
component is genuinely missing (if so, add it to `components.css` and document it here).

* Live references: `index.html` (home, complete), `styleguide.html` (every component rendered),
  `templates.html` (template inventory).
* Canonical component markup: `components/ui/*.html` (also inlined in §5 below).

---

## 1. Ground rules

| Rule | Detail |
|---|---|
| Branding | Name is always **University Name**. Logos: `assets/images/logo-reverse.svg` (outlined, on dark) and `assets/images/logo.svg` (filled navy square, on light). Never use Oxford names, crests, photos or copy. |
| Copy | Short realistic-but-generic headings + lorem-ipsum style body. People: "Professor A. Example", "Dr B. Example". Emails `@university-name.example`. |
| Images | Only `assets/images/ph-<ratio>-<1..6>.svg` placeholders (see §10). Decorative images get `alt=""`; content images get `alt="Placeholder: …"`. |
| External requests | Google Fonts only (in `head.html`). No trackers, no CDNs, no jQuery. |
| CSS | Use existing classes. Theme with `data-theme`, never hard-code colours in markup. No inline styles except one-off demo values. |
| JS | Behaviours are opt-in via data attributes (§7). Everything must work (content visible, links usable) without JS. |
| A11y | One `<h1>` per page, landmark `<main id="main-content" tabindex="-1">`, skip link (in header partial), visible focus, `aria-expanded` on all toggles, `alt` on all images, respect `prefers-reduced-motion` (handled globally). |

### 1.1 File structure

```
proto-ox/
  build.js                  node build.js  → expands layouts/ into the site root
  package.json              {"type":"commonjs"} (parent folder is an ES-module package)
  DESIGN.md                 this file
  layouts/                  page SOURCES (edit these)
    index.html              → index.html
    templates.html          → templates.html
    styleguide.html         → styleguide.html
    about/index.html        → about/index.html   (etc. — phase 2)
  components/
    shared/                 head, icons, header, footer, scripts, course-search, feedback, watermark
    home/                   home page sections 01–11
    ui/                     one example partial per component (styleguide + copy source)
  assets/css/tokens.css     custom properties (palette, roles, fluid scale, motion)
  assets/css/base.css       reset, element typography, layout (l-*), surfaces (s-*), utilities (u-*)
  assets/css/components.css every c-* component
  assets/js/main.js         all behaviours
  assets/images/            logo*.svg, watermark.svg, ph-*.svg placeholders
  tools/placeholders.js     regenerates ph-*.svg (node tools/placeholders.js)
  _review/                  screenshots (not linked from pages)
```

### 1.2 How to add a page

1. Create `layouts/<path>/index.html` (e.g. `layouts/news/article/index.html`). Folder pages are always
   `index.html`; the only root-level file pages are `index.html`, `templates.html`, `styleguide.html`, `404.html`.
2. Use this skeleton (interior page — non-overlay header):

```html
<!DOCTYPE html>
<html class="no-js" lang="en-GB">
<head>
<!-- @include components/shared/head.html -->
<title>Page title – University Name</title>
</head>
<body>
<!-- @include components/shared/header.html -->
<nav class="c-breadcrumb" data-theme="dark" aria-label="Breadcrumb">…see §5.6…</nav>
<main id="main-content" tabindex="-1">
  <!-- page hero (§5.8) -->
  <!-- @include components/shared/watermark.html -->
  <!-- sections: <section class="l-section"><div class="l-container">…</div></section> -->
</main>
<!-- @include components/shared/feedback.html -->
<!-- @include components/shared/footer.html -->
<!-- @include components/shared/scripts.html -->
</body>
</html>
```

3. Every internal URL / asset path starts with `{{root}}` (e.g. `{{root}}assets/images/ph-3x2-1.svg`,
   `{{root}}news/article/index.html`). `build.js` rewrites it to `""`, `"../"`, `"../../"`.
4. Includes: `<!-- @include components/<path>.html -->` (exact syntax, one per line; includes may nest).
5. Run `node build.js` from `proto-ox/` and open the built file (e.g. `about/index.html`) directly in a
   browser (file:// works — the icon sprite is inline). **Never edit the built files in the root** — they are
   overwritten. Mark your template "Ready" in `layouts/templates.html`.
6. The **home-style overlay header** is automatic: if the page contains `.c-hero` (feature hero), the header
   becomes transparent and sits over the image (`body:has(.c-hero) .c-header`). Every other page gets the
   solid navy header.

---

## 2. Design tokens (`assets/css/tokens.css`)

### 2.1 Fluid engine
All type and spacing scale linearly between a **320px** and **1920px** viewport (clamped above 1920):

```
--fluid-bp: calc((100vw - 20rem) / 1600);          /* 0 at 320px → 1px at 1920px */
value = calc(<min rem> + <delta px> * var(--fluid-bp))
```
At 390px `--fluid-bp`≈0.044, at 1440px = 0.7, at 1920px = 1.

### 2.2 Palette (raw)

| Token | Hex | Role |
|---|---|---|
| `--c-navy-950` | `#002147` | dark surface (header, heroes, feature boxes), footer bar, light-theme strong text |
| `--c-navy-900` | `#0050b3` | dark-theme border |
| `--c-azure-800` | `#0059e6` | dark-theme pressed ring |
| `--c-azure-600` | `#0083ff` | dark-theme button hover; input placeholder text |
| `--c-azure-500` | `#00adff` | dark-theme button focus |
| `--c-cyan-400` | `#26d2ff` | dark-theme button / link underline / tag |
| `--c-cyan-100` | `#cef4ff` | dark-theme disabled button bg |
| `--c-royal-950` | `#172754` | — |
| `--c-royal-900` | `#1e3e8a` | light-theme headings, button hover |
| `--c-royal-800` | `#1d42a6` | light-theme accent, primary button, link underline, input border |
| `--c-royal-400` | `#61aaf9` | light pressed ring |
| `--c-royal-300` | `#93c9fd` | light disabled text/ring |
| `--c-royal-100` | `#dbebfe` | light disabled bg |
| `--c-sky-50` | `#f1f7fd` | dark-theme body text |
| `--c-sky-100` | `#e0edf9` | **light surface** (blue bands), dark-theme headings |
| `--c-sky-200` | `#b9d6f2` | light border, dark-theme accent (header icons, dots) |
| `--c-sky-900` | `#2e477a` | caption text |
| `--c-yellow-300` | `#f2d25e` | date/meta badge bg |
| `--c-teal-800` | `#15616d` | date/meta badge text |
| `--c-offwhite-100` | `#f2f0f0` | **page background**, even table rows, footer rules |
| `--c-ash-600` | `#61615f` | light-theme body text, accordion rules |
| `--c-white` | `#ffffff` | footer bg, cards on grey, tags |
| `--c-error` | `#9b2d11` | errors, required asterisk |
| `--c-warning` / `--c-success` | `#e7c90b` / `#00bf19` | status |

### 2.3 Theme roles — always use these in components
Set `data-theme="dark"` or `data-theme="light"` on any element; descendants re-theme. `:root` is light.

| Role token | Light (default) | Dark (`data-theme="dark"`) |
|---|---|---|
| `--surface` (panel/band bg) | `#e0edf9` sky-100 | `#002147` navy-950 |
| `--accent` (markers, dots, rules) | `#1d42a6` | `#b9d6f2` |
| `--border` | `#b9d6f2` | `#0050b3` |
| `--heading` | `#1e3e8a` | `#e0edf9` |
| `--text-strong` (labels, card copy, links) | `#002147` | `#ffffff` |
| `--text` (body copy) | `#61615f` | `#f1f7fd` |
| `--link-underline` | `#1d42a6` | `#26d2ff` |
| `--tag-bg` / `--tag-text` | `#fff` / `#1e3e8a` | `#26d2ff` / `#002147` |
| `--btn-bg` / `--btn-text` / `--btn-border` | `#1d42a6` / `#fff` / `#1d42a6` | `#26d2ff` / `#002147` / `#26d2ff` |
| `--btn-hover-bg` / `-text` / `-border` | `#1e3e8a` / `#fff` / `#1e3e8a` | `#0083ff` / `#002147` / `#0083ff` |
| `--btn-pressed-border` | `#61aaf9` | `#0059e6` |
| `--btn-focus-bg` / `-border` | `#1d42a6` | `#00adff` |
| `--btn-disabled-bg` / `-text` / `-border` | `#dbebfe` / `#93c9fd` / `#93c9fd` | `#cef4ff` / `#26d2ff` / `#26d2ff` |
| `--caption-bg` / `--caption-text` | `#e0edf9` / `#2e477a` | `#002147` / `#fff` |

Surfaces (base.css): `.s-page` (#f2f0f0), `.s-surface` (bg `var(--surface)` → sky band in light, navy in
dark), `.s-white`, `.s-navy`. Body background is `#f2f0f0`; body text `var(--text)`.

### 2.4 Typography

| | Value |
|---|---|
| Body font | **DM Sans** (Google Fonts, 400/500/700 + italics) — same family as the reference. `--font-body` |
| Heading font | Reference uses **Tiempos Headline Light** (commercial). Substitute: **Source Serif 4** (Google Fonts, variable opsz 8–60, wght 300–500) at `--fw-heading: 350`. `--font-heading` |
| Body | `--fs-base`, line-height **1.6**, weight 400, antialiased |
| Headings | serif, weight 350, line-height **1.2**, margin-bottom `--sp-sm`; colour inherits — add `.u-heading` / component class for heading blue |
| Medium UI text | buttons, labels, tags, nav links: weight **500** |
| Blockquote | serif italic weight 300, `--fs-xl`, lh 1.2, heading colour, 6px left rule in `--surface`, padding-left `--sp-sm` |

Fluid type scale (px at 320 → 1920; computed at 390 / 1440):

| Token | Use | 320→1920 | @390 | @1440 |
|---|---|---|---|---|
| `--fs-xs` | badges, tags, meta | 12.64→14.08 | 12.7 | 13.65 |
| `--fs-sm` | buttons, nav, card text, footer, labels | 14.22→17.6 | 14.4 | 16.6 |
| `--fs-base` | body, h6 | 16→22 | 16.3 | 20.2 |
| `--fs-lg` | h5: card/tile titles, lead | 18→27.5 | 18.4 | 24.65 |
| `--fs-xl` | h4: footer/menu headings, search-band title | 20.25→34.38 | 20.9 | 30.1 |
| `--fs-2xl` | h3 | 22.78→42.97 | 23.7 | 36.9 |
| `--fs-3xl` | h2: section titles, hero title | 25.63→53.71 | 26.9 | 45.3 |
| `--fs-4xl` | h1: page titles | 28.83→67.14 | 30.5 | 55.7 |
| `--fs-5xl` | stat values | 32.44→83.92 | 34.7 | 68.5 |
| `--fs-6xl` | 404 code | 36.49→104.9 | 39.5 | 84.4 |

Classes: `h1`–`h6` and `.h1`–`.h6` (visual size without changing level), `.u-fs-xs|sm|base|lg`,
`.u-medium`, `.u-font-heading`, `.u-heading`, `.u-strong`, `.u-balance`, `.u-measure` (46rem).

### 2.5 Spacing (fluid)

| Token | min→max px | @1440 | Typical use |
|---|---|---|---|
| `--sp-3xs` | 4→5.5 | 5 | badge padding-y, icon gaps |
| `--sp-2xs` | 8→11 | 10 | button gaps, tag padding-x, header pill padding-y |
| `--sp-xs` | 12→16.5 | 15 | footer link gap, section-head gap |
| `--sp-sm` | 16→22 | 20 | button padding, grid gap, heading margin |
| `--sp-md` | 24→33 | 30 | menu list padding, carousel controls gap |
| `--sp-lg` | 32→44 | 40 | section-head bottom, accordion block padding |
| `--sp-xl` | 48→66 | 61 | hero body padding, feature body padding |
| `--sp-2xl` | 64→88 | 81 | |
| `--sp-3xl` | 80→110 | 101 | footer padding |
| `--sp-4xl` | 96→132 | 121 | hero top padding (= header height) |
| `--sp-sm-md` | 16→33 | 28 | tile padding-y, carousel title left |
| `--sp-sm-lg` | 16→44 | 36 | card-grid gap, search-band padding-x |
| `--sp-sm-xl` | 16→66 | **51** | **container gutter** (`--gutter`) |
| `--sp-lg-xl` | 32→66 | **56** | **section padding-block** (`--section-pad`) |
| `--sp-md-xl` | 24→66 | 53 | search-band padding-y |

Utilities: `.u-mt-0|xs|sm|md|lg|xl`, `.u-mb-0|xs|sm|md|lg|xl`, `.u-pt-0`, `.u-pb-0`.

### 2.6 Radii, shadows, z-index, sizes

| Token | Value | Use |
|---|---|---|
| `--radius-tag` | 5px | badges, tags, header pills |
| `--radius-md` | .375rem (6px) | buttons, inputs, tiles, dropdowns |
| `--radius-lg` | .5rem (8px) | page-hero image, search band |
| `--radius-fl` | clamp(.5rem, .4625rem + .1875vw, .6875rem) (≈9.4px @1440) | cards, feature boxes, carousel, accordion block, tables |
| `--radius-full` | 9999px | round buttons, dots |
| `--shadow-md` | 0 4px 6px -1px rgb(0 0 0/.1), 0 2px 4px -2px rgb(0 0 0/.1) | dropdown panels |
| `--shadow-lg` | 0 10px 15px -3px … | event card hover |
| `--focus-ring` | `0 0 0 4px #000` + `outline: 2px solid #fff` | all `:focus-visible` |
| `--drop-shadow-text` | drop-shadow(0 4px 3px rgb(0 0 0/.07)) drop-shadow(0 2px 2px rgb(0 0 0/.06)) | hero title |
| z-index | `--z-header` 210, `--z-skip` 220, `--z-dropdown` 50, watermark −10 | |
| Logo | header `clamp(63px, 58px+1.5625vw, 88px)` (80px @1440); footer `clamp(96px, 88.8px+2.25vw, 132px)` | |
| Icons | `.c-icon--2xs|xs|sm|md|lg|xl` = 8/12/16/24/32/48px +fluid (sm = 20px @1440) | |

### 2.7 Breakpoints & layout

| Name | min-width | Notable changes |
|---|---|---|
| (base) | 0 | single column, header shows Search + Menu only |
| sm | 480px | — |
| md | 768px | breadcrumb shown; search band side-by-side; section-head row; card-grid--2; footer 2-col |
| lg | 1024px | header utility nav shown; tiles 3-col; feature split 2-col; page-hero title 8/intro 4; carousel 2 per view; text-split 4/8; card rules hidden |
| xl | 1280px | card grid 4-col; mega-menu promo docks right (5/12) |
| 2xl | 1440px | (reference design width) |
| 3xl | 1920px | fluid scale stops; carousel 3 per view; container max |

* `.l-container` — `max-width: 1920px; margin-inline: auto; padding-inline: var(--gutter)` (51px @1440 → 1338px content).
* `.l-grid` — 12 columns, `gap: var(--sp-sm)`; children span full width by default. Spans: `.col-{3,4,6,8,12}`,
  `.md-col-{3,4,6,8,12}`, `.lg-col-{3..9,12}`, `.xl-col-{3..8}`, `.lg-col-start-{2,5,9}`. Modifiers
  `.l-grid--gap-lg` (column gap `--sp-sm-lg`), `.l-grid--row-gap-md|xl`.
* `.l-section` — `padding-block: var(--sp-lg-xl)` (the reference "separator"); `.l-section--tight`, `--flush-top`.
* `.l-sidebar` — content page layout: 3fr / 8fr columns at ≥1024px (`.l-sidebar--right` swaps).
* `.l-stack` (+`--md|--lg`) — vertical rhythm between children.
* Visibility: `.u-hide-sm-down` (<768), `.u-hide-md-up` (≥768), `.u-hide-md-down` (<1024), `.u-hide-lg-up` (≥1024), `.u-sr-only`.
* Section rhythm (from reference): bands alternate between page grey (`#f2f0f0`, no class) and sky
  (`<div class="s-surface"><section class="l-section">…`). Consecutive sky bands are allowed (double padding).
  Dark rounded boxes (feature / CTA) sit inside grey sections.

---

## 3. Page chrome

### 3.1 Header (`components/shared/header.html`, include on every page)
Structure: skip link → inline icon sprite → `<header class="c-header" data-theme="dark">` containing
`.c-header__dim` (darkening layer), `.c-header__bar > .l-container.c-header__inner` with the logo
(`.c-header__logo`), the utility nav (`.c-header__utility > ul.c-header__pill`, visible ≥1024px) and the
actions pill (`.c-header__pill.c-header__actions`) with two `.c-header__toggle` buttons (Search, Menu) that
swap their icon to ✕ when `aria-expanded="true"`. Then two drop-down panels `.c-panel#site-search` and
`.c-panel#site-menu`.

* Bar: padding `--sp-sm` block, bottom border 1px `rgb(255 255 255/.1)`; height 121px @1440.
* Pills: `--fs-sm`, padding `--sp-2xs --sp-sm`, gap `--sp-sm`, 1px white/10 border, radius 5px, bg `--surface`.
* Links/toggles use `.u-ul` (cyan 2px underline draws in on hover, 300ms).
* Overlay variant: automatic on pages with `.c-hero` (transparent, absolute). Manual: `.c-header--overlay`.
* Opt-in pinned header: add `data-sticky` to `.c-header` → fixed after scrolling 2× its height, hides on
  scroll-down, reappears on scroll-up (slide 300ms). Off by default (the reference header is static).
* Mega menu (`#site-menu`): full-width panel, height `calc(100dvh - var(--header-bottom))`, navy +50% black
  shade, crest watermark. Left 7/12: drill-down levels. Level 1 = `.c-megamenu__top` items (serif `--fs-xl`,
  cyan chevron, top rule). Buttons with `data-mm-open="<level-id>"` slide in `.c-megamenu__level#<id>`
  (back button `[data-mm-back]` "Go back", serif parent link `.c-megamenu__parent`, `.c-megamenu__links`
  list of `.c-megamenu__link` at `--fs-sm`). Right 5/12 (≥1280, below it stacks): `.c-megamenu__promo`
  (image, gradient, `.h4`, text, full-width primary split button). `.c-megamenu__utility` repeats the utility
  links below 1024px. To change menu content edit `header.html` only.
* Search panel (`#site-search`): centred `.c-search-panel__body` (max 885px) — `.h1` title, paragraph,
  `.c-search-panel__form` (input + primary button), `.c-search-panel__quick` secondary buttons. Input has
  `data-autofocus`.

### 3.2 Footer (`components/shared/footer.html`)
`<footer class="c-footer" data-theme="light">` white, text navy `--fs-sm`.
`.c-footer__main` (padding `--sp-3xl`, top rule `#f2f0f0`) → grid: logo (lg 3 cols, `logo.svg`
@ `--logo-footer`) + three `<nav>` columns (md 6 / lg 3) each `h2.h4.c-footer__heading` (mb `--sp-md`) +
`ul.c-footer__links` (gap `--sp-xs`, links weight 500 with `.u-ul`).
`.c-footer__social` (padding `--sp-lg`, top rule): "Connect with us" `.h4` (lg 3) + `ul.c-footer__social-list`
(5-col grid mobile, flex ≥768) of `.c-btn.c-btn--social` round 60px royal buttons.
`.c-footer__bar` navy, white, `--fs-base`, padding `--sp-sm`: © line + `ul.c-footer__legal`.

### 3.3 Shared partials

| Partial | Use |
|---|---|
| `shared/head.html` | inside `<head>` before `<title>` |
| `shared/header.html` | first thing in `<body>` (includes skip link + icon sprite) |
| `shared/scripts.html` | last thing in `<body>` |
| `shared/footer.html` | after `</main>` |
| `shared/feedback.html` | "Was this page helpful?" band — interior pages, after `</main>`, before footer |
| `shared/course-search.html` | course search band; theme from ancestor (`data-theme="dark"` on home hero; light on interior pages). Fixed ids → once per page |
| `shared/watermark.html` | fixed crest behind content; once per page, right after the hero |

---

## 4. Theming & composition recipes

```html
<!-- grey band (default page background) -->
<section class="l-section"><div class="l-container">…</div></section>

<!-- sky-blue band -->
<div class="s-surface"><section class="l-section"><div class="l-container">…</div></section></div>

<!-- dark rounded box inside a grey band -->
<section class="l-section"><div class="l-container"><div class="c-feature" data-theme="dark">…</div></div></section>

<!-- full-width dark band -->
<div class="s-surface" data-theme="dark"><section class="l-section"><div class="l-container">…</div></section></div>
```

---

## 5. Component catalogue

Notation: **Classes** lists block / elements / modifiers. Snippets are copied from `components/ui/` (or the
home partials) and use `{{root}}`. Icons: `<svg class="c-icon" aria-hidden="true"><use href="#i-NAME"></use></svg>`.

Available icons (`components/shared/icons.html`): `chevron-right|left|down|up`, `chevron-circle-right`,
`chevron-circle-down`, `arrow-right`, `arrow-up`, `search`, `menu`, `close`, `plus`, `minus`, `check`,
`external`, `calendar`, `clock`, `map-pin`, `user`, `mail`, `phone`, `download`, `document`, `filter`,
`play`, `pause`, `quote`, `info`, `alert`, `globe`, `youtube`, `x`, `facebook`, `linkedin`, `instagram`,
`tiktok`, `rss`, `podcast`.

### 5.1 Animated underline (`.u-ul`, `.u-ul--on`)
2px line in `--link-underline`, drawn via `background-size` 0→100% (300ms, ease `cubic-bezier(.4,0,.2,1)`).
`.u-ul` draws on hover of itself **or any hovered parent** (so put it on the `<span>` inside a link/card).
`.u-ul--on` (add both classes) shows the line and retracts it on hover — used for inline prose links
(automatic inside `.c-prose` for `<a>` without a class).

### 5.2 Buttons (`.c-btn`)
Classes: `.c-btn` + `--primary` (default look) | `--secondary` (transparent, 2px inset ring, text in
button colour) | `--round` (circle, carousel arrows) | `--social` (60px circle) | `--block` (100% width) |
`--split` (space-between, use with block) | `--block-md-down`; `.c-btn-group` wrapper; `.c-text-link`.
Spec: padding `--sp-sm` (61px tall @1440), radius 6px, `--fs-sm`/500/lh 1.2, gap `--sp-2xs`, icon `--icon-sm`
after the label, `box-shadow: inset 0 0 0 2px <border>`, `transition: all 200ms cubic-bezier(.4,0,.2,1)`.
Hover → hover bg/text/ring; focus-visible → focus bg + 4px black ring + 2px white outline; disabled →
disabled tokens, `pointer-events:none`.
```html
<div class="c-btn-group">
  <a class="c-btn c-btn--primary" href="#">Primary button <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
  <a class="c-btn c-btn--secondary" href="#">Secondary button <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
  <button class="c-btn c-btn--primary" type="button" disabled>Disabled</button>
  <button class="c-btn c-btn--primary c-btn--round" type="button" aria-label="Next"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></button>
  <a class="c-btn c-btn--social" href="#" aria-label="YouTube"><svg class="c-icon" aria-hidden="true"><use href="#i-youtube"></use></svg></a>
</div>
<div class="u-mt-sm" style="max-width:24rem">
  <a class="c-btn c-btn--primary c-btn--block c-btn--split" href="#">Full-width split button <svg class="c-icon c-icon--xs" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
</div>
<p class="u-mt-sm"><a class="c-text-link" href="#"><span class="u-ul">Text link with icon</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></p>
```

### 5.3 Badges, tags, chips, meta
`.c-badge` (yellow `#f2d25e`/teal `#15616d`, `--fs-xs` 500, padding `--sp-3xs --sp-2xs`, radius 5px; a `<dl>`
whose `<div>` items are separated by "|"; `<dt>` visually hidden; `--accent` modifier = button colours).
`.c-tags > li > .c-tag` (white bg, royal text, same metrics; `a.c-tag` hovers to button colours; on white
panels tags switch to `--surface` automatically). `.c-chip` (removable filter, pill). `.c-meta` (icon list,
`--meta--inline` for one row).
```html
<dl class="c-badge">
  <div><dt>Published</dt><dd><time datetime="2026-11-04">04 November 2026</time></dd></div>
  <div><dt>Reading time</dt><dd>6 minutes</dd></div>
</dl>
<ul class="c-tags u-mt-sm">
  <li><span class="c-tag">Static tag</span></li>
  <li><a class="c-tag" href="#">Linked tag</a></li>
</ul>
<div class="c-filters__active u-mt-sm">
  <span class="c-chip">Humanities <button type="button" aria-label="Remove filter: Humanities"><svg class="c-icon" aria-hidden="true"><use href="#i-close"></use></svg></button></span>
</div>
<ul class="c-meta u-mt-sm">
  <li><svg class="c-icon" aria-hidden="true"><use href="#i-calendar"></use></svg>Thursday 12 November 2026, 18:00–19:30</li>
  <li><svg class="c-icon" aria-hidden="true"><use href="#i-map-pin"></use></svg>Main Lecture Theatre, Example Building</li>
  <li><svg class="c-icon" aria-hidden="true"><use href="#i-user"></use></svg>Open to all · Free, booking required</li>
</ul>
```

### 5.4 Icons (`.c-icon`)
`fill: currentColor`; size modifiers `--2xs|xs|sm|md|lg|xl`. Stroke icons inherit `color`.

### 5.5 Section head (`.c-section-head`)
Elements: `__title` (h2, heading colour, mb 0), optional `__intro`, optional secondary button. Column on
mobile (gap `--sp-xs`), row with space-between ≥768px; `padding-bottom: var(--sp-lg)`.
`--stretch` makes the button full width below 768px (reference "Latest news").
```html
<div class="c-section-head">
  <h2 class="c-section-head__title" id="sec-news">Latest news</h2>
  <a class="c-btn c-btn--secondary" href="{{root}}news/index.html">View all news <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
</div>
```

### 5.6 Breadcrumb (`.c-breadcrumb`)
Dark bar under the header (interior pages only), hidden <768px. `--fs-sm`; links 500 with `.u-ul`;
separators `chevron-right` at `--icon-2xs`; current item has `aria-current="page"`.
```html
<nav class="c-breadcrumb" data-theme="dark" aria-label="Breadcrumb">
  <div class="l-container">
    <ol class="c-breadcrumb__list">
      <li class="c-breadcrumb__item"><a class="c-breadcrumb__link u-ul" href="{{root}}index.html">Home</a><svg class="c-icon c-breadcrumb__sep" aria-hidden="true"><use href="#i-chevron-right"></use></svg></li>
      <li class="c-breadcrumb__item"><a class="c-breadcrumb__link u-ul" href="#">Section</a><svg class="c-icon c-breadcrumb__sep" aria-hidden="true"><use href="#i-chevron-right"></use></svg></li>
      <li class="c-breadcrumb__item" aria-current="page">Current page</li>
    </ol>
  </div>
</nav>
```

### 5.7 Feature hero (home / news landing) (`.c-hero`)
Full-bleed image under the overlay header. Elements: `__fade` (gradient transparent→surface/20% at 20%→
surface, plus a 12px backdrop blur masked 15%→45%), `__stage` (padding-top `--sp-4xl` = header height,
navy bg), `__media` (cover image), `__body` (padding `--sp-xl`), `__grid` (`.l-grid`, min-height 40dvh /
60dvh ≥1024), `__content` (bottom-aligned, 6 cols ≥768), `__title` (`--fs-3xl` + drop shadow), `__text`,
`__after` (content that sits on the dark fade: course search + tiles). Put a visually-hidden `<h1>` inside.
Source: `components/home/01-hero.html`.
```html
<div class="c-hero" data-theme="dark">
  <div class="c-hero__fade" aria-hidden="true"></div>
  <div class="c-hero__stage">
    <div class="c-hero__media"><img src="{{root}}assets/images/ph-16x9-1.svg" alt="Placeholder: …"></div>
    <div class="c-hero__body"><div class="l-container"><div class="l-grid c-hero__grid">
      <div class="c-hero__content">
        <h1 class="u-sr-only">University Name</h1>
        <dl class="c-badge u-mb-xs"><div><dt>Published</dt><dd><time datetime="2026-11-04">04 November 2026</time></dd></div><div><dt>Reading time</dt><dd>6 minutes</dd></div></dl>
        <h2 class="c-hero__title">Headline</h2>
        <p class="c-hero__text">Standfirst…</p>
        <a class="c-btn c-btn--primary" href="#">Read the full story <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
      </div>
    </div></div></div>
  </div>
  <div class="c-hero__after"><!-- optional: course search + .c-tiles --></div>
</div>
```

### 5.8 Page hero (interior) (`.c-page-hero`)
Navy head (`__head`, padding `--sp-xl`) with `__title-col` (8 cols ≥1024, `h1.c-page-hero__title`,
balanced) and `__intro-col` (4 cols, `p.c-page-hero__intro` `--fs-sm`/1.6/#f2f0f0), then `__media` whose
background is navy for the top 50% so `__figure` (radius 8px; aspect 288/192 → 696/464 @768 → 1200/600
@1024 → 1788/660 @1280; use `ph-wide-*.svg`) straddles into the grey page.
Modifiers: `--stacked` (intro full-width below the title at `--fs-base` white, optional `__meta` row for
badges/tags — use for events, staff, articles), `--no-image` (omit `__media`).
```html
<div class="c-page-hero" data-theme="dark">
  <div class="c-page-hero__head">
    <div class="l-container">
      <div class="l-grid">
        <div class="c-page-hero__title-col"><h1 class="c-page-hero__title">About the University</h1></div>
        <div class="c-page-hero__intro-col"><p class="c-page-hero__intro">A world-leading centre of learning, teaching and research. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div>
      </div>
    </div>
  </div>
  <div class="c-page-hero__media">
    <div class="l-container">
      <figure class="c-page-hero__figure"><img src="{{root}}assets/images/ph-wide-4.svg" alt="Placeholder: students talking on a lawn"></figure>
    </div>
  </div>
</div>
```
Stacked variant:
```html
<div class="c-page-hero c-page-hero--stacked" data-theme="dark">
  <div class="c-page-hero__head">
    <div class="l-container">
      <div class="l-grid">
        <div class="c-page-hero__title-col"><h1 class="c-page-hero__title">Events</h1></div>
        <div class="c-page-hero__intro-col">
          <p class="c-page-hero__intro">The University hosts a wide range of events for the public. Lorem ipsum dolor sit amet.</p>
          <div class="c-page-hero__meta"><dl class="c-badge"><div><dt>Published</dt><dd>04 November 2026</dd></div><div><dt>Reading time</dt><dd>5 minutes</dd></div></dl></div>
        </div>
      </div>
    </div>
  </div>
  <div class="c-page-hero__media">
    <div class="l-container">
      <figure class="c-page-hero__figure"><img src="{{root}}assets/images/ph-wide-1.svg" alt="Placeholder: lecture in a library"></figure>
    </div>
  </div>
</div>
```

### 5.9 Teaser cards (`.c-card`) and grids (`.c-card-grid`)
Card: `article.c-card > .c-card__inner > (.c-card__media > img.c-card__img [+ .c-card__badge]) +
.c-card__body > h3.c-card__title > a.c-card__link > span.u-ul` + `p.c-card__text` | `ul.c-tags` |
`p.c-card__role`. Image 3:2, radius `--radius-fl`, mb `--sp-sm`; body gap `--sp-sm`; title `--fs-lg` serif
heading-blue; text `--fs-sm`/1.6 navy. The whole card is clickable (stretched link); hover draws the title
underline; focus ring wraps the title. Container query: when the card is ≥42rem wide **and** viewport
<1280px it becomes side-by-side (image 50%). Variants: `.c-card--person` (1:1 image + `__role`),
`.c-card__img--square`.
Grids: `.c-card-grid` (1 col → 4 cols ≥1280, gap `--sp-sm-lg`), `--4`, `--3` (3 cols ≥1024), `--2`
(2 cols ≥768), `--tight` (gap `--sp-sm`, reference "Latest news"). Optional `<hr class="c-card-grid__rule">`
between cards (accent rule, hidden ≥1024).
```html
<div class="c-card-grid c-card-grid--3">
  <!-- Basic teaser card -->
  <article class="c-card"><div class="c-card__inner">
    <div class="c-card__media"><img class="c-card__img" src="{{root}}assets/images/ph-3x2-2.svg" alt="Placeholder image"></div>
    <div class="c-card__body">
      <h3 class="c-card__title"><a class="c-card__link" href="#"><span class="u-ul">Teaser card title</span></a></h3>
      <p class="c-card__text">Short summary text. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
    </div>
  </div></article>
  <!-- News card: date/meta badge over the image + tags -->
  <article class="c-card"><div class="c-card__inner">
    <div class="c-card__media">
      <img class="c-card__img" src="{{root}}assets/images/ph-3x2-1.svg" alt="Placeholder image">
      <div class="c-card__badge"><dl class="c-badge"><div><dt>Published</dt><dd><time datetime="2026-11-04">04 November 2026</time></dd></div><div><dt>Reading time</dt><dd>4 minutes</dd></div></dl></div>
    </div>
    <div class="c-card__body">
      <h3 class="c-card__title"><a class="c-card__link" href="#"><span class="u-ul">News card title runs over two or three lines</span></a></h3>
      <ul class="c-tags"><li><span class="c-tag">Research</span></li><li><span class="c-tag">Health</span></li></ul>
    </div>
  </div></article>
  <!-- Person / expert card -->
  <article class="c-card c-card--person"><div class="c-card__inner">
    <div class="c-card__media"><img class="c-card__img" src="{{root}}assets/images/ph-1x1-6.svg" alt="Placeholder portrait"></div>
    <div class="c-card__body">
      <h3 class="c-card__title"><a class="c-card__link" href="{{root}}people/profile/index.html"><span class="u-ul">Professor A. Example</span></a></h3>
      <p class="c-card__role">Professor of Data Ethics, Example Institute</p>
    </div>
  </div></article>
</div>
```

### 5.10 Image tiles (`.c-tiles`, `.c-tile`)
3-up (≥1024) image links with the title over a bottom gradient (transparent 30% → black 70%). Image 16:9 →
4:5 ≥1024, radius 6px, **image zooms to 1.05 on hover (300ms)**, title `--fs-lg` white with cyan underline.
```html
<div class="c-tiles">
  <article class="c-tile"><a class="c-tile__link" href="#">
    <div class="c-tile__media"><img src="{{root}}assets/images/ph-4x5-1.svg" alt="Placeholder image"></div>
    <div class="c-tile__shade" aria-hidden="true"></div>
    <div class="c-tile__body"><h3 class="c-tile__title"><span class="u-ul">Image tile title</span></h3></div>
  </a></article>
  <article class="c-tile"><a class="c-tile__link" href="#">
    <div class="c-tile__media"><img src="{{root}}assets/images/ph-4x5-6.svg" alt="Placeholder image"></div>
    <div class="c-tile__shade" aria-hidden="true"></div>
    <div class="c-tile__body"><h3 class="c-tile__title"><span class="u-ul">Second tile</span></h3></div>
  </a></article>
  <article class="c-tile"><a class="c-tile__link" href="#">
    <div class="c-tile__media"><img src="{{root}}assets/images/ph-4x5-4.svg" alt="Placeholder image"></div>
    <div class="c-tile__shade" aria-hidden="true"></div>
    <div class="c-tile__body"><h3 class="c-tile__title"><span class="u-ul">Third tile</span></h3></div>
  </a></article>
</div>
```

### 5.11 Course search band (`.c-search-band`)
Rounded (8px) surface panel, padding `--sp-md-xl --sp-sm-lg`; ≥768: title (`.h4`) and form side by side
(gap `--sp-xl`). Form: `fieldset.c-radios` of `.c-radio` + row (`.c-search-band__row`: `input.c-input` +
primary button). Use the partial `shared/course-search.html`; dark on the home hero, light elsewhere.

### 5.12 Feature split (`.c-feature`) and CTA band (`.c-cta-band`)
Feature: rounded (`--radius-fl`) box, `data-theme="dark"` (or light), 2 cols ≥1024: `__media` (16:9 cover,
fills height) + `__body` (padding `--sp-lg --sp-sm`, `--sp-xl` ≥768; `__title` h2 heading colour; `.c-prose`;
`.c-feature__cta` primary button full width <1024). `--reverse` puts the image right.
```html
<div class="c-feature" data-theme="dark">
  <div class="c-feature__media"><img src="{{root}}assets/images/ph-16x9-2.svg" alt="Placeholder image"></div>
  <div class="c-feature__body">
    <h2 class="c-feature__title">Feature split heading</h2>
    <div class="c-prose"><p>Supporting copy for the feature. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div>
    <a class="c-btn c-btn--primary c-feature__cta" href="#">Call to action <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
  </div>
</div>
<!-- Add .c-feature--reverse to put the image on the right at >=1024px. Use data-theme="light" for a sky-blue box. -->
```
CTA band: same box without image — h2 left, text + button right (2 cols ≥1024).
```html
<div class="c-cta-band" data-theme="dark">
  <h2 class="c-cta-band__title">Emergency contacts</h2>
  <div class="c-cta-band__body">
    <p>Who to contact when you need help. Lorem ipsum dolor sit amet.</p>
    <a class="c-btn c-btn--primary" href="#">Who can I call? <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a>
  </div>
</div>
```

### 5.13 Carousel (`.c-carousel`)
Teaser slider (reference "Discover more"). Bleeds off the right edge: `padding-left: var(--gutter)`,
viewport `padding-right: 15%` so the next card peeks. Slides per view from CSS `--per`: 1 (<1024), 2
(≥1024), 3 (≥1920); gap `--sp-sm`. Card media aspect 263/300 → 458/300 @768 → 590/400 @1280 → 732/438
@1920 with bottom gradient + blurred strip; title `.h5` white, optional `.c-carousel__date` kicker.
**Inactive slides are clipped** `clip-path: inset(6% 0 round r)` and the active page's slides open to
`inset(0)`, while the title padding compensates — both 400ms `ease`. Track moves 600ms
`cubic-bezier(.25,1,.5,1)`. Controls: dots (`.c-carousel__dots`, generated, 8px, accent ring / filled when
selected) + round primary prev/next buttons (prev starts disabled). Swipe/drag, ←/→ keys, live-region
announcements, inactive slides `aria-hidden` + untabbable. Optional `data-carousel-autoplay="6000"`.
Source: `components/home/07-carousel.html`.
```html
<div class="c-carousel" data-carousel aria-roledescription="carousel" aria-labelledby="sec-discover">
  <div class="c-carousel__viewport">
    <ul class="c-carousel__track">
      <li class="c-carousel__slide">
        <a class="c-carousel__card" href="#">
          <div class="c-carousel__media">
            <img src="{{root}}assets/images/ph-3x2-1.svg" alt="">
            <div class="c-carousel__shade" aria-hidden="true"></div>
            <div class="c-carousel__title"><span class="c-carousel__date">Podcast</span><h3 class="h5">Slide title</h3></div>
          </div>
        </a>
      </li>
      <!-- …more slides -->
    </ul>
  </div>
  <div class="c-carousel__controls">
    <div class="c-carousel__dots"></div>
    <div class="c-carousel__arrows">
      <button class="c-btn c-btn--primary c-btn--round" type="button" data-carousel-prev aria-label="Previous slides"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-left"></use></svg></button>
      <button class="c-btn c-btn--primary c-btn--round" type="button" data-carousel-next aria-label="Next slides"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></button>
    </div>
  </div>
</div>
```
Place the carousel directly inside `<section class="l-section">` (not inside `.l-container`); the section
head goes in its own `.l-container` above it.

### 5.14 Prose / rich text (`.c-prose`) and text split (`.c-text-split`)
`.c-prose` styles raw HTML: headings (heading colour, mt `--sp-xl`), p/ul/ol mb `--sp-md`, links (navy text,
2px royal underline that retracts on hover), lists (inside markers in accent colour, weight 500, li mb
`--sp-xs`), `.lead` (`--fs-lg`), `img.align-left|right` (40% float ≥768), `figure/figcaption`, `blockquote`,
`.breakout` (surface panel), `hr`, `.c-table-wrap`, `.c-quote`, `.c-video`, `.c-notice` (all get mb `--sp-lg`).
`.c-prose--small` = `--fs-sm`. `.c-text-split` = h2 (4 fr) + prose (8 fr) ≥1024 (reference events/staff).
```html
<div class="c-text-split">
  <h2 class="c-text-split__title">Two-column text section</h2>
  <div class="c-prose">
    <p class="lead">Lead paragraph in a larger size. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
    <p>Body copy with an <a href="#">inline link</a> whose underline retracts on hover. Integer posuere erat a ante venenatis dapibus.</p>
    <ul>
      <li>Unordered list item with an accent marker</li>
      <li>Second item with <a href="#">a link</a>
        <ul><li>Nested item</li></ul>
      </li>
    </ul>
    <ol><li>Ordered list item</li><li>Second ordered item</li></ol>
    <h3>Subheading inside prose</h3>
    <img class="align-right" src="{{root}}assets/images/ph-4x3-5.svg" alt="Placeholder image">
    <p>Text flows around a right-aligned image at 768px and wider. Vestibulum id ligula porta felis euismod semper. Cras mattis consectetur purus sit amet fermentum. Donec ullamcorper nulla non metus auctor fringilla.</p>
    <blockquote><p>A pull quote rendered in the light italic serif with a sky-blue rule.</p></blockquote>
    <p class="breakout">Breakout text: a highlighted paragraph on the surface colour.</p>
  </div>
</div>
```

### 5.15 Link grid ("Pages in this section") and link lists
`.c-link-grid` (title `mb --sp-lg`; 1/2/3 columns; links `--fs-sm` 500 navy + `chevron-circle-right` icon in
heading blue). `.c-link-list` (stacked links) and `--rules` (bordered rows with trailing icon; downloads /
related links).
```html
<nav class="c-link-grid" aria-labelledby="pages-in-section">
  <h2 class="c-link-grid__title" id="pages-in-section">Pages in this section</h2>
  <ul class="c-link-grid__list">
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">The University</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">How we are run</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">Our people</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">Access and outreach</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">Visit us</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
    <li><a class="c-link-grid__link" href="#"><span class="u-ul">Contact us</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-circle-right"></use></svg></a></li>
  </ul>
</nav>
```
```html
<ul class="c-link-list c-link-list--rules">
  <li><a href="#"><span class="u-ul">Annual report (PDF, 2.4MB)</span><svg class="c-icon" aria-hidden="true"><use href="#i-download"></use></svg></a></li>
  <li><a href="#"><span class="u-ul">Strategic plan</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a></li>
  <li><a href="#"><span class="u-ul">External partner site</span><svg class="c-icon" aria-hidden="true"><use href="#i-external"></use></svg></a></li>
</ul>
```

### 5.16 Accordion (`.c-accordion`, `.c-accordion-block`, `.c-toggle`)
Block (reference "Key links for staff"): white rounded panel with a 10px `--surface` stripe on the left
(≥1024), intro column (4fr: h2, "Expand all" `.c-toggle` switch, prose) and items column (8fr).
Accordion: top/bottom + between-item 1px rules (`#61615f`), item padding `--sp-sm`; heading = DM Sans
`--fs-base` 500 in button blue; trigger is a full-width button with `.u-ul` label and a
`chevron-circle-down` icon (`--icon-md`) that rotates 180° (300ms). Panel height animates 0↔auto (300ms);
content padding `--sp-lg`. `data-accordion-single` = only one open. Expand-all checkbox:
`data-accordion-expand-all="<accordion id>"`. `.c-accordion--plain` uses light rules (no block).
Do **not** put `hidden` on panels — set `aria-expanded` on the trigger; JS collapses closed panels on load.
```html
<div class="c-accordion-block">
  <div class="c-accordion-block__intro">
    <h2>Key links</h2>
    <label class="c-toggle"><span class="c-toggle__text">Expand all</span><span class="c-toggle__switch"><input class="c-toggle__checkbox" type="checkbox" data-accordion-expand-all="acc-demo"></span></label>
    <div class="c-prose"><p>Find the content you need. Lorem ipsum dolor sit amet.</p></div>
  </div>
  <div class="c-accordion-block__items">
    <div class="c-accordion" id="acc-demo" data-accordion>
      <div class="c-accordion__item">
        <h3 class="c-accordion__heading"><button class="c-accordion__trigger" type="button" id="acc-demo-t1" aria-expanded="false" aria-controls="acc-demo-p1"><span class="u-ul">Communications</span><svg class="c-icon c-accordion__icon" aria-hidden="true"><use href="#i-chevron-circle-down"></use></svg></button></h3>
        <div class="c-accordion__panel" id="acc-demo-p1" role="region" aria-labelledby="acc-demo-t1">
          <div class="c-accordion__content c-prose c-prose--small"><ul><li><a href="#">Media guidance</a></li><li><a href="#">Social media</a></li><li><a href="#">Brand guidelines</a></li></ul></div>
        </div>
      </div>
      <div class="c-accordion__item">
        <h3 class="c-accordion__heading"><button class="c-accordion__trigger" type="button" id="acc-demo-t2" aria-expanded="false" aria-controls="acc-demo-p2"><span class="u-ul">Finance</span><svg class="c-icon c-accordion__icon" aria-hidden="true"><use href="#i-chevron-circle-down"></use></svg></button></h3>
        <div class="c-accordion__panel" id="acc-demo-p2" role="region" aria-labelledby="acc-demo-t2">
          <div class="c-accordion__content c-prose c-prose--small"><p>Panel content. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div>
        </div>
      </div>
      <div class="c-accordion__item">
        <h3 class="c-accordion__heading"><button class="c-accordion__trigger" type="button" id="acc-demo-t3" aria-expanded="true" aria-controls="acc-demo-p3"><span class="u-ul">IT and digital (open by default)</span><svg class="c-icon c-accordion__icon" aria-hidden="true"><use href="#i-chevron-circle-down"></use></svg></button></h3>
        <div class="c-accordion__panel" id="acc-demo-p3" role="region" aria-labelledby="acc-demo-t3">
          <div class="c-accordion__content c-prose c-prose--small"><p>Set aria-expanded="true" on the trigger to start open.</p></div>
        </div>
      </div>
    </div>
  </div>
</div>
```

### 5.17 Tabs (`.c-tabs`)
WAI-ARIA tabs. Tablist with bottom border; tabs `--fs-sm` 500 navy, padding `--sp-xs --sp-sm`; selected tab
heading-blue with a 3px accent bar that scales in from the left (300ms); panels fade-up 300ms. Arrow keys,
Home/End move focus.
```html
<div class="c-tabs" data-tabs>
  <div class="c-tabs__list" role="tablist" aria-label="Course information">
    <button class="c-tabs__tab" role="tab" type="button" id="tab-overview" aria-selected="true" aria-controls="panel-overview">Overview</button>
    <button class="c-tabs__tab" role="tab" type="button" id="tab-entry" aria-selected="false" aria-controls="panel-entry" tabindex="-1">Entry requirements</button>
    <button class="c-tabs__tab" role="tab" type="button" id="tab-fees" aria-selected="false" aria-controls="panel-fees" tabindex="-1">Fees and funding</button>
  </div>
  <div class="c-tabs__panel c-prose" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" tabindex="0"><p>Overview content. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p></div>
  <div class="c-tabs__panel c-prose" role="tabpanel" id="panel-entry" aria-labelledby="tab-entry" tabindex="0"><p>Entry requirements content.</p></div>
  <div class="c-tabs__panel c-prose" role="tabpanel" id="panel-fees" aria-labelledby="tab-fees" tabindex="0"><p>Fees and funding content.</p></div>
</div>
```

### 5.18 Table (`.c-table-wrap > table.c-table`)
Rounded (`--radius-fl`) 1px `--border` frame, header cells on `--surface`, zebra rows white / #f2f0f0, cell
padding `--sp-sm`, `--fs-sm`; wrapper scrolls horizontally with a styled scrollbar.
```html
<div class="c-table-wrap">
  <table class="c-table">
    <caption>Term dates 2026–27</caption>
    <thead><tr><th scope="col">Term</th><th scope="col">Starts</th><th scope="col">Ends</th></tr></thead>
    <tbody>
      <tr><th scope="row">Autumn</th><td>Sunday 11 October 2026</td><td>Saturday 5 December 2026</td></tr>
      <tr><th scope="row">Spring</th><td>Sunday 17 January 2027</td><td>Saturday 13 March 2027</td></tr>
      <tr><th scope="row">Summer</th><td>Sunday 25 April 2027</td><td>Saturday 19 June 2027</td></tr>
    </tbody>
  </table>
</div>
```

### 5.19 Quote and stats (`.c-quote`, `.c-stats`)
```html
<figure class="c-quote">
  <blockquote><p>Inline quote: the light italic serif with a 6px surface-colour rule.</p></blockquote>
  <figcaption class="c-quote__cite">Professor A. Example, Example Department</figcaption>
</figure>
<figure class="c-quote c-quote--feature u-mt-lg" data-theme="dark">
  <svg class="c-icon c-quote__mark" aria-hidden="true"><use href="#i-quote"></use></svg>
  <blockquote><p>Feature quote: large serif on a dark rounded panel. Lorem ipsum dolor sit amet.</p></blockquote>
  <figcaption class="c-quote__cite">Student name, Course 2026</figcaption>
</figure>
<div class="c-stats u-mt-lg">
  <div class="c-stat"><span class="c-stat__value">26,000</span><span class="c-stat__label">students, including 12,000 undergraduates</span></div>
  <div class="c-stat"><span class="c-stat__value">44</span><span class="c-stat__label">colleges and halls</span></div>
  <div class="c-stat"><span class="c-stat__value">100+</span><span class="c-stat__label">libraries across the city</span></div>
  <div class="c-stat"><span class="c-stat__value">#1</span><span class="c-stat__label">placeholder ranking statistic</span></div>
</div>
```

### 5.20 Notice, video, figure caption (`.c-notice`, `.c-video`, `.c-figure-caption`)
```html
<div class="c-notice" role="note"><svg class="c-icon" aria-hidden="true"><use href="#i-info"></use></svg><p>Information notice. Lorem ipsum dolor sit amet.</p></div>
<div class="c-notice c-notice--warning u-mt-sm" role="note"><svg class="c-icon" aria-hidden="true"><use href="#i-alert"></use></svg><p>Warning notice: applications close on 15 October.</p></div>
<div class="c-notice c-notice--error u-mt-sm" role="alert"><svg class="c-icon" aria-hidden="true"><use href="#i-alert"></use></svg><p>Error notice: something went wrong.</p></div>
<figure class="u-mt-lg">
  <div class="c-video" data-theme="dark">
    <img src="{{root}}assets/images/ph-16x9-6.svg" alt="">
    <button class="c-btn c-btn--primary c-btn--round c-video__play" type="button" aria-label="Play video: campus tour"><svg class="c-icon c-icon--md" aria-hidden="true"><use href="#i-play"></use></svg></button>
  </div>
  <figcaption class="c-figure-caption"><svg class="c-icon" aria-hidden="true"><use href="#i-info"></use></svg>Video caption or transcript link.</figcaption>
</figure>
```

### 5.21 Side navigation and "On this page" (`.c-sidenav`, `.c-toc`)
White rounded panel; title `--fs-lg` serif; list rows separated by `--border` rules; links `--fs-sm` 500 with
a 3px accent bar that scales in on hover (50%) / current page (100%, `aria-current="page"`); nested
`.c-sidenav__sub`. Below 1024px the list collapses behind `.c-sidenav__toggle` (generic `data-disclosure`).
Use inside `.l-sidebar` (`<aside>` first).
```html
<nav class="c-sidenav" aria-labelledby="sidenav-title">
  <button class="c-sidenav__toggle" type="button" data-disclosure aria-controls="sidenav-panel" aria-expanded="false">In this section <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-down"></use></svg></button>
  <div class="c-sidenav__panel" id="sidenav-panel">
    <h2 class="c-sidenav__title" id="sidenav-title"><a class="u-ul" href="#">About the University</a></h2>
    <ul class="c-sidenav__list">
      <li><a class="c-sidenav__link" href="#">History</a></li>
      <li>
        <a class="c-sidenav__link" href="#" aria-current="page">Facts and figures</a>
        <ul class="c-sidenav__sub">
          <li><a class="c-sidenav__link" href="#">Student numbers</a></li>
          <li><a class="c-sidenav__link" href="#">Rankings</a></li>
        </ul>
      </li>
      <li><a class="c-sidenav__link" href="#">Governance</a></li>
      <li><a class="c-sidenav__link" href="#">Strategic plan</a></li>
    </ul>
  </div>
</nav>
<nav class="c-toc u-mt-lg" aria-labelledby="toc-title">
  <h2 class="c-toc__title" id="toc-title">On this page</h2>
  <ol>
    <li><a class="u-ul" href="#">Overview</a></li>
    <li><a class="u-ul" href="#">Key facts</a></li>
    <li><a class="u-ul" href="#">Further information</a></li>
  </ol>
</nav>
```

### 5.22 Pagination (`.c-pagination`)
Square-ish 40–46px white buttons with 1px `--border` ring, current = filled button colour, disabled
prev/next `aria-disabled="true"`. Below 768px only items marked `.is-near` show.
```html
<nav class="c-pagination" aria-label="Pagination">
  <ul class="c-pagination__list">
    <li><a class="c-pagination__link" href="#" aria-disabled="true"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-left"></use></svg><span>Previous</span></a></li>
    <li class="c-pagination__item--num is-near"><a class="c-pagination__link" href="#" aria-current="page" aria-label="Page 1">1</a></li>
    <li class="c-pagination__item--num is-near"><a class="c-pagination__link" href="#" aria-label="Page 2">2</a></li>
    <li class="c-pagination__item--num"><a class="c-pagination__link" href="#" aria-label="Page 3">3</a></li>
    <li><span class="c-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li class="c-pagination__item--num"><a class="c-pagination__link" href="#" aria-label="Page 12">12</a></li>
    <li><a class="c-pagination__link" href="#"><span>Next</span><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></a></li>
  </ul>
  <p class="c-pagination__summary">Showing 1–12 of 140 results</p>
</nav>
```

### 5.23 Filters (`.c-filters`, `.c-dropdown`, `.c-chip`)
Bar of keyword search + checkbox drop-downs (`data-dropdown`; trigger shows a count bubble, chevron rotates
180° in 200ms; panel fades/slides 4px in 200ms, white, `--shadow-md`, closes on outside click / Esc) +
`.c-select` sort; active-filter chips row with result count and "Clear all".
```html
<form class="c-filters" role="search" aria-label="Filter results">
  <div class="c-filters__bar">
    <div class="c-filters__search">
      <label class="u-sr-only" for="filter-q">Search by keyword</label>
      <input class="c-input" type="search" id="filter-q" name="q" placeholder="Search by keyword">
      <button class="c-btn c-btn--primary" type="submit">Search <svg class="c-icon" aria-hidden="true"><use href="#i-search"></use></svg></button>
    </div>
    <div class="c-dropdown" data-dropdown>
      <button class="c-dropdown__trigger" type="button" aria-controls="dd-topic">Topic <span class="c-dropdown__count"></span><svg class="c-icon c-dropdown__chevron" aria-hidden="true"><use href="#i-chevron-down"></use></svg></button>
      <div class="c-dropdown__panel" id="dd-topic">
        <fieldset><legend class="u-sr-only">Topic</legend>
          <label class="c-dropdown__option"><input type="checkbox" name="topic" value="health" checked> Health and medicine</label>
          <label class="c-dropdown__option"><input type="checkbox" name="topic" value="climate"> Climate and environment</label>
          <label class="c-dropdown__option"><input type="checkbox" name="topic" value="humanities"> Humanities</label>
          <label class="c-dropdown__option"><input type="checkbox" name="topic" value="tech"> Technology</label>
        </fieldset>
      </div>
    </div>
    <div class="c-dropdown" data-dropdown>
      <button class="c-dropdown__trigger" type="button" aria-controls="dd-type">Type <span class="c-dropdown__count"></span><svg class="c-icon c-dropdown__chevron" aria-hidden="true"><use href="#i-chevron-down"></use></svg></button>
      <div class="c-dropdown__panel" id="dd-type">
        <fieldset><legend class="u-sr-only">Type</legend>
          <label class="c-dropdown__option"><input type="checkbox" name="type" value="news"> News</label>
          <label class="c-dropdown__option"><input type="checkbox" name="type" value="comment"> Expert comment</label>
          <label class="c-dropdown__option"><input type="checkbox" name="type" value="feature"> Feature</label>
        </fieldset>
      </div>
    </div>
    <div class="c-field">
      <label class="u-sr-only" for="filter-sort">Sort by</label>
      <select class="c-select" id="filter-sort" name="sort"><option>Most recent</option><option>Oldest first</option><option>A–Z</option></select>
    </div>
  </div>
  <div class="c-filters__active">
    <span class="c-filters__count">48 results</span>
    <span class="c-chip">Health and medicine <button type="button" aria-label="Remove filter: Health and medicine"><svg class="c-icon" aria-hidden="true"><use href="#i-close"></use></svg></button></span>
    <a class="c-filters__clear u-ul--on u-ul" href="#">Clear all</a>
  </div>
</form>
```

### 5.24 News list (`.c-news-list`, `.c-news-item`)
Rows (4fr image / 8fr text ≥768) separated by `--border` rules; badge, `--fs-xl` serif title (stretched
link), standfirst `--fs-sm`, tags.
```html
<div class="c-news-list">
  <article class="c-news-item">
    <img class="c-news-item__img" src="{{root}}assets/images/ph-3x2-3.svg" alt="Placeholder image">
    <div class="c-news-item__body">
      <dl class="c-badge"><div><dt>Published</dt><dd><time datetime="2026-11-04">04 November 2026</time></dd></div><div><dt>Reading time</dt><dd>4 minutes</dd></div></dl>
      <h3 class="c-news-item__title"><a href="{{root}}news/article/index.html"><span class="u-ul">News list item headline in the serif face</span></a></h3>
      <p class="c-news-item__text">Standfirst summarising the story. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.</p>
      <ul class="c-tags"><li><a class="c-tag" href="#">Research</a></li><li><a class="c-tag" href="#">Medical sciences</a></li></ul>
    </div>
  </article>
  <article class="c-news-item">
    <img class="c-news-item__img" src="{{root}}assets/images/ph-3x2-6.svg" alt="Placeholder image">
    <div class="c-news-item__body">
      <dl class="c-badge"><div><dt>Published</dt><dd><time datetime="2026-11-03">03 November 2026</time></dd></div><div><dt>Reading time</dt><dd>3 minutes</dd></div></dl>
      <h3 class="c-news-item__title"><a href="{{root}}news/article/index.html"><span class="u-ul">Second news item</span></a></h3>
      <p class="c-news-item__text">Standfirst summarising the story. Lorem ipsum dolor sit amet.</p>
    </div>
  </article>
</div>
```

### 5.25 Event list (`.c-event-list`, `.c-event`)
White rounded cards; sky date block (`__day` serif `--fs-2xl`, `__month` uppercase `--fs-xs`), body with
serif `--fs-xl` title (stretched link), `.c-meta` (calendar / map-pin / clock icons), text, tags;
`--media` adds a 16rem 3:2 image column ≥1024. Hover raises `--shadow-lg` (300ms).
```html
<div class="c-event-list">
  <article class="c-event c-event--media">
    <div class="c-event__date" aria-hidden="true"><span class="c-event__day">12</span><span class="c-event__month">Nov</span></div>
    <div class="c-event__body">
      <h3 class="c-event__title"><a href="{{root}}events/event/index.html"><span class="u-ul">Public lecture: the future of cities</span></a></h3>
      <ul class="c-meta">
        <li><svg class="c-icon" aria-hidden="true"><use href="#i-calendar"></use></svg><time datetime="2026-11-12T18:00">Thursday 12 November 2026, 18:00–19:30</time></li>
        <li><svg class="c-icon" aria-hidden="true"><use href="#i-map-pin"></use></svg>Main Lecture Theatre, Example Building</li>
      </ul>
      <p class="c-event__text">Event summary. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
      <ul class="c-tags"><li><span class="c-tag">Lecture</span></li><li><span class="c-tag">Free</span></li></ul>
    </div>
    <div class="c-event__media"><img src="{{root}}assets/images/ph-3x2-5.svg" alt=""></div>
  </article>
  <article class="c-event">
    <div class="c-event__date" aria-hidden="true"><span class="c-event__day">20</span><span class="c-event__month">Nov</span></div>
    <div class="c-event__body">
      <h3 class="c-event__title"><a href="{{root}}events/event/index.html"><span class="u-ul">Museum late night (no image variant)</span></a></h3>
      <ul class="c-meta c-meta--inline">
        <li><svg class="c-icon" aria-hidden="true"><use href="#i-clock"></use></svg>19:00–22:00</li>
        <li><svg class="c-icon" aria-hidden="true"><use href="#i-map-pin"></use></svg>Museum of Example History</li>
      </ul>
    </div>
  </article>
</div>
```

### 5.26 Search results (`.c-search-result`)
```html
<p class="c-results-summary" role="status">About 1,240 results for <strong>“climate”</strong></p>
<ol class="c-search-results">
  <li class="c-search-result">
    <p class="c-search-result__url">university-name.example/research/climate</p>
    <h3 class="c-search-result__title"><a href="#"><span class="u-ul">Climate research at University Name</span></a></h3>
    <p class="c-search-result__text">Our <mark>climate</mark> research spans every division. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
  </li>
  <li class="c-search-result">
    <p class="c-search-result__url">university-name.example/news/2026-11-06-climate-health</p>
    <h3 class="c-search-result__title"><a href="#"><span class="u-ul">Expert comment: health impacts of a warming <mark>climate</mark></span></a></h3>
    <p class="c-search-result__text">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
  </li>
</ol>
```

### 5.27 Profile (`.c-profile`)
Person header: 1:1 image (4fr) + name `h1`, role `--fs-lg`, tags, contact list (`.c-profile__contact` with
icons), prose bio. For listings use `.c-card--person`.
```html
<div class="c-profile">
  <img class="c-profile__img" src="{{root}}assets/images/ph-1x1-2.svg" alt="Placeholder portrait of Professor A. Example">
  <div>
    <h1 class="c-profile__name u-heading">Professor A. Example</h1>
    <p class="c-profile__role">Professor of Data Ethics and Policy, Example Institute</p>
    <ul class="c-tags"><li><a class="c-tag" href="#">Artificial intelligence</a></li><li><a class="c-tag" href="#">Ethics</a></li><li><a class="c-tag" href="#">Policy</a></li></ul>
    <ul class="c-profile__contact">
      <li><svg class="c-icon" aria-hidden="true"><use href="#i-mail"></use></svg><a class="u-ul--on u-ul" href="mailto:a.example@university-name.example">a.example@university-name.example</a></li>
      <li><svg class="c-icon" aria-hidden="true"><use href="#i-phone"></use></svg>+44 (0)1234 567890</li>
      <li><svg class="c-icon" aria-hidden="true"><use href="#i-map-pin"></use></svg>Example Building, Example Road</li>
    </ul>
    <div class="c-prose"><p>Short biography. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus.</p></div>
  </div>
</div>
```

### 5.28 A–Z (`.c-az`)
Letter nav of 36–42px white squares (`.is-empty` for letters without entries, `aria-hidden`), groups with
serif letter heading and 1/2/3-column link lists; `.c-az--sticky` pins the letter bar.
```html
<div class="c-az c-az--sticky">
  <nav class="c-az__nav" aria-label="Jump to letter">
    <a class="c-az__letter" href="#az-a">A</a><a class="c-az__letter" href="#az-b">B</a><a class="c-az__letter" href="#az-c">C</a>
    <span class="c-az__letter is-empty" aria-hidden="true">D</span><a class="c-az__letter" href="#az-e">E</a>
    <span class="c-az__letter is-empty" aria-hidden="true">F</span>
  </nav>
  <section class="c-az__group" id="az-a" aria-labelledby="az-a-h">
    <h2 class="c-az__heading" id="az-a-h">A</h2>
    <ul class="c-az__list">
      <li><a class="u-ul" href="#">Academic Registry</a></li><li><a class="u-ul" href="#">Admissions Office</a></li>
      <li><a class="u-ul" href="#">Alumni Office</a></li><li><a class="u-ul" href="#">Archaeology, School of</a></li>
      <li><a class="u-ul" href="#">Art History</a></li>
    </ul>
  </section>
  <section class="c-az__group" id="az-b" aria-labelledby="az-b-h">
    <h2 class="c-az__heading" id="az-b-h">B</h2>
    <ul class="c-az__list"><li><a class="u-ul" href="#">Biochemistry</a></li><li><a class="u-ul" href="#">Botanic Garden</a></li></ul>
  </section>
</div>
```

### 5.29 Gallery + lightbox (`.c-gallery`, `[data-lightbox]`)
2/3/4-column grid of 4:3 rounded thumbnails (zoom 1.05 on hover); `.c-gallery__item--wide` spans 2.
Links with `data-lightbox="<group>"` open an accessible `<dialog class="c-lightbox">` (←/→, Esc, counter,
caption from `data-caption`).
```html
<div class="c-gallery">
  <a class="c-gallery__item" href="{{root}}assets/images/ph-16x9-1.svg" data-lightbox="demo" data-caption="Placeholder caption one"><img src="{{root}}assets/images/ph-4x3-1.svg" alt="Placeholder gallery image 1"></a>
  <a class="c-gallery__item" href="{{root}}assets/images/ph-16x9-2.svg" data-lightbox="demo" data-caption="Placeholder caption two"><img src="{{root}}assets/images/ph-4x3-2.svg" alt="Placeholder gallery image 2"></a>
  <a class="c-gallery__item c-gallery__item--wide" href="{{root}}assets/images/ph-16x9-3.svg" data-lightbox="demo" data-caption="Wide item spans two columns"><img src="{{root}}assets/images/ph-2x1-3.svg" alt="Placeholder gallery image 3"></a>
  <a class="c-gallery__item" href="{{root}}assets/images/ph-16x9-4.svg" data-lightbox="demo" data-caption="Placeholder caption four"><img src="{{root}}assets/images/ph-4x3-4.svg" alt="Placeholder gallery image 4"></a>
  <a class="c-gallery__item" href="{{root}}assets/images/ph-16x9-5.svg" data-lightbox="demo" data-caption="Placeholder caption five"><img src="{{root}}assets/images/ph-4x3-5.svg" alt="Placeholder gallery image 5"></a>
</div>
```

### 5.30 Forms (`.c-form`, `.c-field`, `.c-label`, `.c-hint`, `.c-input`, `.c-select`, `.c-textarea`, `.c-radio`, `.c-check`, `.c-field__error`)
Inputs: white, 1px border in button colour, radius 6px, padding `--sp-sm` (62px tall @1440), `--fs-sm` 500,
placeholder azure `#0083ff`. Labels 500 heading-blue `--fs-sm`; required asterisk via `.is-required` on
`.c-field` (or `.c-label--required`). Errors: `.has-error` on `.c-field` → 2px `#9b2d11` border + message.
Radios: hidden native input + circle pseudo (1px ring → 6px ring when checked). Checkboxes: square with
tick. `.c-form__row--2` = two columns ≥768. `.c-fieldset` for bordered groups.
```html
<form class="c-form" action="#" novalidate>
  <div class="c-form__row c-form__row--2">
    <div class="c-field is-required">
      <label class="c-label" for="f-first">First name</label>
      <input class="c-input" id="f-first" name="first" autocomplete="given-name" required>
    </div>
    <div class="c-field is-required has-error">
      <label class="c-label" for="f-email">Email address</label>
      <p class="c-hint" id="f-email-hint">We will only use this to reply to your enquiry.</p>
      <input class="c-input" type="email" id="f-email" name="email" autocomplete="email" aria-describedby="f-email-hint f-email-err" aria-invalid="true" value="not-an-email">
      <p class="c-field__error" id="f-email-err"><svg class="c-icon c-icon--xs" aria-hidden="true"><use href="#i-alert"></use></svg>Enter an email address in the correct format.</p>
    </div>
  </div>
  <div class="c-field">
    <label class="c-label" for="f-topic">Enquiry type</label>
    <select class="c-select" id="f-topic" name="topic"><option>General enquiry</option><option>Admissions</option><option>Media</option></select>
  </div>
  <fieldset class="c-field">
    <legend class="c-label">Preferred contact method</legend>
    <div class="c-radios">
      <div class="c-radio"><input class="c-radio__input" type="radio" id="f-c1" name="contact" checked><label class="c-radio__label" for="f-c1">Email</label></div>
      <div class="c-radio"><input class="c-radio__input" type="radio" id="f-c2" name="contact"><label class="c-radio__label" for="f-c2">Phone</label></div>
    </div>
  </fieldset>
  <div class="c-field">
    <label class="c-label" for="f-msg">Message</label>
    <textarea class="c-textarea" id="f-msg" name="message" rows="5"></textarea>
  </div>
  <div class="c-check"><input class="c-check__input" type="checkbox" id="f-consent" name="consent"><label class="c-check__label" for="f-consent">I agree to the privacy notice</label></div>
  <div class="c-form__actions">
    <button class="c-btn c-btn--primary" type="submit">Send enquiry <svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></button>
    <button class="c-btn c-btn--secondary" type="reset">Clear form</button>
  </div>
</form>
```

### 5.31 Feedback band (`shared/feedback.html`)
Grey section with a top `--border` rule: h2 "Was this page helpful?" (navy) + two full-width primary split
buttons (`data-feedback-answer`), replaced by a focusable thank-you message on click.

### 5.32 Watermark (`.c-watermark`)
Large outline crest (`watermark.svg`), `mix-blend-mode: overlay`, opacity .33, fixed at the viewport top
(`--page` variant, z −10, left 33% ≥1024) so it shows faintly through the grey background only. Also used
inside the header panels.

### 5.33 Error page
`.c-error-page__code` (serif 300 `--fs-6xl` heading-blue) for the 404 number; compose with a stacked page
hero, site search form and `.c-link-grid` of popular links.

---

## 6. Home page section order (`layouts/index.html`)
1. Overlay header (transparent over hero).
2. `01-hero` — `.c-hero` (dark): badge, h2 headline, standfirst, primary button; `__after`: course search
   band (dark) + 3 `.c-tile`s (4:5). Then the page watermark.
3. `02-latest-news` — grey: section head (stretch) + `.c-card-grid--tight` of 4 news cards (badges + tags).
4. `03-feature-written-work` — grey: dark `.c-feature` (image left).
5. `04-graduate` — sky band: section head + 4 cards with `c-card-grid__rule`s.
6. `05-undergraduate` — sky band: section head + 4 cards.
7. `06-feature-short-courses` — grey: dark `.c-feature--reverse`.
8. `07-carousel` — sky band: "Discover more" carousel (8 slides).
9. `08-excellence` — sky band: 4 cards + rules.
10. `09-spotlight` — grey: 4 cards with date badge + tags.
11. `10-explore` — sky band: 4 cards.
12. `11-studying` — sky band: 4 cards (no button).
13. Footer.

---

## 7. JavaScript behaviours (`assets/js/main.js`)
Loaded with `defer` via `shared/scripts.html`. `<html class="no-js">` becomes `js` (inline script in head).

| Opt-in | Markup contract | Behaviour |
|---|---|---|
| Header panels | `button[data-panel-toggle][aria-controls="<panel id>"]` + `.c-panel#<id>` inside `.c-header` | Opens one panel at a time; height 0→`100dvh - header bottom` (300ms); header darkens; page scroll locked (`html.is-locked`); scrolls to top first if the header is off-screen; focuses `[data-autofocus]` or first focusable; Esc / focus leaving the header closes and returns focus; closed panels are `inert`. |
| Mega-menu drill-down | `[data-megamenu]` nav containing `.c-megamenu__level--root` + `.c-megamenu__level#id`; openers `[data-mm-open="id"]`; back `[data-mm-back]` | New level slides in from the right (translateX 100%→0, 300ms) while the previous slides 30% left and fades; nav height animates to the level height; focus moves to "Go back", and back to the opener on return; resets when the panel closes. |
| Pinned header | `data-sticky` on `.c-header` | See §3.1. |
| Accordion | `[data-accordion]` wrapper; `.c-accordion__trigger[aria-controls][aria-expanded]`; panels **without** `hidden` in markup (JS collapses those whose trigger is `aria-expanded="false"`, so content stays reachable without JS) | Height animation 300ms; optional `data-accordion-single`; `#panel-id` in URL opens it; expand-all checkbox `[data-accordion-expand-all="<accordion id>"]` stays in sync. |
| Tabs | `[data-tabs]` with `role=tablist/tab/tabpanel`, `aria-controls`, `aria-selected`; panels without `hidden` in markup (JS hides inactive ones; no-JS shows all stacked) | Click / ←→ / Home / End; roving tabindex; panel fade-up. |
| Carousel | `[data-carousel]` (see §5.13) | Paged by `--per`; dots built automatically; swipe / drag (50px threshold); ←/→; ResizeObserver re-measures; `data-carousel-autoplay="ms"` (pauses on hover/focus, disabled for reduced motion). |
| Filter drop-down | `[data-dropdown]` > `.c-dropdown__trigger` + `.c-dropdown__panel` (+ `.c-dropdown__count`) | Toggle, one open at a time, outside-click/Esc close, live checked-count. |
| Disclosure | `button[data-disclosure][aria-controls]` | Toggles `hidden` + `aria-expanded` (sidenav on mobile, "show more"). |
| Scroll reveal | `[data-reveal]` (+ `data-reveal-delay="ms"`), `[data-reveal-stagger="ms"]` on a parent (default 80ms step) | IntersectionObserver (threshold .12, bottom margin −8%), once: opacity 0→1 + translateY 24px→0 over 700ms. Off for reduced motion and without JS. **Prototype addition** — the reference only fades lazy images. Use on section heads, card grids, feature boxes; never on the header/hero image. |
| Lightbox | `a[data-lightbox="group"][href=large image][data-caption]` | Builds one `<dialog>`; prev/next/close, ←/→, counter. |
| Feedback | `[data-feedback]` wrapper with `[data-feedback-answer]` buttons | Hides buttons, shows & focuses `.c-feedback__thanks`. |
| Year | `[data-year]` | Fills current year. |

---

## 8. Motion spec

| Interaction | Property | Duration | Easing |
|---|---|---|---|
| Link / title underline draw (`.u-ul`) | background-size 0→100% (and back) | 300ms | cubic-bezier(.4,0,.2,1) |
| Prose link underline retract | background-size 100%→0 | 300ms | cubic-bezier(.4,0,.2,1) |
| Buttons (bg, text, ring) | all | 200ms | cubic-bezier(.4,0,.2,1) |
| Tile image zoom | transform scale(1)→(1.05) | 300ms | cubic-bezier(.4,0,.2,1) |
| Carousel card image | scale 1→1.03 on hover | 300ms | cubic-bezier(.4,0,.2,1) |
| Header panel open/close | height | 300ms | cubic-bezier(.4,0,.2,1) |
| Header darkening layer | opacity 0→1 | 300ms | cubic-bezier(.4,0,.2,1) |
| Mega-menu level slide | transform + opacity | 300ms | cubic-bezier(.4,0,.2,1) |
| Accordion panel | height | 300ms | cubic-bezier(.4,0,.2,1) |
| Accordion / dropdown chevron | rotate 180° | 300ms / 200ms | cubic-bezier(.4,0,.2,1) |
| Toggle switch knob/track | transform, colours | 300ms | cubic-bezier(.4,0,.2,1) |
| Carousel track | transform | 600ms | cubic-bezier(.25,1,.5,1) |
| Carousel slide clip / title padding | clip-path inset(6% 0)↔inset(0); padding-bottom | 400ms | ease |
| Carousel dots | background-color | 200ms | cubic-bezier(.4,0,.2,1) |
| Tabs indicator | scaleX 0→1 | 300ms | cubic-bezier(.4,0,.2,1) |
| Tab panel | keyframes `fade-up` (opacity 0, y 8px → 1, 0) | 300ms | cubic-bezier(.4,0,.2,1) |
| Dropdown panel | opacity + translateY(−4px→0) | 200ms | cubic-bezier(.4,0,.2,1) |
| Pinned header | keyframes `header-in` translateY(−100%→0); hide via transform | 300ms | cubic-bezier(.4,0,.2,1) |
| Lightbox | keyframes `lightbox-in` opacity | 300ms | cubic-bezier(.4,0,.2,1) |
| Scroll reveal | opacity + translateY(24px→0), stagger 80ms | 700ms | cubic-bezier(.4,0,.2,1) |
| Event card hover | box-shadow | 300ms | cubic-bezier(.4,0,.2,1) |
| Radio check | border-width 1px→6px | 200ms | cubic-bezier(.4,0,.2,1) |

`prefers-reduced-motion: reduce` collapses all transitions/animations to ~0 (base.css), disables smooth
scrolling, reveal and autoplay; JS skips height animations.

---

## 9. Page-template inventory (phase 2)
Build each at `layouts/<path>` → built to `<path>`. Recommended composition (all interior pages: solid
header, breadcrumb, page hero, watermark, sections, feedback, footer). Use real section rhythm: alternate
grey and `.s-surface` bands; dark boxes inside grey bands.

| Template | Layout source → output | Composition |
|---|---|---|
| Home | `layouts/index.html` → `index.html` | **Done** (§6). |
| Template index | `layouts/templates.html` | **Done** — update status badges as you go. |
| Styleguide | `layouts/styleguide.html` | **Done**. |
| About (section landing) | `about/index.html` | page hero + image; `.c-link-grid` "Pages in this section"; course search (light, inside `<div data-theme="light">` or default); sky band of 4 cards; feedback. |
| Research (section landing) | `research/index.html` | page hero; link grid; sky band 4 cards (×2); "Latest research news" grey 4 news cards; dark `.c-feature`; sky band 3 news cards (`c-card-grid--3`); dark `.c-cta-band`; sky band "More to explore" cards; optional carousel. |
| Staff (audience landing) | `staff/index.html` | stacked page hero; dark `.c-feature--reverse`; `.c-accordion-block` "Key links" with expand-all; dark `.c-cta-band`; sky band cards; another CTA band. |
| Content page | `content-page/index.html` | stacked hero (no image or image); `.l-sidebar`: `<aside>` `.c-sidenav` + `.c-toc`; main `.c-prose` with lead, lists, `.c-table`, `.c-quote`, figure, `.c-notice`, accordion (`--plain`); related `.c-link-list--rules`. |
| Department | `department/index.html` | page hero; `.c-stats`; link grid; people `.c-card--person` grid; news cards; `.c-event-list`; contact `.c-cta-band`. |
| News landing | `news/index.html` | `.c-hero` feature (overlay header) without `__after`; latest news grid; `.c-filters` + `.c-news-list` + `.c-pagination`; "Find an expert" person cards; carousel. |
| News article | `news/article/index.html` | stacked hero with `__meta` badge + tags; `.l-grid` prose 8 cols (`lg-col-start-…` optional); figure + caption; `.c-quote`; share links (`.c-footer__social-list` style buttons); related news cards. |
| Events listing | `events/index.html` | stacked hero + image; `.c-filters` (date/type); `.c-event-list`; pagination; `.c-text-split` info sections. |
| Event detail | `events/event/index.html` | stacked hero with `.c-meta`; `.l-sidebar--right`: prose + details panel (`.c-sidenav` styling or white panel with `.c-meta`), booking primary button; related events. |
| Gallery | `gallery/index.html` | stacked hero; `.c-tabs` (Images / Video); `.c-gallery` with lightbox; `.c-video`. |
| Careers | `careers/index.html` | page hero; job search band (reuse `.c-search-band` markup, own ids); `.c-stats`; features; vacancy `.c-news-list` or `.c-link-list--rules`. |
| Search results | `search/index.html` | stacked hero (no image) containing search form; `.c-tabs` result types; `.c-results-summary`; `.c-search-result` list; pagination. |
| Contact | `contact/index.html` | page hero; `.l-grid` contact details (`.c-meta`, `.c-profile__contact` style) + map placeholder (`ph-4x3-*`); `.c-form`. |
| Course finder | `courses/index.html` | stacked hero; course search band (light); `.c-filters`; results as `.c-card-grid--3` or `.c-az`. |
| Course detail | `courses/course/index.html` | page hero with `.c-stats`-style key facts; `.c-tabs` (Overview / Entry requirements / Fees); `.c-accordion--plain`; apply `.c-cta-band`. |
| Person profile | `people/profile/index.html` | breadcrumb; grey section `.c-profile`; prose; publications `.c-link-list--rules`; related news cards. |
| A–Z | `a-z/index.html` | stacked hero (no image); `.c-az.c-az--sticky`. |
| 404 | `404.html` | stacked hero (no image) with `.c-error-page__code`; search form; link grid of popular pages. |

---

## 10. Placeholder images (`assets/images/`)
`ph-<ratio>-<n>.svg`, n = 1…6 colour schemes (1 navy→royal, 2 sky, 3 teal→navy, 4 grey, 5 royal→azure,
6 royal-950→sky). Each is labelled with its ratio. Regenerate/extend with `node tools/placeholders.js`.

| Ratio file | Use |
|---|---|
| `ph-16x9-*` | feature hero, feature split, video, lightbox large |
| `ph-3x2-*` | teaser / news cards, carousel, event media |
| `ph-4x5-*` | home tiles |
| `ph-1x1-*` | people, mega-menu promo |
| `ph-2x1-*` | wide gallery tiles, banners |
| `ph-wide-*` (1788×660) | interior page hero figure |
| `ph-4x3-*` | gallery thumbs, prose images, map placeholder |
| `ph-9x16-*` | portrait / story media |

Also: `logo-reverse.svg`, `logo.svg`, `watermark.svg` (all original artwork).

---

## 11. Known differences from the reference
* Headline face is Source Serif 4 (Tiempos Headline is not free); metrics are close, weight set to 350.
* The saved reference lacked its main JS bundle (`main-site-*.js` was not saved), so menu/search/carousel
  timing is reconstructed from the CSS (transition classes, Splide defaults) and the DOM state.
* Scroll reveal, tabs, filters, pagination, event/news lists, side nav, A–Z, gallery, profile and forms are
  not on the saved pages; they are designed in the same language (tokens, radii, motion) and flagged here.
* The cookie-consent widget and analytics are intentionally omitted.
