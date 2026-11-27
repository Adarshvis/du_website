# DU redesign — Phase 2: home page section inventory

**Subject:** du.ac.in home page, frozen snapshot of 2026-11-24 (`proto-du/raw/home.html`)
**Purpose:** record what every section of the current home page is for, who uses it, what it
contains and how well it works, so Phase 3 (DU vs Oxford comparison) can decide, section by
section, what to keep, merge, redesign or drop.
**Status:** home page done. Other captured pages (About, News & Events, Academics, Admissions) follow
in separate files.

## How this was measured

- The offline copy (`proto-du/pages/home.html`) was rendered in headless Chrome at **1440 px**
  (desktop) and **390 px** (iPhone-size mobile). Section screenshots, including opened menus and
  panels, are in [`proto-du/sections/home/`](../../proto-du/sections/home/).
- Structure, link, heading and image counts come from parsing the raw HTML.
- Colour contrast was computed from the browser's final (computed) colours against the actual
  background, using the WCAG 2.1 formula. AA requires **4.5:1** for normal text and **3:1** for large text.
- Caveats: the Facebook and X/Twitter feeds do not load from a local file, so section 12 is judged
  from its markup, not its rendered feed. All other sections render as on the live site.

---

## 1. Page at a glance

| Measure | Value | Why it matters |
|---|---|---|
| HTML size | **751 KB** | 10–20× a typical university home page; slow on mobile data |
| Links on the page | **3,181** (89% hidden on load) | Every visitor downloads them; the visible ones are repeated (see §3) |
| Images loaded | 45 images, **12.2 MB** | 9.7 MB of that is the five hero PNGs alone |
| Page height | 5,648 px desktop / **12,319 px mobile** | About 14 phone screens |
| Headings | **233 `<h1>`**, 0 `<h2>`, 4 `<h3>`, 719 `<h6>` | Every news date number is an `<h1>`; heading outline is unusable |
| Page landmarks | No `<main>`, no skip link | Screen-reader users cannot jump to content |
| Images without useful alt text | 30 of 46 (logo included); carousel alts are "First slider", "Second slider" … | |
| Form fields without labels | 5 of 5 (search box included) | |
| Text styles failing contrast | **13 of 20 tested** (see §4) | |
| JavaScript | jQuery loaded **3×** (1.11.0, slim, 1.11.3 — 2014-era), X/Twitter widget script **6×**, AOS from an unpinned `@next` URL | |

### Where the important things sit (vertical position)

| Top task | Desktop (1440) | Mobile (390) | How it is reached |
|---|---|---|---|
| Admissions | 1,260 px (icon) / 3,594 px (CTA) | 1,497 px (icon) / 6,899 px (CTA) | 5th of 6 icons; CTA band near the bottom |
| Examinations & Results | 1,260 px (icon) | 1,497 px | 6th of 6 icons |
| Latest notices / notifications | hidden behind the hero's "i" button, or 2,512 px | 5,067 px | inside tabs, inside fixed-height scroll boxes |
| Find a college | hidden panel, or quick-link card at 940 px | 580 px | toggle in the purple bar (clipped at 1440 px, see 02) |
| Syllabi | quick-link card at 940 px | 580 px | 3 links crammed in one card |

On a phone, the first news item appears at about 2,745 px (3+ screens down); the "Latest @DU"
notices section at 5,067 px (6 screens down).

---

## 2. Section inventory

Each section lists: **what it is**, **who it serves**, **content and how often it changes**,
**behaviour**, **measured problems**, and **worth carrying forward** (raw material for Phase 3;
not a decision yet).

### 01 — Utility bar and logo/search
Screens: `01-utility-and-logo-bar-desktop.jpg`, `-mobile.jpg` · Height: 235 px desktop, 303 px mobile

- **What:** a grey strip with 11 items: "Institution of Eminence", हिंदी / English, text size
  `-A A A+`, NAAC, डीयू कुलगीत (university song), Student Grievance Redressal, Samarth@DU,
  UoD Foundation, Udhmodya Foundation and Home. Below it are the bilingual logo and a search box.
- **Serves:** everyone. The language toggle and text-size control are GIGW requirements.
- **Content:** static; changes yearly at most.
- **Problems:**
  - It wraps onto **two lines at 1440 px**.
  - On mobile, all 10 links stack vertically *above the logo*, so 303 px goes by before the menu appears.
  - "English" links to `#`.
  - The logo has no alt text.
  - The search box has no label; its placeholder "Enter your Query" is the only cue.
  - Accreditations (IoE, NAAC), tools (text size, language), services (Samarth, grievance) and
    foundations all appear as equal, ungrouped links.
- **Worth carrying forward:**
  - the language toggle and text-size control (both required by GIGW)
  - the grievance link (also expected by GIGW)
  - the bilingual logo lock-up
  - search

### 02 — Main navigation (with mega panels)
Screens: `02-main-nav-desktop.jpg`, `02b-mega-menu-about-open-desktop.jpg`,
`02c-colleges-panel-open-desktop.jpg`, `02d-mobile-menu-open-mobile.jpg`

- **What:** a purple bar with **12 top-level items and 118 links** in plain Bootstrap dropdowns.
  Dropdowns hold up to 19 links with no grouping; "Alumni" holds 1 link and "News & Events" 2.
  On the right, three toggles open full-width panels:
  - **Colleges:** 91 colleges A–Z in three columns
  - **Departments:** 80 links grouped under 16 faculties
  - **Important Links:** 76 links
- **Serves:** every audience at once. The labels follow the university's internal structure
  (Administration, Amenities, Tenders) rather than visitor tasks.
- **Content:** semi-static. **The whole menu and all three panels are repeated in the HTML of
  every page**, which is the main reason even simple pages weigh 100–210 KB.
- **Behaviour:** dropdowns fade in on hover. The panels open through
  `<a href="" data-contentDiv=…>`; an empty `href` reloads the page if the script fails. On mobile
  the menu is an accordion.
- **Problems:**
  - The bar is **217 px tall for one line of links** at 1440 px.
  - The Colleges / Departments / Important Links stack is **clipped off the right edge at
    1440 px** ("Colle…", "Dep…"). This is a layout bug.
  - Hover on dropdown items uses `#d15eff`, which is low contrast.
  - In the mobile menu, collapsed items are dimmed to faint lavender on purple.
  - "Tenders" is a top-level item on the main home page.
- **Worth carrying forward:**
  - The **A–Z colleges directory** and the **departments-by-faculty directory** hold valuable
    DU-specific content that deserves its own pages rather than hidden panels.
  - The "About DU" link set is a good source for an About section.

### 03 — Hero carousel (with news pop-up)
Screens: `03-hero-carousel-desktop.jpg`, `-mobile.jpg`, `03b-hero-news-popup-open-desktop.jpg`
· Height: 422 px desktop, **108 px mobile**

- **What:** five auto-rotating slides (convocation, a conference, a placement drive, a Hindi
  seminar, a cyber-safety campaign). A caption with a link sits on each slide.
  - Two slides link to YouTube live streams, one to another site and two to news items.
  - An "i" button opens a white **news box over the hero**. It has tabs for Latest News
    (10), Press Release (9), Events (74) and Notifications (140).
- **Serves:** visitors and press, with "what's happening" content.
- **Content:** changes weekly to monthly. Each slide is a designed poster.
- **Problems:**
  - **The text is baked into the images** (Hindi and English). Screen readers, translation and
    search engines can't read it, and on mobile it shrinks to an unreadable 108 px strip that
    the caption mostly covers.
  - The alt text is "First slider", "Second slider" and so on.
  - The slides auto-rotate with **no pause control**, which WCAG 2.2.2 requires for movement
    lasting more than 5 s.
  - The five banners are **1.3–2.2 MB PNGs (9.7 MB in total)**.
  - The pop-up covers half the hero. Its 233 items are **duplicated** in section 08.
  - Its first row shows two items side by side and every later row one, a float bug that
    also appears in 08.
  - Item text uses the low-contrast violet.
- **Worth carrying forward:** a featured story with a link. The "Latest / Press / Events /
  Notifications" categories are real DU needs.

### 04 — Scrolling ticker
Screen: `04-marquee-ticker-desktop.jpg` · Height: 34 px

- **What:** a `<marquee>` with six links: 103rd Annual Convocation, Anti-Ragging, the
  #YeDesHaiMera campaign, DU Highlights 2025, "NAAC A++" (coloured with a `<font>` tag) and
  Refund of Fee 2026-27.
- **Serves:** urgent or time-bound notices.
- **Problems:**
  - `<marquee>` is a deprecated element.
  - It pauses only on mouse hover, never for keyboard or touch users (WCAG 2.2.2).
  - It mixes priorities: a fee refund notice next to a campaign hashtag.
- **Worth carrying forward:** a place for **urgent notices** (fee deadlines, anti-ragging), shown
  as a static, dismissible alert instead.

### 05 — Quick-link cards
Screen: `05-quick-link-cards-desktop.jpg` · Height: 320 px desktop, 918 px mobile

- **What:** four white cards with line icons:
  1. "16 Faculties → 86 Departments → 91 Colleges →" (statistics used as links)
  2. Public Self Disclosure
  3. NEP: PGCF 2024 Syllabi, NEP: UGCF 2022 Syllabi, Academic Bank of Credits (three links in one card)
  4. राजभाषा प्रकोष्ठ, with the Hindi *word of the day* ("उत्पादकता - Productivity")
- **Serves:** a mix: current students (syllabi, ABC), compliance (Public Self Disclosure) and
  official-language duties (Rajbhasha).
- **Problems:**
  - The four cards serve unrelated purposes.
  - Card 3 is crammed and taller than the others.
  - The statistics are shown as links instead of facts.
- **Worth carrying forward:**
  - the **scale facts** (16 / 86 / 91, a strong DU story)
  - the **syllabi links**
  - the **Rajbhasha word of the day**, distinctive DU and bilingual identity

### 06 — Icon shortcuts
Screen: `06-icon-shortcuts-desktop.jpg` · Height: 371 px desktop, **1,120 px mobile**

- **What:** six large purple icons: DU Short Movie, Glimpses, DU Centenary, Work with DU, Study
  at DU (Admissions 2026-27) and Examination & Results.
- **Serves:** prospective students, current students and job seekers. These are the page's
  **most important tasks**.
- **Problems:**
  - **Admissions and Exams get the same weight as "Short Movie"** and sit in positions 5 and 6.
  - On mobile, each icon takes its own row: 1,120 px.
- **Worth carrying forward:** Study at DU, Examination & Results and Work with DU, which belong
  in a prominent audience or top-task area.

### 07 — Activities tabs
Screen: `07-activities-tabs-desktop.jpg` · Height: 768 px desktop, 2,209 px mobile

- **What:** tabs for Recent Activities, New Initiatives, Awards and Global Linkages, each with
  four cards (image, title, date) and a "View All" button. Two more panes (`pills-study`,
  `pills-work`) exist in the HTML but have no visible tab.
- **Serves:** visitors, press and rankings bodies (reputation content).
- **Content:** changes weekly.
- **Problems:**
  - The card images are mostly **event flyers with text baked in**, letterboxed inside coloured
    frames, not photographs.
  - The *active* tab is the least readable state: **2.50:1**.
  - Dates are 2.16:1 and the "View All" button 2.95:1.
- **Worth carrying forward:** a news and stories grid (image, headline, date), which is the
  section where Oxford-style editorial cards would help most.

### 08 — Latest @DU (notices hub)
Screen: `08-latest-at-du-desktop.jpg` · Height: 717 px desktop, 1,370 px mobile

- **What:** two tab groups side by side.
  - **Left:** Spotlight (67 items), Lecture Series (10), In Media (41) and View All (67, **identical
    to Spotlight**). A hidden pane, "Exams & Results", holds **60 items from 2021–2022**.
  - **Right:** Latest (10), Press Release (9), Events (74) and Notifications (140), the **same
    lists as the hero pop-up**.
  - Each list sits in a fixed-height (280 px) box with its own scroll bar.
- **Serves:** **the most-used content on the site**: students, applicants, job seekers, staff.
- **Content:** changes daily.
- **Problems:**
  - This one section holds **about 2,400 links and 57,000 characters**, most of them hidden.
  - **Each item is split into 5 links** by malformed markup (`<a>` wrapped around block
    elements), so keyboard and screen-reader users meet each notice five times.
  - Date numbers are `<h1>` tags.
  - Scroll boxes inside the scrolling page are awkward on touch screens.
  - There's a placeholder row showing "--".
  - The same float bug as 03b appears here.
  - Inactive sidebar tabs are 2.65:1 and the active pill 2.36:1.
- **Worth carrying forward:**
  - the **date-badge notice format** (day plus month), which reads well
  - the category set: Notifications, Press Releases, Events, Lectures, In Media
  - in short, a proper **notices hub**, DU's distinctive need that Oxford's site doesn't have

### 09 — Gallery
Screen: `09-gallery-desktop.jpg` · Height: 478 px

- **What:** a small grey "DU Gallery" label, the buttons "View Entire Gallery" and "Highlights
  2025", and a three-photo carousel (alt text "First slide" and so on).
- **Problems:**
  - The label is 2.12:1 and the buttons 2.95:1.
  - The photos have text baked in, which gets cropped.
  - The large left column is mostly empty.
- **Worth carrying forward:** photography of campus and events. DU has good event photos, used
  badly here.

### 10 — Admissions call to action
Screen: `10-admission-cta-desktop.jpg` · Height: 292 px

- **What:** the kicker "Want to know more about University of Delhi?", the heading "Ready to Start
  your exciting Journey?", a line about 2026-27 registration and a button to admission.uod.ac.in.
- **Serves:** prospective students, the highest-value audience.
- **Problems:**
  - It sits at **3,594 px on desktop and 6,899 px on mobile**, far below the fold.
  - The kicker text is 1.97:1.
- **Worth carrying forward:** the call to action itself, moved much higher.

### 11 — Service tiles
Screen: `11-service-tiles-desktop.jpg` · Height: 352 px desktop, 1,074 px mobile

- **What:** four photo tiles with white captions: IT Services (DUCC), Placement Cell, HR &
  Trainings and Cyber Security. The photos are generic stock images.
- **Serves:** staff and current students.
- **Problems:** staff services get a large home-page band, and the stock photos add weight
  without adding information.
- **Worth carrying forward:** the links, which belong in a "Staff" or "Students" audience path.

### 12 — Social feeds and footer
Screen: `12-social-and-footer-desktop.jpg` · Height: 1,262 px desktop, 3,847 px mobile

- **What:**
  - **Social feeds:** four columns: a Facebook embed, an X feed (UnivofDelhi), a YouTube list
    and an X feed (CyberDost).
  - **Contact strip:** the logo, a map thumbnail, both campus addresses and social icons.
  - **Purple footer:**
    - link groups: About DU, DU Governance, Contact Us, Important Links
    - legal links: Privacy Policy, Disclaimer, Site Map
    - Hindi domain names (दिल्लीविश्वविद्यालय.विद्या.भारत)
    - "Powered by Samarth", "Maintained by DUCC" and an STQC / OWASP Top 10 2017 badge
    - **two copyright lines**, one reading "© Copyright 2020-2021"
    - a "Last Updated" stamp
    - "Supports: Firefox 2.0+, Chrome 6.0+, **Internet Explorer 8.0+**, Safari 4.0+"
- **Problems:**
  - The feeds depend on third-party widgets; the X script loads 6 times. When the widgets are
    blocked, the columns stay empty.
  - The footer headings and copyright are **1.95:1** and the addresses 2.82:1.
  - The 356 KB badge PNG displays at about 40 px.
  - The browser-support line and the copyright are years out of date.
  - The footer is nested inside the social section because of an unclosed `<div>`.
- **Worth carrying forward:**
  - both campus addresses
  - the footer link groups
  - the legal links (GIGW requires Privacy, Disclaimer and Site Map)
  - the Hindi domain names, a distinctive identity touch
  - the social icons, without the live feeds

---

## 3. Patterns across the page

1. **Too much in hidden tabs.** On first load in a desktop browser, **2,842 of 3,178 links (89%)
   are hidden** in tabs, panels, dropdowns or pop-ups. Visitors see about 336 links, while every
   visitor downloads all of them.
2. **Duplication.** The four news lists appear twice (hero pop-up and Latest @DU); Spotlight and
   View All are identical; the full menu and directories repeat on every page.
3. **Text inside images.** Hero banners, activity cards and gallery photos are posters with
   their text baked in. That is the main reason the site is inaccessible and fails on mobile.
4. **The violet accent `#d15eff` and light greys fail contrast.** The brand purple `#652b7c`
   itself is excellent (9.59:1 on white). The failures come from the accent and the greys
   (`#acb1cd`, `#abafc6`, `#8c609d` on purple).
5. **Top tasks are not prioritised.** Admissions, Exams and Notices compete with Short Movie,
   Glimpses and stock-photo tiles.
6. **Movement without control:** an auto-rotating carousel, a `<marquee>`, fade animations, and
   no pause button anywhere.
7. **Stale content on the home page:** exam notices from 2021–22, "© 2020-2021", IE 8 support,
   an OWASP 2017 badge.

## 4. Contrast measurements

| Result | Ratio | Element | Text / background |
|---|---|---|---|
| FAIL | 1.95:1 | Footer column headings, copyright, "Maintained by" | `#8c609d` on `#652b7c` |
| FAIL | 1.97:1 | Admissions call to action kicker text | `#acb1cd` on `#f9f6f9` |
| FAIL | 2.12:1 | "DU Gallery" label | `#acb1cd` on `#ffffff` |
| FAIL | 2.16:1 | Activity card date | `#abafc6` on `#ffffff` |
| FAIL | 2.36:1 | Latest @DU tab (**active**) | `#d364ff` on `#f3defa` |
| FAIL | 2.50:1 | Activities tab (**active**) | `#d365ff` on `#f8e5ff` |
| FAIL | 2.65:1 | Sidebar tab (inactive) | `#b295be` on `#ffffff` |
| FAIL | 2.82:1 | Campus address text | `#959495` on `#f9f6f9` |
| FAIL | 2.95:1 | "View All" / "View Entire Gallery" buttons | `#fdf7ff` on `#d15eff` |
| FAIL | 3.62:1 | Footer "Supports:" line | `#b295be` on `#652b7c` |
| PASS | 9.59:1 | Main nav, footer links | `#ffffff` on `#652b7c` |
| PASS | 9.59:1 | Ticker links, sidebar tab (active) | `#652b7c` on `#ffffff` |
| PASS | 6.0–7.4:1 | Utility links, card titles, news titles, search | slate/purple on white |

Conclusion for the design spec: **keep `#652b7c` as the primary colour** and replace the
`#d15eff` accent and the light greys with darker values that reach at least 4.5:1.

## 5. What Phase 3 needs to compare

The home page reduces to these component types. Each one gets a row in the DU vs Oxford
(live site) vs our ox template comparison matrix:

| # | Component type | DU source sections | DU-specific requirement |
|---|---|---|---|
| A | Utility bar (language, text size, compliance links) | 01 | GIGW: Hindi/English, text resize, grievance |
| B | Header and primary navigation | 01, 02 | 12 menus / 118 links to restructure by audience |
| C | Directory (colleges, departments, faculties) | 02 panels, 05 | 91 colleges, 86 departments, 16 faculties |
| D | Hero / featured story | 03 | bilingual captions; no text in images |
| E | Urgent alert | 04 | fee deadlines, anti-ragging |
| F | Top tasks / audience paths | 06, 10, 11 | Admissions, Exams, Work with DU, Staff services |
| G | Key facts / stats | 05 | 16 / 86 / 91, NIRF/NAAC |
| H | News and stories grid | 07 | |
| I | **Notices hub** (notifications, press, events, lectures) | 03b, 08 | daily volume of 100+ items; no Oxford equivalent |
| J | Events | 03b, 08 | |
| K | Media (gallery, video) | 06, 09 | |
| L | Social | 12 | without live third-party feeds |
| M | Footer | 12 | both campuses; GIGW legal links; Hindi domains |
| N | Bilingual / Rajbhasha elements | 01, 05, 12 | word of the day, Hindi typography |

## Files

- Screenshots: [`proto-du/sections/home/`](../../proto-du/sections/home/) (12 sections × desktop and
  mobile, plus 4 opened states)
- Full-page screenshots: [`proto-du/screenshots/`](../../proto-du/screenshots/)
- Raw HTML: [`proto-du/raw/home.html`](../../proto-du/raw/home.html)
