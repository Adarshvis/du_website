# Template 2 (proto-ox / Oxford-style) — Schema & Field Contract

This document defines the **exact schema names, field keys, collection slugs, and global identifiers** for Phase 2 implementation subagents.

---

## 1. Architecture Overview

### 1.1 Dual-Template Switching
* **Global**: `site-settings`
* **Selector field**: `siteTemplate` (`'usf'` | `'ox'`)
  * `usf` (Default): Public frontend renders Template 1 (USF styles, layouts, and components).
  * `ox`: Public frontend renders Template 2 (Oxford-style design from `proto-ox`).
* **Non-destructive**: Both templates store their content independently. Switching templates in `Site Settings` does not overwrite or delete any data.
* **Shared content (content bridge)**: a slug with no page in the active template renders the other template's page, translated into the active template's blocks at request time; empty header/footer content fields fall back the same way. Nothing is copied. See `docs/CONTENT-BRIDGE.md`.

### 1.2 Dedicated Media Collection (`ox-media`)
* **Collection slug**: `ox-media`
* **Label**: `Template 2 Media`
* **Storage directory**: `public/media-ox/`
* **Git status**: Tracked in Git (via `public/media-ox/.gitkeep` and explicit `.gitignore` rule). All images committed here travel with repository clones and shares.
* **Fields**:
  * `alt`: `string` (image alt text, optional)
  * `caption`: `string` (editorial caption, optional)
  * Standard Payload upload fields: `filename`, `url`, `mimeType`, `filesize`, `width`, `height`, `sizes` (`thumbnail`, `card`, `hero`).

### 1.3 Separate Pages Collections on Admin Side
* **Template 1 Pages (`pages`)**:
  * Collection slug: `pages`
  * Layout field: `layout` (array of USF `pageBlocks`)
  * Displays in the main admin sidebar for USF site editors.
* **Template 2 Pages (`ox-pages`)**:
  * Collection slug: `ox-pages`
  * Label: `Template 2 Pages`
  * Admin Group: `Template 2` (cleanly organized together with `Template 2 Media`, `Theme & Settings`, `Header & Menu`, and `Footer`)
  * Layout field: `layout` (array of `oxBlocks`)
  * Base fields: `title` (text), `slug` (text, unique), `metaDescription` (textarea), `breadcrumbs` (`[{ label, url }]`).

---

## 2. Globals Contract

### 2.1 Site Settings (`site-settings`)
| Field | Type | Options / Default | Description |
|---|---|---|---|
| `siteTemplate` | `select` | `'usf'` (default) \| `'ox'` | Master site template toggle |
| `siteTitle` | `text` | — | Default site meta title |
| `metaDescription` | `textarea` | — | Default SEO description |
| `ogImage` | `upload` (`media`) | — | Default social preview image |
| `theme` | `group` | — | USF theme color overrides |
| `maxVideoUploadMB` | `number` | `50` | Video upload ceiling in MB |
| `maxImageUploadMB` | `number` | `20` | Image upload ceiling in MB |

---

### 2.2 Template 2 Theme & Settings (`ox-theme-settings`)
Slug: `ox-theme-settings`  
Admin Group: `Template 2`

```ts
interface OxThemeSettings {
  palette: {
    navy950?: string       // #002147 (Dark surface / header / footer bar)
    navy900?: string       // #0050b3 (Dark border)
    cyan400?: string       // #26d2ff (Highlight / active underline / tags)
    azure800?: string      // #1d42a6 (Light accent / button bg)
    sky100?: string        // #e0edf9 (Surface sky light)
    offwhite100?: string   // #f2f0f0 (Page background .s-page)
    ash600?: string        // #61615f (Light body text)
    yellow300?: string     // #f2d25e (Date/meta badge background)
    teal800?: string       // #15616d (Date/meta badge text)
  }
  roles: {
    surfaceLight?: string  // --surface in light theme
    surfaceDark?: string   // --surface in dark theme
    headingLight?: string  // --heading in light theme
    headingDark?: string   // --heading in dark theme
    textLight?: string     // --text in light theme
    textDark?: string      // --text in dark theme
    linkUnderline?: string // --link-underline
    btnPrimaryBg?: string  // Primary button fill
  }
  typography: {
    bodyFont: 'dm-sans' | 'inter' | 'roboto' | 'open-sans' | 'system'
    headingFont: 'source-serif-4' | 'merriweather' | 'playfair' | 'georgia' | 'system-serif'
    headingWeight: number  // default: 350
    baseFontSize: number   // default: 16 (px)
  }
  feedback: {
    enabled: boolean       // default: true
    heading: string        // default: "Was this page helpful?"
    yesLabel: string       // default: "Yes, it was"
    noLabel: string        // default: "No, it wasn't"
    thanksMessage: string  // default: "Thank you — your feedback helps us improve this website."
  }
  watermark: {
    enabled: boolean       // default: true
    customImage?: OxMedia  // custom watermark SVG / image
    opacity: number        // default: 100 (%)
  }
}
```

---

### 2.3 Template 2 Header & Menu (`ox-header`)
Slug: `ox-header`  
Admin Group: `Template 2`

```ts
interface OxHeader {
  branding: {
    siteName: string           // default: "University Name"
    logoReverse?: OxMedia      // SVG outlined logo for dark/transparent header (logo-reverse.svg)
    logoFilled?: OxMedia       // SVG navy filled logo for light surfaces (logo.svg)
    logoWidth: number          // default: 88
    logoHeight: number         // default: 88
  }
  styling: {
    theme: 'dark' | 'light'    // default: 'dark'
    overlayOnHero: boolean     // default: true (transparent overlay when page has hero)
    sticky: boolean            // default: true (pinned on scroll)
    customBg?: string          // hex color override
    customText?: string        // hex color override
  }
  utilityLinks: Array<{
    label: string              // e.g. "Admissions"
    url: string                // e.g. "/courses"
    newTab: boolean
  }>
  searchPanel: {
    enabled: boolean           // default: true
    toggleLabel: string        // default: "Search"
    heading: string            // default: "Search University Name"
    intro: string              // default: "Search the whole website, or go straight to our undergraduate and graduate course listings."
    actionUrl: string          // default: "/search"
    queryParam: string         // default: "q"
    placeholder: string        // default: "Search"
    quickLinks: Array<{ label: string; url: string }>
  }
  megaMenu: {
    enabled: boolean           // default: true
    toggleLabel: string        // default: "Menu"
    items: Array<{             // Level 1 Root items
      label: string            // e.g. "Study"
      url?: string             // direct link or empty to open submenu
      subItems: Array<{        // Level 2 Sub-items
        label: string          // e.g. "Undergraduate study"
        url: string
        sublinks: Array<{      // Level 3 Sub-items
          label: string        // e.g. "Course finder"
          url: string
          newTab: boolean
        }>
      }>
    }>
    promo: {
      enabled: boolean         // default: true
      image?: OxMedia          // 1:1 ratio square image
      heading: string          // default: "Campaign headline"
      text: string             // promo body text
      linkLabel: string        // default: "Explore the campaign"
      linkUrl: string          // default: "/about"
    }
  }
}
```

---

### 2.4 Template 2 Footer (`ox-footer`)
Slug: `ox-footer`  
Admin Group: `Template 2`

```ts
interface OxFooter {
  branding: {
    logo?: OxMedia             // e.g. assets/images/logo.svg
    logoAlt: string            // default: "University Name — home"
    logoUrl: string            // default: "/"
    logoWidth: number          // default: 132
    logoHeight: number         // default: 132
  }
  styling: {
    theme: 'light' | 'dark'    // default: 'light'
    customBg?: string          // hex color
    customText?: string        // hex color
  }
  columns: Array<{             // Max 4, default 3 columns
    heading: string            // e.g. "Information about", "Information for", "Quick links"
    links: Array<{
      label: string
      url: string
      newTab: boolean
    }>
  }>
  social: {
    title: string              // default: "Connect with us"
    links: Array<{
      platform: 'youtube' | 'x' | 'facebook' | 'tiktok' | 'linkedin' | 'instagram' | 'podcast' | 'rss' | 'globe'
      label: string            // aria-label, e.g. "YouTube"
      url: string
    }>
  }
  bottomBar: {
    copyrightText: string      // default: "University Name"
    showDynamicYear: boolean   // default: true (renders current year e.g. 2026)
    legalLinks: Array<{
      label: string            // e.g. "Privacy policy", "Accessibility"
      url: string
      newTab: boolean
    }>
  }
}
```

---

## 3. Shared Block Foundations

Every Template 2 block in `Pages.oxLayout` contains standardized tabs for **Content**, **Section heading (`head`)**, and **Section appearance (`sec`)**.

### 3.1 Section Appearance Group (`sec`)
Configures the `<section class="l-section">` wrapper:
* `sec.band`: `'page'` (default grey `#f2f0f0`) | `'white'` (`.s-white`) | `'sky'` (`.s-surface` light) | `'navy'` (`.s-surface[data-theme="dark"]`) | `'custom'`
* `sec.theme`: `'auto'` | `'light'` | `'dark'`
* `sec.bg`: Custom background hex (when `band === 'custom'`)
* `sec.text`: Custom body text hex
* `sec.heading`: Custom heading text hex
* `sec.padding`: `'none'` | `'sm'` (`.l-section--tight`) | `'md'` (default) | `'lg'`
* `sec.flushTop`: `boolean` (`.l-section--flush-top`)
* `sec.hideOn`: `'none'` | `'mobile'` (`.u-hide-sm-down`) | `'tablet'` (`.u-hide-md-down`) | `'desktop'` (`.u-hide-lg-up`)
* `sec.anchor`: `string` (anchor ID without `#`, e.g. `news-section`)
* `sec.reveal`: `boolean` (adds `data-reveal` attribute for scroll animations, default `true`)

### 3.2 Section Heading Group (`head`)
Configures the `.c-section-head` above the block:
* `head.title`: `string` (h2 text; empty = no heading)
* `head.intro`: `string` (intro prose below h2)
* `head.srOnly`: `boolean` (visually hidden for screen readers only)
* `head.stretch`: `boolean` (`.c-section-head--stretch` full-width button on mobile)
* `head.link`: Group `{ label, url, newTab, icon }` (secondary button)

### 3.3 Listing Filters Group (`filters`)
Configures `.c-filters`:
* `filters.enabled`: `boolean`
* `filters.ariaLabel`: `string` (default: "Filter results")
* `filters.keywordParam`: `string` (default: "q")
* `filters.keywordPlaceholder`: `string` (default: "Search by keyword")
* `filters.submitLabel`: `string` (default: "Search")
* `filters.dropdowns`: Array of `{ label, param, options: [{ label, value, checked }] }`
* `filters.sortParam`: `string` (default: "sort")
* `filters.sortLabel`: `string` (default: "Sort by")
* `filters.sortOptions`: Array of `{ label, value }`
* `filters.countText`: `string` (e.g. "{count} results")
* `filters.clearLabel`: `string` (default: "Clear all")

### 3.4 Pagination Group (`pager`)
Configures `.c-pagination`:
* `pager.enabled`: `boolean`
* `pager.pageSize`: `number` (default: 12)
* `pager.param`: `string` (default: "page")
* `pager.ariaLabel`: `string` (default: "Pagination")
* `pager.prevLabel`: `string` (default: "Previous")
* `pager.nextLabel`: `string` (default: "Next")
* `pager.summary`: `string` (default: "Showing {from}–{to} of {total} results")

---

## 4. Complete Block Catalog (`oxBlocks`)

### 4.1 Hero Blocks (`src/blocks/ox/heroes.ts`)
| Block Slug | Interface Name | Key Content Fields | Proto-ox Class |
|---|---|---|---|
| `oxHero` | `OxHeroBlock` | `image` (ox-media), `title`, `lead` (oxEditor), `cta` (link), `secondary` (link), `caption` | `.c-hero` |
| `oxPageHero` | `OxPageHeroBlock` | `variant` ('full'\|'compact'\|'split'\|'stacked'), `title`, `lead`, `badge` (date/reading time), `badges` (array), `tags` (array), `image`, `caption`, `meta` (array) | `.c-page-hero` |
| `oxSplitHero` | `OxSplitHeroBlock` | `reverse` (boolean), `title`, `lead`, `image`, `cta` (link), `meta` (array) | `.c-split-hero` |

### 4.2 Content Blocks (`src/blocks/ox/content.ts`)
| Block Slug | Interface Name | Key Content Fields | Proto-ox Class |
|---|---|---|---|
| `oxRichText` | `OxRichTextBlock` | `body` (Lexical richText `oxEditor` supporting lead paragraphs, blockquotes, inline images, breakouts) | `.c-prose` |
| `oxHeading` | `OxHeadingBlock` | `text`, `level` ('h2'\|'h3'\|'h4'), `visualSize` ('h1'..'h4'), `intro`, `center` | `h2`..`h4` |
| `oxFigure` | `OxFigureBlock` | `image` (ox-media), `caption`, `credit`, `aspect` ('16:9'\|'3:2'\|'4:3') | `.c-figure` |
| `oxQuote` | `OxQuoteBlock` | `quote` (Lexical `oxInlineEditor`), `cite` (author/role), `source` | `.c-quote` |
| `oxStats` | `OxStatsBlock` | `items`: array of `{ value, label }` | `.c-stats > .c-stat` |
| `oxKeyFacts` | `OxKeyFactsBlock` | `title`, `items`: array of `{ icon, text, url }` | `.c-key-facts` |
| `oxNotice` | `OxNoticeBlock` | `type` ('info'\|'alert'), `title`, `body` (oxEditor), `dismissible` | `.c-notice` |
| `oxVideo` | `OxVideoBlock` | `video` (upload), `poster` (upload), `youtubeId`, `title`, `caption` | `.c-video` |
| `oxTable` | `OxTableBlock` | `caption`, `headers`: array of `{ label }`, `rows`: array of `{ cells }`, `striped` | `.c-table` |
| `oxTextSplit` | `OxTextSplitBlock` | `title` (4 cols), `body` (8 cols, oxEditor), `buttons` (array) | `.c-text-split` |
| `oxFeature` | `OxFeatureBlock` | `image`, `reverse`, `title`, `body` (oxEditor), `contact` (array), `cta` (link) | `.c-feature` |
| `oxCtaBand` | `OxCtaBandBlock` | `title`, `text` (oxEditor), `buttons`: array of `{ label, url, style }` | `.c-cta-band` |
| `oxSearchBand` | `OxSearchBandBlock` | `title`, `intro`, `actionUrl`, `placeholder`, `quickLinks` (array) | `.c-search-band` |
| `oxMap` | `OxMapBlock` | `embedUrl`, `address`, `link` (view map button) | `.c-map` |

### 4.3 Lists & Listing Blocks (`src/blocks/ox/lists.ts`)
| Block Slug | Interface Name | Key Content Fields | Proto-ox Class |
|---|---|---|---|
| `oxTiles` | `OxTilesBlock` | `items`: array of `{ image, title, url, count }` | `.c-tiles > .c-tile` |
| `oxCardGrid` | `OxCardGridBlock` | `source` ('manual'\|'news'\|'events'), `columns` (2\|3\|4), `items`: array of `{ image, title, text, url, badge, tags }`, `filters`, `pager` | `.c-card-grid > .c-card` |
| `oxCarousel` | `OxCarouselBlock` | `items`: array of `{ image, title, lead, link }`, `autoplay`, `interval` | `.c-carousel` |
| `oxLinkGrid` | `OxLinkGridBlock` | `columns` (2\|3), `items`: array of `{ title, url, description, icon }` | `.c-link-grid` |
| `oxLinkList` | `OxLinkListBlock` | `style` ('bullet'\|'chevron'\|'bordered'), `items`: array of `{ label, url, description }` | `.c-link-list` |
| `oxNewsList` | `OxNewsListBlock` | `source` ('collection'\|'manual'), `featuredFirst`, `limit`, `items` (manual array), `filters`, `pager` | `.c-news-list > .c-news-item` |
| `oxEventList` | `OxEventListBlock` | `source` ('collection'\|'manual'), `limit`, `items` (manual array with date, time, location), `filters`, `pager` | `.c-event-list > .c-event` |
| `oxSearchResults` | `OxSearchResultsBlock`| `param`, `query`, `results`: array of `{ url, title, excerpt }`, `filters`, `pager` | `.c-search-results` |
| `oxAzIndex` | `OxAzIndexBlock` | `stickyBar`, `sections`: array of `{ letter, items: [{ label, url }] }` | `.c-az` |
| `oxGallery` | `OxGalleryBlock` | `columns` (2\|3\|4), `items`: array of `{ thumbnail, fullImage, caption, wide }` | `.c-gallery` (with lightbox) |
| `oxContactCards` | `OxContactCardsBlock` | `items`: array of `{ name, role, email, phone, location, avatar }` | `.c-contact-cards` |
| `oxProfile` | `OxProfileBlock` | `name`, `role`, `department`, `image`, `bio` (oxEditor), `contact` (array), `links` (array) | `.c-profile` |

### 4.4 Interactive & Form Blocks (`src/blocks/ox/interactive.ts`)
| Block Slug | Interface Name | Key Content Fields | Proto-ox Class |
|---|---|---|---|
| `oxAccordion` | `OxAccordionBlock` | `title` (h2 intro), `intro` (oxEditor), `showExpandAll` (boolean), `items`: array of `{ heading, content (oxEditor), openByDefault }` | `.c-accordion-block` + `.c-accordion` |
| `oxTabs` | `OxTabsBlock` | `ariaLabel`, `items`: array of `{ label, icon, content (oxEditor) }` | `.c-tabs` |
| `oxContactForm` | `OxContactFormBlock` | `intro` (oxEditor), `action`, `method`, `fields`: array of `{ name, label, fieldType, required, halfWidth, placeholder, hint, options }`, `submitLabel`, `submitIcon`, `showReset`, `resetLabel`, `successMessage`, `errorMessage` | `.c-form` |
| `oxSidenav` | `OxSidenavBlock` | `sectionTitle`, `sectionUrl`, `mobileToggle`, `navItems`: array of `{ label, url, isCurrent, subItems: [{ label, url, isCurrent }] }`, `showToc`, `tocTitle`, `tocItems`: array of `{ label, url }` | `.c-sidenav` + `.c-toc` |

---

## 5. Rendering & Consumption Guidelines for Phase 2

1. **Detecting the Active Template**:
   ```ts
   import { getPayload } from 'payload'
   import config from '@payload-config'

   const payload = await getPayload({ config })
   const settings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
   const isOxfordTemplate = settings.siteTemplate === 'ox'
   ```

2. **Fetching Page Content**:
   ```ts
   const collection = isOxfordTemplate ? 'ox-pages' : 'pages'
   const page = await payload.find({
     collection,
     where: { slug: { equals: slug } },
     depth: 2,
   })
   const blocks = page.docs[0]?.layout
   ```

3. **Rendering Lexical Rich Text**:
   * All Template 2 text fields use `oxEditor` / `oxInlineEditor`.
   * Never inject raw HTML strings. Use Payload's official `@payloadcms/richtext-lexical/react` component or serializer:
     ```tsx
     import { RichText } from '@payloadcms/richtext-lexical/react'
     <RichText data={block.body} className="c-prose" />
     ```

4. **Applying CSS Variables from `ox-theme-settings`**:
   * The root layout will map `ox-theme-settings` fields to CSS custom properties on `:root` or `body[data-template="ox"]`:
     * `--c-navy-950`: `oxTheme.palette?.navy950 || '#002147'`
     * `--c-azure-800`: `oxTheme.palette?.azure800 || '#1d42a6'`
     * `--c-cyan-400`: `oxTheme.palette?.cyan400 || '#26d2ff'`
     * `--surface`: `oxTheme.roles?.surfaceLight || '#e0edf9'`
     * `--heading`: `oxTheme.roles?.headingLight || '#1e3e8a'`
     * `--font-body`: based on `oxTheme.typography?.bodyFont`
     * `--font-heading`: based on `oxTheme.typography?.headingFont`
     * `--fw-heading`: `oxTheme.typography?.headingWeight || 350`

5. **Images**:
   * All Template 2 images resolve to `OX_MEDIA` (`ox-media`), stored under `/media-ox/...`.
   * Standard helper: `const imageUrl = typeof image === 'object' ? image?.url : ''`.

---

## Changelog

Schema changes made by the proto-ox importer work (`src/scripts/import-proto-ox.ts`, `npm run import:proto-ox`).
Field names in `src/blocks/ox/*.ts` remain the source of truth; regenerate types with `npm run generate:types`.

### 2026-11-08 — importer pass 1

**Data / slugs (what the importer creates)**

| proto-ox layout | Stored as |
|---|---|
| `index.html` | `ox-pages` slug `home` |
| `about/`, `research/`, `staff/`, `content-page/`, `department/`, `news/`, `events/`, `gallery/`, `careers/`, `search/`, `contact/`, `courses/`, `a-z/` | `ox-pages` slug = folder name |
| `courses/course/` | `ox-pages` slug `courses/course` |
| `people/profile/` | `ox-pages` slug `people/profile` |
| `404.html` | `ox-pages` slug `not-found` (render it for unknown URLs) |
| `news/article/` | **`news`** doc slug `expert-comment-new-wave-of-populism` (route `/news/<slug>`) |
| `events/event/` | **`events`** doc slug `annual-public-lecture-future-of-cities` (route `/events/<slug>`) |

* Internal links are root-relative CMS paths: `/`, `/about`, `/courses/course`, `/people/profile`, `/not-found`,
  `/news/expert-comment-new-wave-of-populism`, `/events/annual-public-lecture-future-of-cities`; `#anchor`, `?letter=a`,
  `mailto:`, `tel:` are kept verbatim. The footer legal link "Template index" points to `/templates` (proto-only page, not imported).
* `ox-media` holds every image the pages / header / footer use (filename-deduped; `alt` = first non-empty alt found in the
  HTML). A placeholder file reused in several places therefore has ONE alt; proto uses with `alt=""` (decorative:
  carousel slides, event media, video posters, promo, byline, search result thumbs) should still render `alt=""`
  where the component is decorative.
* Section bands: a block's `sec.band` is `sky` for proto `.s-surface`, `navy` for `.s-surface[data-theme=dark]`, else `page`.
  When one proto `<section class="l-section">` contained several components, the importer emits one block per component;
  every block after the first has `sec.flushTop = true` (it visually continues the same band). Heroes carry `sec.band = 'navy'`
  (informational only; heroes render their own markup). `sec.anchor` carries real link targets (`#news-all`, `#events-all`,
  `#job-search`, `#why-work-here`, `#vacancies`, and the `h2[id]` targets of the content-page TOC).
  `sec.padding = 'sm'` is used for the about-page course search band (proto `div.u-mt-sm.u-mb-sm`) and the course key facts
  (`.l-section--tight`).
* `sec.reveal` mirrors proto `data-reveal` / `data-reveal-stagger` on top-level components.
* Nested blocks (inside `oxColumns.main/aside`, `oxTabs.items[].blocks`, News/Events `ox.layout` columns) render WITHOUT the
  `<section class="l-section"><div class="l-container">` wrapper — only `sec.anchor` (id on a wrapper), `sec.hideOn`
  and `sec.reveal` apply. A nested `oxHeading` renders as proto's `h2.u-heading` / `h3.h5.u-heading`
  (`size` → `.h5`, `spaceAbove` → `.u-mt-lg/.u-mt-xl`).
* Prose split rule: a proto `.c-prose` becomes several nested blocks — `oxRichText` chunks (a new chunk starts at every
  `h2[id]`; that id is stored in the chunk's `sec.anchor` and the h2 stays inside the chunk) with `oxTable` / `oxQuote` /
  `oxNotice` / `oxAccordion` (`variant: plain`) / `oxVideo` blocks between them, in document order. Render consecutive
  nested blocks so they read as one `.c-prose` column (tables, quotes and notices are proto prose children).
* Lexical content uses: `oxLead` block node (`p.lead`), `oxBreakout` block node (`p.breakout`), `upload` nodes
  (`relationTo: 'ox-media'`; `fields.align` = `none` → `<figure><img><figcaption>`, `right`/`left` → `img.align-right/left`;
  `fields.caption` = figcaption text). Links are Lexical link nodes (`fields.url`, `fields.newTab`).

**New blocks** (`src/blocks/ox/layout.ts`, all part of `oxBlocks`; admin group "Template 2 · Layout")

| Block | Fields | Drives |
|---|---|---|
| `oxColumns` (`OxColumnsBlock`) | `layout`: `sidebar` (`.l-sidebar`, `<aside>` first) · `sidebarRight` (`.l-sidebar.l-sidebar--right`, main first) · `article` (`.l-grid.l-grid--gap-lg`; main `.lg-col-7`, aside `.lg-col-4.lg-col-start-9`) · `wide` (`.l-grid.l-grid--gap-lg.l-grid--row-gap-xl`; main `.lg-col-8`, aside `.lg-col-4.l-stack.l-stack--lg`) · `split` (same grid; main `.lg-col-7`, aside `.lg-col-5.l-stack.l-stack--lg`); `mainTag` `div`/`article`; `asideFirst` (`.c-info-aside--first` on the aside); `asideLabel` (aside `aria-label`); `main` + `aside` = blocks (`OX_L1`) | content-page, event detail, news article, search, contact, course, profile two-column sections |
| `oxTabs` (moved from interactive.ts; `OxTabsBlock`) | as before + `filters` (OxFilters group, rendered as `.c-filters` ABOVE `.c-tabs`), `items[].content` now optional, **`items[].blocks`** (nested blocks `OX_L2`, rendered after `content` inside `.c-tabs__panel`) | gallery (photos / videos), course tabs, profile tabs |
| `oxPanel` (`OxPanelBlock`) | `style`: `info` (`.c-info-panel`) · `panel` (`.p-panel`) · `panelRule` (`.p-panel.p-panel--rule`); `sticky` (`.c-info-panel--sticky` / `.p-sticky`); `title` (`h2.c-info-panel__title` / `h2.p-panel__title`); `facts[]` {`icon`,`label`,`value`,`datetime`} → info style: `dl.c-info-panel__facts > div.c-info-panel__fact` (icon + dt + dd, `<time>` when datetime); panel styles: `dl.p-dl`; `button` (OxLink) + `buttonStyle` (`block` = `.c-btn--primary.c-btn--block.c-btn--split`, `secondary` = `.c-btn--secondary`) + `buttonPosition` (`afterFacts` / `end`); `sections[]` (table `…_secs`) {`heading`, `level` h2/h3 (`.c-info-panel__heading`), `hideOn`, `meta[]` (`ul.c-meta`), `linksStyle` (`rules` = `ul.c-link-list.c-link-list--rules`, `textLinks` = `ul.c-link-list > li > a.c-text-link`), `links[]` {`label`,`url`,`icon`,`newTab`,`download`}, `tags[]` (`ul.c-tags`), `share[]` (`ul.c-share__list` round buttons)} — render order: title, facts, (button if `afterFacts`), sections, (button if `end`) | event "Key information", news article aside, course "Apply for this course", contact / profile / search aside panels |
| `oxShare` (`OxShareBlock`) | `title` (`h2.c-share__title`), `rule` (`.c-share--rule`), `items[]` {`icon`,`label` (aria-label),`url`} → `a.c-btn.c-btn--primary.c-btn--social` | news article "Share this story" (imported with `sec.hideOn = 'desktop'` → `.u-hide-lg-up`) |

Nesting lists (exported from `src/blocks/ox/layout.ts`): `OX_L2` = content + list + interactive blocks + `oxPanel` + `oxShare`;
`OX_L1` = `OX_L2` + `oxTabs`; `oxBodyBlocks` (index.ts) = `OX_L1` + `oxColumns` (News/Events `ox.layout`).

**Changed blocks / fields**

| Field path | Type | Purpose / proto element |
|---|---|---|
| `oxAccordion.variant` | select `block` \| `plain` | `block` = `.c-accordion-block` (intro column + items); `plain` = bare `.c-accordion.c-accordion--plain` (content page FAQ, course entry requirements) |
| `oxAccordion.itemLevel` | select `h3` \| `h4` | tag of `.c-accordion__heading` (course tab uses h4) |
| `oxContactForm.panel`, `.panelTitle` | checkbox, text | wrap the form in `.p-panel` + `h2.p-panel__title` |
| `oxContactForm.idPrefix` | text (default `cf`) | ids `cf-first`, `cf-first-err`, `cf-who-1` … |
| `oxContactForm.requiredNote` | text | `p.p-form-note` ("Fields marked * are required." — render `*` as `<span aria-hidden="true">*</span><span class="u-sr-only">with an asterisk</span>`) |
| `oxContactForm.fields[].fieldType` | + `checkboxes` (fieldset `.c-field` + `.p-checks > .c-check`), + `file` (`.c-field.p-file`, `input type=file`) | "How would you like us to reply?" / "Attach a file" |
| `oxContactForm.fields[].error` | text | `data-error` + `p.c-field__error` message |
| `oxContactForm.fields[].autocomplete`, `.rows`, `.maxLength`, `.accept`, `.emptyOption` | text / number | input attributes; `emptyOption` → `<option value="">Please select</option>` |
| `oxContactForm.fields[].linkLabel`, `.linkUrl` | text | consent checkbox label link ("I have read the **privacy notice**") |
| `oxContactForm.fields[].options[].checked` | checkbox | pre-checked checkbox-group option |
| `oxContactForm.errorTitle` | text | `.p-error-summary__title` ("There is a problem") |
| `oxContactForm.successTitle`, `.successBody` (Lexical inline), `.restartLabel` | text / richText / text | `.c-notice.p-form-success` title, text (bold reference number), `button.c-text-link[data-form-restart]` |
| `oxLinkList.items[].emInside` | checkbox | italic part inside the underline: `<span class="u-ul">{label} <em>{em}</em></span>{suffix}` (book titles); otherwise `<span class="u-ul">{label}</span> <em>{em}</em>{suffix}` |
| `oxLinkList.items[].download` | checkbox | `download` attribute |
| `oxSearchResults.manual[].badges` | OxBadges | date / reading-time badge of manual results shown as news rows |
| `oxSearchResults.noResults.preview`, `.previewBadge`, `.previewQuery` | checkbox, text, text | search page "Template variant: no results" sky band (`dl.c-badge.c-badge--accent` Template → previewBadge; panel title `{q}` = previewQuery) rendered after the section containing the results |
| OxMetaRows `label` (every `meta` / `contact` array) | text | screen-reader prefix: render `<span><span class="u-sr-only">{label} </span>{text}</span>` (course cards: "Duration: 3 years") |
| OxFilters `keywordLabel` | text | sr-only `<label>` of the keyword input (differs from placeholder) |
| OxFilters `dropdowns[].legend` | text | sr-only `<legend>` (empty = trigger label) |
| shared `oxShareArray` (`OxShareLinks`) | array {`icon`,`label`,`url`} | used by `oxShare.items` and `oxPanel.sections[].share` |
| `ox-pages.hideFeedback` | checkbox (sidebar) | hide the feedback band (set on `home` and `not-found`, as in proto) |

**DB naming fix (no data existed):** arrays that had a static `dbName` (`dd`, `opts`, `sort_opts`, `pop`, `flds`, `nav`, `sub`,
`toc`) were created by Payload as top-level tables with exactly those names and therefore shared between collections and
blocks (`opts` by both filter dropdowns and form options → insert failures). They now use `subTable('<suffix>')` from
`shared.ts` → `<parent table>_<suffix>` (e.g. `ox_pages_blocks_ox_sidenav_nav`). TS interface names are unchanged.

**News / Events template-2 fields** (`src/collections/OxNewsEventsFields.ts`, group `ox` appended to `news` and `events`)

| Field path | Type | Purpose |
|---|---|---|
| `ox.t2Only` | checkbox | Template-2 demo item — Template 1 (USF) listings should exclude `ox.t2Only = true` |
| `ox.image` | upload ox-media | stacked page-hero image (`.c-page-hero__figure`) and card / listing image |
| `ox.caption` | text | `figcaption.c-hero-caption` (info icon, `data-theme="light"`) |
| `ox.tags[]`, `ox.tagsLabel` | OxTags, text | hero `ul.c-tags.u-mt-sm[aria-label]` (Topics / Event categories) |
| `news.ox.readingTime` | text | hero / card badge "Reading time" (Published = `publishedAt`) |
| `news.ox.byline` {`image`,`name`,`role`} | group | `.c-byline` |
| `events.ox.meta[]` | OxMetaRows | hero `ul.c-meta.c-meta--inline` (calendar / clock / map-pin); empty = derive from `startDate` / `timeString` / `location` |
| `ox.layout` | blocks (`oxBodyBlocks`) | everything below the hero (article columns + aside panel, related cards / events) |

Detail page rendering (Template 2): breadcrumb (Home › News and research / Events › title) → stacked page hero
(title = `title`; intro = `excerpt` (news) / `description` (events); meta = Published + Reading-time badge, byline, tags
(news) or `ox.meta` + tags (events); image + caption) → watermark → `ox.layout` blocks → feedback → footer.

**Globals data notes**
* `ox-header.megaMenu.items[].url`: when `subItems` exist it is the drill-down level's parent link (`a.c-megamenu__parent`);
  without sub-items it is the direct link (`a.c-megamenu__top`, e.g. "Jobs and careers"). Same rule for
  `subItems[].url` + `sublinks` (level 3, e.g. Study › Undergraduate study). The menu's mobile utility list
  (`.c-megamenu__utility`) repeats `utilityLinks`.
* `ox-header.styling.sticky` is imported as `false` (proto header has no `data-sticky`).
* `ox-theme-settings.watermark.customImage` = the uploaded `watermark.svg`; palette / roles are left empty (= CSS defaults).

