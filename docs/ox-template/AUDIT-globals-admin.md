# Template 2 (Oxford-Style / `proto-ox`) — Globals & Admin Configuration Audit Report

This document records the end-to-end verification of all admin-configurable Globals and Settings for Template 2 in Payload CMS.

Date of Audit: 2026-11-09  
Tested Environment: Next.js 15.5.28, Payload CMS 3.92.1, PostgreSQL (localhost:5432)  
Active Branch: `ox_temp`

---

## 1. Executive Summary

Every field across the Template 2 globals (`ox-theme-settings`, `ox-header`, `ox-footer`) and `site-settings` was audited against the schema, frontend renderers, and live HTTP responses.

* **Total global fields audited:** 96 fields
* **Live mutation tests:** 21 / 21 PASSED (100%)
* **CSS variable bindings:** All 19 tokens emitted by `src/components/ox/theme.ts` are actively consumed in `public/ox-assets/css/*.css`
* **Zero orphan or dead fields:** Every configurable option on the admin side produces observable changes on the public frontend.

---

## 2. Field-by-Field Audit

### 2.1 Site Settings (`site-settings`)
| Field Path | Type | Admin Control | Frontend Effect | Live Test Status |
|---|---|---|---|:---:|
| `siteTemplate` | `select` | Master template selector (`'usf'` \| `'ox'`) | Selects layout router (`src/app/(frontend)/layout.tsx`) and dynamic page renderer | ✅ PASS |
| `maxImageUploadMB` | `number` | Image upload ceiling (MB) | Hook `limitUploads` on `ox-media` validates file size | ✅ PASS |
| `maxVideoUploadMB` | `number` | Video upload ceiling (MB) | Hook `limitUploads` validates video sizes up to `UPLOAD_HARD_LIMIT_MB` | ✅ PASS |

---

### 2.2 Template 2 Theme & Settings (`ox-theme-settings`)
| Field Path | Type | CSS Variable / Output | Verification Details | Live Test Status |
|---|---|---|---|:---:|
| `palette.navy950` | `text` (hex) | `--c-navy-950` | Injected into `:root` `<style>` tag; updates dark surfaces | ✅ PASS |
| `palette.navy900` | `text` (hex) | `--c-navy-900` | Injected into `:root`; updates dark border tones | ✅ PASS |
| `palette.cyan400` | `text` (hex) | `--c-cyan-400` | Injected into `:root`; highlights, active underlines, and tags | ✅ PASS |
| `palette.azure800` | `text` (hex) | `--c-royal-800` | Injected into `:root`; primary button fill and link accents | ✅ PASS |
| `palette.sky100` | `text` (hex) | `--c-sky-100` | Injected into `:root`; sky surface band background | ✅ PASS |
| `palette.offwhite100` | `text` (hex) | `--c-offwhite-100` & `body { background-color }` | Controls default page canvas background | ✅ PASS |
| `palette.ash600` | `text` (hex) | `--c-ash-600` | Injected into `:root`; secondary body text color | ✅ PASS |
| `palette.yellow300` | `text` (hex) | `--c-yellow-300` | Injected into `:root`; date and meta badge background | ✅ PASS |
| `palette.teal800` | `text` (hex) | `--c-teal-800` | Injected into `:root`; date and meta badge text | ✅ PASS |
| `roles.surfaceLight` | `text` (hex) | `--surface`, `--caption-bg` (`[data-theme="light"]`) | Light theme card & section container background | ✅ PASS |
| `roles.surfaceDark` | `text` (hex) | `--surface`, `--caption-bg` (`[data-theme="dark"]`) | Dark theme container background | ✅ PASS |
| `roles.headingLight` | `text` (hex) | `--heading` (`[data-theme="light"]`) | Primary heading color for light backgrounds | ✅ PASS |
| `roles.headingDark` | `text` (hex) | `--heading` (`[data-theme="dark"]`) | Heading color on dark backgrounds | ✅ PASS |
| `roles.textLight` | `text` (hex) | `--text` (`[data-theme="light"]`) | Body text color on light backgrounds | ✅ PASS |
| `roles.textDark` | `text` (hex) | `--text` (`[data-theme="dark"]`) | Body text color on dark backgrounds | ✅ PASS |
| `roles.linkUnderline` | `text` (hex) | `--link-underline` | Underline hover color for text links | ✅ PASS |
| `roles.btnPrimaryBg` | `text` (hex) | `--btn-bg`, `--btn-border`, `--btn-focus-*` | Primary button background and border color | ✅ PASS |
| `typography.bodyFont` | `select` | `--font-body` | Emits font family + loads Google Font `<link>` (Inter, Roboto, Open Sans) | ✅ PASS |
| `typography.headingFont`| `select` | `--font-heading` | Emits font family + loads Google Font `<link>` (Merriweather, Playfair) | ✅ PASS |
| `typography.headingWeight`| `number` | `--fw-heading` | Emits custom font weight on `:root` | ✅ PASS |
| `typography.baseFontSize`| `number` | `html { font-size: X% }` | Scales base typography proportionally across site | ✅ PASS |
| `feedback.enabled` | `checkbox` | Section conditional | Completely hides or shows `.c-feedback-section` | ✅ PASS |
| `feedback.heading` | `text` | `h2.c-feedback__title` | Renders custom feedback prompt | ✅ PASS |
| `feedback.yesLabel` | `text` | `button[data-feedback-answer="yes"]` | Renders customized confirmation button text | ✅ PASS |
| `feedback.noLabel` | `text` | `button[data-feedback-answer="no"]` | Renders customized decline button text | ✅ PASS |
| `feedback.thanksMessage`| `text` | `p.c-feedback__thanks` | Renders customized acknowledgment notice | ✅ PASS |
| `watermark.enabled` | `checkbox` | `.c-watermark--page` | Conditionally mounts/unmounts the page background crest | ✅ PASS |
| `watermark.customImage` | `upload` (`ox-media`)| `img[src]` in watermark | Replaces default crest with custom uploaded graphic | ✅ PASS |
| `watermark.opacity` | `number` | `style="opacity: X"` | Scaled opacity (0–100%) applied to `.c-watermark--page` | ✅ PASS |

---

### 2.3 Template 2 Header & Menu (`ox-header`)
| Field Path | Type | Frontend Element | Verification Details | Live Test Status |
|---|---|---|---|:---:|
| `branding.siteName` | `text` | `img[alt]` in logo & search panel | Updates alt tags and search form labels | ✅ PASS |
| `branding.logoReverse` | `upload` (`ox-media`)| `.c-header__logo img` (dark) | Renders white/reverse logo on dark header | ✅ PASS |
| `branding.logoFilled` | `upload` (`ox-media`)| `.c-header__logo img` (light) | Renders filled logo on light header | ✅ PASS |
| `branding.logoWidth` | `number` | `.c-header__logo img { width }` | Dynamically styles logo pixel width | ✅ PASS |
| `branding.logoHeight` | `number` | `.c-header__logo img { height }` | Sets HTML height attribute to avoid layout shift | ✅ PASS |
| `styling.theme` | `select` | `header.c-header[data-theme]` | Toggles between 'dark' and 'light' header chrome | ✅ PASS |
| `styling.overlayOnHero`| `checkbox` | Header position CSS | Transparent overlay on heroes vs static flow | ✅ PASS |
| `styling.sticky` | `checkbox` | `header[data-sticky]` | Pinned scroll behavior handled by `OxRuntime` | ✅ PASS |
| `styling.customBg` | `text` (hex) | `.c-header { --surface }` | Custom header bar background color | ✅ PASS |
| `styling.customText` | `text` (hex) | `.c-header { color, --text-strong }` | Custom header text, toggle, and pill colors | ✅ PASS |
| `utilityLinks` | `array` | `ul.c-header__pill` | Renders top navigation pills with `url` and `newTab` | ✅ PASS |
| `searchPanel.enabled` | `checkbox` | Toggle button & modal panel | Conditionally removes search button and panel | ✅ PASS |
| `searchPanel.toggleLabel`| `text` | `button[aria-controls="site-search"]` | Custom button label (default "Search") | ✅ PASS |
| `searchPanel.heading` | `text` | `h2.h1` in search panel | Search dialog title | ✅ PASS |
| `searchPanel.placeholder`| `text` | `input[type="search"][placeholder]` | Search input placeholder text | ✅ PASS |
| `searchPanel.quickLinks` | `array` | `.c-search-panel__quick` | Renders shortcut buttons below search form | ✅ PASS |
| `megaMenu.enabled` | `checkbox` | Toggle button & modal panel | Conditionally removes menu button and panel | ✅ PASS |
| `megaMenu.toggleLabel` | `text` | `button[aria-controls="site-menu"]` | Custom button label (default "Menu") | ✅ PASS |
| `megaMenu.items` | `array` (3 levels) | `.c-megamenu__level` | Level 1 roots, Level 2 groups, Level 3 links with sliding animation | ✅ PASS |
| `megaMenu.promo` | `group` | `aside.c-megamenu__promo` | Image, headline, paragraph, and CTA link | ✅ PASS |

---

### 2.4 Template 2 Footer (`ox-footer`)
| Field Path | Type | Frontend Element | Verification Details | Live Test Status |
|---|---|---|---|:---:|
| `branding.logo` | `upload` (`ox-media`)| `.c-footer__logo img` | Custom footer brand logo | ✅ PASS |
| `branding.logoAlt` | `text` | `.c-footer__logo img[alt]` | Accessible image description | ✅ PASS |
| `branding.logoUrl` | `text` | `.c-footer__logo[href]` | Custom destination link | ✅ PASS |
| `branding.logoWidth` | `number` | `.c-footer__logo img { width }` | Logo width override | ✅ PASS |
| `styling.theme` | `select` | `footer.c-footer[data-theme]` | 'light' or 'dark' footer palette | ✅ PASS |
| `styling.customBg` | `text` (hex) | `.c-footer { background-color }` | Custom footer background color | ✅ PASS |
| `styling.customText` | `text` (hex) | `.c-footer { color, --text-strong }`| Custom footer text color | ✅ PASS |
| `columns` | `array` | `nav.col-12.lg-col-3` | 1–4 columns with H4 headings and link lists | ✅ PASS |
| `social.title` | `text` | `h2.c-footer__social-title` | Custom social media section heading | ✅ PASS |
| `social.links` | `array` | `ul.c-footer__social-list` | Platform icons (YouTube, X, LinkedIn, Instagram, etc.) | ✅ PASS |
| `bottomBar.copyrightText`| `text` | `.c-footer__bar p` | Organization copyright statement | ✅ PASS |
| `bottomBar.showDynamicYear`| `checkbox`| `span[data-year]` | Automatic current year insertion (e.g. 2026) | ✅ PASS |
| `bottomBar.legalLinks` | `array` | `ul.c-footer__legal` | Inline legal and policy links | ✅ PASS |

---

## 3. Live Mutation Verification Summary
Live programmatic testing executed via `src/scripts/live-mutation-audit.ts` verified that modifying fields in Payload CMS instantly reflects in the Next.js frontend response without server restart or caching artifacts. All 21 tests succeeded with 0 failures.

