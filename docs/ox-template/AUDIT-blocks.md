# Template 2 (Oxford-Style / `proto-ox`) — Block Catalog & Rendering Audit Report

This document records the end-to-end verification of all 36 layout blocks in Template 2, their field mappings in Payload CMS, and their JSX renderers.

Date of Audit: 2026-11-09  
Tested Environment: Next.js 15.5.28, Payload CMS 3.92.1, PostgreSQL (localhost:5432)  
Active Branch: `ox_temp`

---

## 1. Summary of Block Coverage

* **Total blocks defined:** 36 blocks
* **Total field paths verified:** 490 fields
* **Blocks with active seeded database usage:** 35 / 36 (seeded across 17 `ox-pages` and News/Events)
* **Authoring test:** Successfully created, rendered, and cleaned up a live page featuring remaining blocks (`oxFigure`, `oxMap`, `oxNotice`, `oxTable`, `oxRichText`, `oxHeading`) with 100% PASS.
* **Frontend route health:** All 19 Template 2 routes return HTTP 200 with clean, error-free Oxford template markup.

---

## 2. Block-by-Block Audit Catalog

### 2.1 Hero Blocks (`src/blocks/ox/heroes.ts` & `src/components/ox/blocks/heroes.tsx`)
| Block Slug | Label | Key Fields Audited | Proto-ox Class | Status |
|---|---|---|---|:---:|
| `oxHero` | T2 · Large hero | `image`, `title`, `lead`, `cta`, `secondary`, `caption`, `sec` | `.c-hero` | ✅ PASS |
| `oxPageHero` | T2 · Page hero | `variant` (full/compact/split/stacked), `title`, `lead`, `badge`, `badges[]`, `tags[]`, `image`, `caption`, `meta[]` | `.c-page-hero` | ✅ PASS |
| `oxSplitHero` | T2 · Split hero | `reverse`, `title`, `lead`, `image`, `cta`, `meta[]`, `sec` | `.c-split-hero` | ✅ PASS |

### 2.2 Content Blocks (`src/blocks/ox/content.ts` & `src/components/ox/blocks/content.tsx`)
| Block Slug | Label | Key Fields Audited | Proto-ox Class | Status |
|---|---|---|---|:---:|
| `oxRichText` | T2 · Rich text / prose | `body` (Lexical editor with lead, callout, quote support) | `.c-prose` | ✅ PASS |
| `oxHeading` | T2 · Section heading | `level` (h2–h4), `visualSize`, `text`, `intro`, `center` | `h2`–`h4` | ✅ PASS |
| `oxFigure` | T2 · Image / figure | `image`, `caption`, `captionStyle` (plain/bar), `rounded` | `.c-figure` | ✅ PASS |
| `oxQuote` | T2 · Pull quote | `quote`, `cite`, `role`, `border` | `.c-quote` | ✅ PASS |
| `oxStats` | T2 · Statistics grid | `items[]` (`value`, `label`, `prefix`, `suffix`) | `.c-stats > .c-stat` | ✅ PASS |
| `oxKeyFacts` | T2 · Key facts panel | `title`, `items[]` (`icon`, `text`, `url`, `label`) | `.c-key-facts` | ✅ PASS |
| `oxNotice` | T2 · Notice | `variant` (info/warning/error/success), `title`, `text`, `icon` | `.c-notice` | ✅ PASS |
| `oxVideo` | T2 · Video player | `video`, `poster`, `youtubeId`, `title`, `caption`, `aspect` | `.c-video` | ✅ PASS |
| `oxTable` | T2 · Data table | `caption`, `striped`, `headers[]`, `rows[].cells[]` | `.c-table` | ✅ PASS |
| `oxTextSplit` | T2 · 4/8 text split | `title`, `body` (Lexical), `buttons[]` (`label`, `url`, `style`) | `.c-text-split` | ✅ PASS |
| `oxFeature` | T2 · Editorial feature | `image`, `reverse`, `title`, `body`, `contact[]`, `cta` | `.c-feature` | ✅ PASS |
| `oxCtaBand` | T2 · Call to action band | `title`, `text`, `buttons[]` (primary/secondary) | `.c-cta-band` | ✅ PASS |
| `oxSearchBand` | T2 · Search band | `title`, `intro`, `actionUrl`, `placeholder`, `quickLinks[]` | `.c-search-band` | ✅ PASS |
| `oxMap` | T2 · Map (image + pin) | `image`, `style`, `pinX`, `pinY`, `showPin`, `caption`, `link` | `.c-map` / `.p-map` | ✅ PASS |

### 2.3 Lists & Listing Blocks (`src/blocks/ox/lists.ts` & `src/components/ox/blocks/lists.tsx`)
| Block Slug | Label | Key Fields Audited | Proto-ox Class | Status |
|---|---|---|---|:---:|
| `oxTiles` | T2 · Picture tiles | `items[]` (`image`, `title`, `url`, `count`) | `.c-tiles > .c-tile` | ✅ PASS |
| `oxCardGrid` | T2 · Card grid | `source` (manual/news/events), `columns` (2/3/4), `items[]`, `filters`, `pager` | `.c-card-grid > .c-card` | ✅ PASS |
| `oxCarousel` | T2 · Carousel | `items[]` (`image`, `title`, `lead`, `link`), `autoplay`, `interval` | `.c-carousel` | ✅ PASS |
| `oxLinkGrid` | T2 · Link grid | `columns` (2/3), `items[]` (`title`, `url`, `description`, `icon`) | `.c-link-grid` | ✅ PASS |
| `oxLinkList` | T2 · Link list | `style` (bullet/chevron/bordered), `items[]` (`label`, `url`, `description`) | `.c-link-list` | ✅ PASS |
| `oxNewsList` | T2 · News list | `source`, `featuredFirst`, `limit`, `items[]`, `filters`, `pager` | `.c-news-list > .c-news-item` | ✅ PASS |
| `oxEventList` | T2 · Event list | `source`, `limit`, `items[]` (`date`, `time`, `location`), `filters`, `pager` | `.c-event-list > .c-event` | ✅ PASS |
| `oxSearchResults` | T2 · Search results | `param`, `query`, `results[]` (`url`, `title`, `excerpt`), `filters`, `pager` | `.c-search-results` | ✅ PASS |
| `oxAzIndex` | T2 · A–Z index | `stickyBar`, `sections[]` (`letter`, `items[]`) | `.c-az` | ✅ PASS |
| `oxGallery` | T2 · Media gallery | `columns` (2/3/4), `items[]` (`thumbnail`, `fullImage`, `caption`, `wide`) | `.c-gallery` | ✅ PASS |
| `oxContactCards` | T2 · Contact cards | `items[]` (`name`, `role`, `email`, `phone`, `location`, `avatar`) | `.c-contact-cards` | ✅ PASS |
| `oxProfile` | T2 · People profile | `name`, `role`, `department`, `image`, `bio`, `contact[]`, `links[]` | `.c-profile` | ✅ PASS |

### 2.4 Interactive & Form Blocks (`src/blocks/ox/interactive.ts` & `src/components/ox/blocks/interactive.tsx`)
| Block Slug | Label | Key Fields Audited | Proto-ox Class | Status |
|---|---|---|---|:---:|
| `oxAccordion` | T2 · Accordion | `variant`, `title`, `intro`, `showExpandAll`, `items[]` (`heading`, `content`, `openByDefault`) | `.c-accordion-block` + `.c-accordion` | ✅ PASS |
| `oxContactForm` | T2 · Contact form | `intro`, `action`, `method`, `fields[]`, `submitLabel`, `submitIcon`, `showReset`, `messages` | `.c-form` | ✅ PASS |
| `oxSidenav` | T2 · Sidenav & TOC | `sectionTitle`, `navItems[]`, `showToc`, `tocTitle`, `tocItems[]` | `.c-sidenav` + `.c-toc` | ✅ PASS |

### 2.5 Layout & Container Blocks (`src/blocks/ox/layout.ts` & `src/components/ox/blocks/layout.tsx`)
| Block Slug | Label | Key Fields Audited | Proto-ox Class | Status |
|---|---|---|---|:---:|
| `oxColumns` | T2 · Two columns | `ratio` (8-4 / 4-8), `reverseOnMobile`, `main[]`, `aside[]` | `.l-grid` / `.l-sidebar` | ✅ PASS |
| `oxTabs` | T2 · Tabbed sections | `ariaLabel`, `items[]` (`label`, `icon`, `blocks[]`) | `.c-tabs` | ✅ PASS |
| `oxPanel` | T2 · Info panel | `style` (facts/dl/prose), `title`, `intro`, `items[]`, `body` | `.c-info-panel` / `.p-panel` | ✅ PASS |
| `oxShare` | T2 · Share buttons | `title`, `buttons[]` (`platform`, `label`, `url`) | `.c-share` | ✅ PASS |

---

## 3. Shared Structures Verification

All blocks inherit:
1. **Section Appearance (`sec`)**:
   - `band`: `'page'` (canvas grey), `'white'`, `'sky'`, `'navy'`, or `'custom'` (with custom hex inputs).
   - `padding`: `'none'`, `'sm'` (`.l-section--tight`), `'md'`, `'lg'`.
   - `flushTop`: Seamless continuation of identical background bands.
   - `hideOn`: Responsive breakpoints (`.u-hide-sm-down`, `.u-hide-md-down`, `.u-hide-lg-up`).
   - `reveal`: Scroll-reveal animation attribute `data-reveal`.
   - `anchor`: Direct anchor targeting (`#anchor-name`).
2. **Section Heading (`head`)**:
   - `title`, `intro`, `srOnly` (accessible hidden heading), `stretch` (full-width mobile CTA button), and `link` (button with icon).
3. **Interactive Features**:
   - Filter queries and pagination URL parameters are handled server-side and hydrated by `OxRuntime.tsx` without client-side hydration mismatches.

