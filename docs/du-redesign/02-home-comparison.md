# DU redesign — Phase 3: home page comparison (DU vs Oxford vs our ox template)

**Compares:** du.ac.in home page (snapshot 2026-11-24) · ox.ac.uk home page (live, 2026-11-24) ·
our Template 2 ("ox") home page on localhost.
**Builds on:** [01-home-inventory.md](01-home-inventory.md).
**Decides:** for each home page component, whether to take Oxford's pattern, keep DU's, combine
them, or design something new, with the reason. This is the document to review and sign off
before Phase 4 (design spec).

> Oxford is a reference for **layout patterns and design discipline** only. No Oxford logo,
> photos, wording or colours go into the DU site. Oxford's headline font (Tiempos) is licensed,
> so our template already uses the free Source Serif 4 instead.

---

> **Revision (2026-11-24): keep-all rule.** Direction from the project lead: **almost
> everything on today's DU home page must stay on the new home page**, including the top
> utility links. The redesign changes *presentation* (layout, grouping, readability,
> accessibility), not *content*. Decisions below that would have moved or dropped content (the
> utility links to the footer, the live social feeds, the service tiles, the gallery, the ticker
> items) are revised accordingly. Every item and its new place is listed in
> **[03-home-content-map.md](03-home-content-map.md)**, which supersedes §6 of this doc.

## 1. Verdict in brief

1. **Take Oxford's approach to page structure, type and restraint.** That means a compact header
   with a full-screen menu, one featured story instead of a carousel, course search straight
   after the hero, photo-led news cards, large readable text and a clear heading outline. Our
   ox template already implements these.
2. **Keep DU's content strengths, which Oxford does not have:**
   - the notices hub
   - the colleges and departments directory
   - the scale facts (16 / 86 / 91)
   - bilingual identity
   - the GIGW accessibility controls
3. **Design four things new**, because neither site does them well:
   - a GIGW utility bar
   - a site-wide urgent alert
   - a proper **notices hub**
   - Hindi typography and language switching
4. **Keep all of DU's content; remove only duplication.** Oxford's home page is *longer* than
   DU's (17,515 px vs 12,319 px on mobile), which shows that a long page is fine when it is well
   ordered. DU's content stays; what goes is the *duplication* (the same news lists shown twice,
   Spotlight = View All, the menu repeated in every page's HTML) and the broken markup.

---

## 2. Head-to-head measurements

All three were measured with the same script in headless Chrome at 1440 px (see the method notes
in §7).

| Measure | DU today | Oxford | Our ox template |
|---|---|---|---|
| Total download | **14.5 MB** | 1.5 MB | 2.5 MB (dev build; scripts are smaller in production) |
| Images | 12.2 MB, 0 lazy, 0 responsive | 0.65 MB, 39/48 lazy, 23 responsive | 0.03 MB (SVG placeholders), **0 lazy, 0 responsive** |
| Page height desktop / mobile | 5,648 / 12,319 px | 9,006 / 17,515 px | 8,732 / 16,777 px |
| Links (visible on load) | 2,935 (271) | 401 (104) | 142 (95) |
| Headings | 233 h1, 0 h2, 719 h6 | 1 h1, 15 h2, 44 h3 | 1 h1, 18 h2, 39 h3 |
| Skip link / `<main>` / `<header>` | no / no / no | yes / yes / yes | yes / yes / yes |
| Images missing alt | 30 of 46 | 0 of 48 | 0 of 48 |
| Unlabelled form fields | 1 of 2 | 0 of 3 | 0 of 4 |
| Moving content | 2 auto-rotating carousels, `<marquee>` | 1 carousel with arrows and dots ("Discover more"); hero is static | carousel block available |
| Body text | **14 px**, line height 21 px, column 280 px | **20 px**, line height 32 px, column 659 px | 20 px, line height 32 px, column 659 px |
| Most-used text sizes | 14, 12, 13, 16 px | 17, 25, 14, 45 px | 17, 25, 14, 45 px |
| Typefaces | Poppins only | DM Sans + Tiempos Headline (serif) | DM Sans + Source Serif 4 |
| Header height (desktop) | 452 px (utility + logo + nav) | 121 px | 121 px |
| Hero height (mobile) | 108 px | 535 px | 515 px |
| First news item (mobile) | ~2,745 px | 1,498 px | 1,478 px |
| Text failing contrast (all visible text) | 9% (39 elements) | 5% (12, mostly tool false positives) | 15% (19, all tool false positives) |

The automated contrast tool treats white text sitting on a photo as white-on-background when the
photo is a sibling element, and it also flags hidden screen-reader text. On Oxford and our
template, every flagged item is one of these false positives. The DU failures were confirmed by
hand in the inventory (§4 there): footer headings 1.95:1, active tabs 2.4:1 and so on.

---

## 3. Component matrix

**Scores:** each pattern is scored 1–5 (5 = best) on **C**larity, **F**it for DU content,
**M**obile, **A**ccessibility (WCAG/GIGW) and **E**ditor effort (5 = easy to keep up to date).
"—" means the site has no such component.
**Ox template status:** **Ready** = a block exists and only needs DU content and branding ·
**Adapt** = exists but needs DU-specific changes · **Build** = no equivalent yet.

| # | Component | DU today (C F M A E) | Oxford (C F M A E) | Ox template | Recommendation |
|---|---|---|---|---|---|
| A | Utility bar (language, text size, compliance) | 2 4 1 2 3 | — | Build | **New (DU)** |
| B | Header and primary navigation | 1 3 2 2 2 | 5 4 5 4 4 | Adapt | **Oxford pattern + DU menu content** |
| C | Directory (colleges, departments) | 3 5 2 2 3 | 4 3 4 4 4 | Ready | **Combine** |
| D | Hero / featured story | 2 3 1 1 3 | 5 4 5 4 3 | Ready | **Oxford** |
| E | Urgent alert | 2 4 2 1 4 | — | Build | **New (DU)** |
| F | Top tasks / audience paths | 2 4 1 3 3 | 5 4 4 4 4 | Ready | **Oxford pattern + DU tasks** |
| G | Key facts / stats | 2 5 2 3 4 | — | Ready | **Keep DU content, new layout** |
| H | News and stories grid | 2 4 2 2 3 | 5 4 4 4 3 | Ready | **Oxford** |
| I | Notices hub | 1 5 1 1 3 | — | Adapt | **New (DU)** |
| J | Events | 2 4 2 2 3 | 4 4 4 4 3 | Ready | **Oxford** |
| K | Media (video, gallery) | 2 3 2 1 3 | 4 3 4 4 3 | Ready | **Oxford, simplified** |
| L | Social | 2 3 1 2 2 | 5 3 5 4 5 | Ready | **Oxford** |
| M | Footer | 2 4 2 1 3 | 5 4 4 5 4 | Adapt | **Oxford structure + DU/GIGW content** |
| N | Bilingual / Rajbhasha | 3 5 3 3 3 | — | Build | **New (DU)** |

### A — Utility bar · New (DU)
- **DU:** 11 ungrouped links; wraps at 1440 px; a 303 px stack on mobile; "English" links to `#`.
  It does contain the GIGW controls (Hindi/English, text size, grievance link).
- **Oxford:** no visible utility bar; only a skip link and a hidden "supplementary navigation".
- **Decision (revised, keep-all):** a slim bar (about 40 px, one line) that keeps **all 11
  current links**, grouped so it reads cleanly:
  - **left, recognition:** Institution of Eminence · NAAC
  - **middle, services:** Samarth@DU · Student Grievance Redressal · डीयू कुलगीत ·
    UoD Foundation · Udhmodya Foundation
  - **right, tools:** Home · हिंदी / English · A− / A / A+, plus the GIGW additions skip link,
    screen reader access and high contrast
  - On mobile the tools stay visible and the other links fold into a "Quick links" drop-down,
    still one tap away, so the logo is no longer pushed 303 px down.
- **Build:** the ox header's `utilityLinks` is a link pill, not these controls, so this is a new
  component.

### B — Header and primary navigation · Oxford pattern + DU menu content
- **DU:** 452 px tall; 12 dropdowns with 118 flat links; the Colleges / Departments toggles are
  clipped at 1440 px.
- **Oxford:** 121 px tall. The bar holds the logo, three priority links (Admissions, News,
  Research), Search and **Menu**. Menu opens a full-screen overlay with large entries (10 visible
  at 1440 × 900: Admissions, News, Research, About, Giving, Events, Oxford students, Staff,
  Alumni, Careers, with more below) plus one feature promo.
- **Decision:** use Oxford's structure, rebuilt with DU's sections:
  - **Priority links:** Admissions · Notices · Colleges
  - **Overlay entries:** Admissions · Academics (courses, syllabi, faculties, departments) ·
    Colleges · Research · Students · Staff · Notices & News · Events · About DU · Alumni ·
    Libraries
  - **All 12 current menus and all 118 links are kept** (revised, keep-all): the overlay shows
    the 12 menus (Home, About DU, Academics, Courses & Syllabi, Research, Libraries, Amenities,
    Alumni, Administration, Campuses, Tenders, News & Events) with each one's links grouped
    underneath. Colleges, Departments and Important Links stay as header buttons that open their
    full panels; the clipping bug at 1440 px is fixed.
- **Adapt:** the ox header needs the bilingual DU logo, DU purple, grouped sub-links inside the
  overlay and the utility bar (A) above it.

### C — Directory (colleges, departments, faculties) · Combine
- **DU:** valuable content (91 colleges A–Z; 80 departments grouped under 16 faculties), but hidden
  behind toggles that are clipped at 1440 px.
- **Oxford:** the home page has photo cards ("Colleges", "Divisions and departments",
  "Libraries", "Jobs") leading to full directory pages.
- **Decision:** Oxford-style "Explore DU" cards on the home page, linking to **dedicated A–Z
  directory pages** built from DU's data, with filters (campus, college type, faculty) and a
  search box.
- **Ready:** `oxCardGrid` for the cards and `oxAzIndex` for the pages. Phase 5 will need
  Colleges / Departments collections so the data is not hard-coded.

### D — Hero / featured story · Oxford
- **DU:** five auto-rotating posters with text baked into the images, 9.7 MB in total; 108 px tall
  on mobile; alt text "First slider"; no pause control.
- **Oxford:** one story with a real photograph and a live HTML headline: date and reading-time
  chip, serif headline, one-line summary and a single button. It doesn't rotate.
- **Decision (revised, keep-all):** all five current highlights stay. The first is the large
  featured story in Oxford's style; the other four appear as a row of smaller cards directly
  under it, all visible at once with no rotation. If DU prefers rotation, use an accessible
  carousel with a visible pause button and arrows. **Rule for editors:** no text inside hero
  images; the headline is typed into the CMS, which makes it bilingual-ready, readable on mobile
  and accessible. This depends on DU supplying real photography, a content task to start now.
- **Ready:** `oxHero`.

### E — Urgent alert · New (DU)
- **DU:** a `<marquee>` mixing a fee refund notice with a campaign hashtag; it pauses only on
  mouse hover.
- **Oxford:** nothing comparable on the home page.
- **Decision (revised, keep-all):** a static "Highlights" strip under the header that shows
  **all of the ticker's links** (currently six) side by side, wrapping onto a second line or
  scrolling sideways by touch on mobile, but never moving by itself. Each item can carry an
  expiry date, and an item can be flagged *urgent* to appear in a stronger colour.
- **Build:** `oxNotice` is an in-page block. A site-wide alert global with expiry dates is needed;
  Template 1's `Alerts` global is a model.

### F — Top tasks / audience paths · Oxford pattern + DU tasks
- **DU:** Admissions and Exams are icons 5 and 6 of 6, at the same weight as "Short Movie"; the
  admissions call to action sits at 6,899 px on mobile.
- **Oxford:** immediately after the hero comes a **course search band** (Undergraduate / Graduate
  plus a search field), then three large audience cards (Undergraduate, Graduate, Lifelong
  learning).
- **Decision:** directly under the hero:
  - **"Find a course"** search, scoped to UG / PG / PhD, leading to courses and syllabi
  - **six top-task cards:** Admissions 2026-27 · Examinations & Results · Notices & Circulars ·
    Find a College · Syllabi (NEP UGCF / PGCF) · Work with DU
- **Ready:** `oxSearchBand` + `oxCardGrid` / `oxTiles`.

### G — Key facts / stats · Keep DU content, new layout
- **DU:** "16 Faculties → 86 Departments → 91 Colleges →" crammed into one card as links.
- **Oxford:** no stats strip on its home page; its "Oxford Excellence" section tells a campaign
  story instead.
- **Decision:** a clean statistics band. DU's scale is a real differentiator: **est. 1922 · 16
  faculties · 86 departments · 91 colleges · 7+ lakh students · NAAC A++ · NIRF rank** (DU to
  confirm current figures). These are plain facts, not links.
- **Ready:** `oxStats`.

### H — News and stories grid · Oxford
- **DU:** tabbed cards whose images are event flyers letterboxed in coloured frames; the active
  tab is 2.50:1.
- **Oxford:** four cards with a photo, a date and reading-time chip, a serif headline, topic tags
  and "View all news".
- **Decision:** the Oxford card grid, filled automatically from News. When a story has no
  photograph, show a **branded placeholder, not the flyer**; the flyer goes inside the article.
- **Ready:** `oxCardGrid` with automatic news source.

### I — Notices hub · New (DU)
- **DU:** the most-used content on the site, presented worst:
  - 233 items duplicated in two places
  - every item split into 5 links
  - fixed-height scroll boxes inside tabs
  - 2021–22 exam notices still on the home page
- **Oxford:** no equivalent. It publishes little administrative traffic on its home page, so there
  is nothing to copy.
- **Decision (DU-specific design):**
  - A "Notices" section placed **high on the page** (target: within two screens on mobile).
  - Category filter chips: *All · Admissions · Examinations · Recruitment · Academic · Press
    releases · Tenders*.
  - The latest 6 items, each showing **DU's date badge** (day + month, the one DU element that
    already works), a category label, the title as **one link**, and a PDF marker when the notice
    is a document.
  - "View all notices" leads to an **archive page** with search, category and date filters and
    pagination.
  - Notices older than a set age (say 90 days) drop off the home page automatically.
- **Adapt:** `oxNewsList` (row layout with automatic category filtering) and `oxTabs` cover the
  display. Still needed: a Notices content type (category, PDF attachment, expiry) and the
  archive page.

### J — Events · Oxford
- **DU:** 74 events hidden in a tab.
- **Oxford:** events appear as a feature ("Short courses and events…") and on their own events
  page.
- **Decision:** a small "Upcoming events" row (3–4 items with a date block) on the home page;
  full listing on the Events page.
- **Ready:** `oxEventList`.

### K — Media (video, gallery) · Oxford, simplified
- **DU:** "Short Movie" and "Glimpses" icons, plus a gallery carousel whose label is 2.12:1.
- **Oxford:** a manual "Discover more" carousel (podcasts, video) and image-plus-text feature
  panels.
- **Decision (revised, keep-all):** keep all of it: DU – Short Movie, Glimpses, DU Centenary,
  DU Gallery (View Entire Gallery, Highlights 2025) and the gallery photos. They are presented as
  one "DU in pictures and film" section: a feature panel for the film or centenary, plus a photo
  strip with arrows, a pause control and real alt text.
- **Ready:** `oxFeature` / `oxTextSplit`.

### L — Social · Oxford
- **DU:** four live third-party feeds (Facebook, two X feeds, YouTube), empty whenever blocked; the
  X script loads 6 times.
- **Oxford:** a "Connect with us" row of icons in the footer.
- **Decision (revised, keep-all):** keep the "DU@Social Media" section with all four columns
  (Facebook, UnivofDelhi posts, YouTube, CyberDost posts), but load the live feeds **only when
  that section scrolls into view** (or on a "Load posts" click). Each column always shows a
  plain link to the account, so it is never an empty box. The X script loads once, not six times.
  The social icons stay in the footer as well.

### M — Footer · Oxford structure + DU/GIGW content
- **DU:** footer headings 1.95:1; two copyright lines (one "2020-2021"); "Supports IE 8.0+".
  Strengths worth keeping: both campus addresses, the Hindi domain names, the GIGW legal links and
  the last-updated date.
- **Oxford:** three clear columns (*Information about · Information for · Quick links*), a
  social icon row and a single copyright line; includes an accessibility statement and cookie
  settings.
- **Decision:** Oxford's three-column structure, with *Information for* listing audiences
  (prospective students, current students, staff, alumni, media, visitors) plus DU content:
  - North and South Campus addresses
  - **GIGW-mandated links:** Website Policies, Accessibility Statement, Help, Feedback, Sitemap,
    Terms of Use, Privacy, Copyright and Hyperlinking policies
  - the **last updated** date (also a GIGW requirement)
  - the Hindi domain names
  - "Maintained by DUCC", "Powered by Samarth" and the security-audit badge
  - **all 16 current footer links** (About DU, University Handbooks, Courses Offered, Alumni,
    Administration, Committees, Guidelines & Notifications, Rules & Policies, Locate Colleges,
    Telephone Directory, Student Grievance Redressal, Ministry of Education, UGC, Privacy Policy,
    Disclaimer, Site Map …) kept under the three column headings
- **Adapt:** `OxFooter` global.

### N — Bilingual / Rajbhasha · New (DU)
- **DU:** a हिंदी link to a separate `/hi/` site, the Hindi word of the day, Hindi domains and a
  bilingual logo.
- **Oxford:** English only.
- **Decision:**
  - a language switch that keeps the visitor on the **equivalent page**
  - a font pairing with full Devanagari support, chosen and tested in Phase 4 (e.g. a Devanagari
    companion to DM Sans plus a Devanagari serif for headings)
  - the word of the day kept as a small, tasteful element (in the footer, or the About section)
- **Build:** the ox template has no language or Devanagari handling.

---

## 4. What not to copy from Oxford

| Oxford element | Why not for DU |
|---|---|
| Dropping administrative content from the home page | DU keeps all of its current home-page content (keep-all rule); the order puts top tasks first |
| Navy / cyan colour scheme | DU keeps its purple `#652b7c`; only the *discipline* of one brand colour, neutrals and one accessible accent transfers |
| Tiempos Headline font | Licensed; our template already substitutes Source Serif 4, and Hindi needs its own pairing |
| Campaign-led sections ("Oxford Excellence", "Spotlight on COP31") | DU's own sections already fill the page; adding Oxford-style campaigns would push notices down |
| No notices or alerts on the home page | Fine for Oxford, wrong for DU's daily notice volume |
| "Discover more" carousel | Carousels hide content; use one feature panel |

## 5. Gaps in our ox template (input for Phase 5)

| Gap | Needed for |
|---|---|
| GIGW utility bar (language, text size, contrast, screen-reader page) | A |
| Site-wide alert global with expiry | E |
| Notices content type (category, PDF, expiry) + archive page with filters | I |
| Colleges / Departments / Faculties collections feeding `oxAzIndex` | C |
| Language switching + Devanagari fonts | N |
| Lazy-loaded and responsive images (`loading="lazy"`, `srcset` from Payload image sizes) | performance on all sections |
| GIGW footer fields (policy links, last-updated) | M |
| DU purple theme, bilingual logo, accessible accent colour | all |

## 6. Draft home page order (superseded)

> **Superseded by [03-home-content-map.md](03-home-content-map.md)**, which keeps every current
> home-page item. The table below is kept only as a record of the first proposal.

| Order | Section | Component | Notes |
|---|---|---|---|
| 1 | Utility bar | A | GIGW controls only |
| 2 | Header | B | Admissions · Notices · Colleges · Search · Menu |
| 3 | Urgent alert (only when active) | E | at most three items, expiring |
| 4 | Featured story | D | one story, real photo, typed headline |
| 5 | Find a course + top tasks | F | search plus six task cards |
| 6 | **Notices** | I | latest 6 with filter chips → archive |
| 7 | Latest news | H | four cards → news page |
| 8 | DU at a glance | G | stats band |
| 9 | Explore DU | C | Colleges · Departments · Libraries · Jobs cards |
| 10 | Upcoming events | J | 3–4 items |
| 11 | Feature | K | centenary / film / highlights, one panel |
| 12 | Footer | M + L + N | three columns, GIGW links, campuses, social icons |

Mobile target: Notices visible within about two screens (around 1,700 px); total height well
under DU's current 12,319 px.

## 7. Method and limitations

- **DU:** offline snapshot `proto-du/pages/home.html` (captured 2026-11-24), rendered locally.
- **Oxford:** live `https://www.ox.ac.uk/` on 2026-11-24. Its Cloudflare protection returned
  **403 to automated image requests**, so several Oxford section screenshots show grey
  placeholders where photos should be. Layout, text and measurements are unaffected; the size of
  Oxford's photos is measured from the transfer log, not the screenshots. The mobile capture used a
  390 px desktop window, because a mobile user-agent triggered the bot check.
- **Ox template:** `http://localhost:3000/` with Site Settings temporarily set to Template 2 (set back
  to Template 1 afterwards), running in dev mode, so script sizes are larger than production.
- **Scores** are judgements made against the measurements and screenshots in this doc and the
  inventory; they are meant to be challenged in review.

## Screenshots

| Source | Folder |
|---|---|
| DU sections | [`proto-du/sections/home/`](../../proto-du/sections/home/) |
| Oxford sections | [`reference/oxford-live-2026-11/sections/`](../../reference/oxford-live-2026-11/sections/) |
| Our ox template sections | [`docs/du-redesign/screens/ox-template-home/`](screens/ox-template-home/) |
