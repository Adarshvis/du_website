# DU redesign — home page content map (keep-all rule)

**Rule (from the project lead):** almost everything on today's du.ac.in home page stays on the
new home page. The redesign changes **presentation** (layout, grouping, typography,
accessibility, speed). It does not change **content**.

**What may change, and only this:**
1. **Duplication is shown once.** The same item appearing in two places is displayed in one
   place, with nothing lost.
2. **Broken mechanics are fixed:** text baked into images, 5 links per item, auto-moving content,
   clipped buttons, low contrast.
3. **Outdated items are flagged for DU to decide** (§3). Nothing is removed without sign-off.

Source: [01-home-inventory.md](01-home-inventory.md) (what exists),
[02-home-comparison.md](02-home-comparison.md) (how each component should look).

---

## 1. New home page order (every current item included)

| # | New section | Contains (current DU items) | Pattern | Current location |
|---|---|---|---|---|
| 1 | **Utility bar** | Institution of Eminence · NAAC · Samarth@DU · Student Grievance Redressal · डीयू कुलगीत · UoD Foundation · Udhmodya Foundation · Home · हिंदी / English · −A A A+ · *(new: skip link, screen reader access, high contrast)* | one grouped line; mobile: tools visible, links in a "Quick links" drop-down | 01 |
| 2 | **Header** | bilingual logo · search · **Colleges**, **Departments** and **Important Links** buttons (full panels kept) · Menu with **all 12 menus / 118 links** | Oxford compact header + full-screen menu | 01, 02 |
| 3 | **Highlights strip** | all ticker links: 103rd Annual Convocation · Anti-Ragging · #YeDesHaiMera · DU Highlights 2025 · NAAC A++ · Refund of Fee 2026-27 | static strip, no movement; items can expire or be flagged urgent | 04 |
| 4 | **Featured stories** | all 5 hero highlights (convocation, ICAMET conference, placement drive, Hindi seminar, Cyber सतर्कता) | 1 large featured story + 4 cards beneath, no auto-rotation | 03 |
| 5 | **Find a course + top tasks** | Study at DU / Admissions 2026-27 · Examination & Results · Work with DU · NEP PGCF 2024 Syllabi · NEP UGCF 2022 Syllabi · Academic Bank of Credits · *(new: course search)* | Oxford search band + task cards | 05, 06 |
| 6 | **Notices** | **Latest News · Press Release · Events · Notifications** (one copy instead of two) · Spotlight · Lecture Series · In Media · Examinations & Results · View all | tabs / filter chips, DU date badges, 6 items per tab, one link per item → full archive | 03b, 08 |
| 7 | **Activities** | Recent Activities · New Initiatives · Awards · Global Linkages (4 cards each) · View All | Oxford news cards with tabs | 07 |
| 8 | **DU at a glance** | 16 Faculties · 86 Departments · 91 Colleges (still linked to their pages) · *(DU may add students, NAAC A++, NIRF)* | stats band | 05 |
| 9 | **Explore DU** | Colleges A–Z · Departments by faculty · Public Self Disclosure · राजभाषा प्रकोष्ठ with **आज का शब्द** (word of the day) | cards; Rajbhasha keeps its word-of-the-day box | 02, 05 |
| 10 | **Admissions call to action** | "Want to know more about University of Delhi? / Ready to start your exciting journey? / Check the registration process for 2026-27" → Admission Website | full-width band | 10 |
| 11 | **DU in pictures and film** | DU – Short Movie · Glimpses · DU Centenary · DU Gallery photos · View Entire Gallery · Highlights 2025 | feature panel + photo strip with arrows and pause | 06, 09 |
| 12 | **Services** | IT Services (DUCC) · Placement Cell · HR & Trainings · Cyber Security | 4 image tiles, readable captions | 11 |
| 13 | **DU@Social Media** | Facebook · Posts from UnivofDelhi · YouTube (latest videos) · Posts from CyberDost | 4 columns; feeds load when scrolled into view; each always shows a link | 12 |
| 14 | **Contact strip** | logo · DU Map · North Campus address · South Campus address · social icons | one row | 12 |
| 15 | **Footer** | all 16 footer links in the same groups (About DU · DU Governance · Contact Us · Important Links) · Privacy Policy · Disclaimer · Site Map · दिल्लीविश्वविद्यालय.विद्या.भारत · दिवि.विद्या.भारत · डीयू.विद्या.भारत · © University of Delhi · Powered by Samarth · Maintained by DUCC · security-audit badge · Last Updated date · *(new GIGW links: Accessibility Statement, Help, Feedback, Terms, Hyperlink/Copyright policies)* | Oxford-style columns, readable contrast | 12 |

**Mobile:** sections 1–6 come first, so Notices sits within roughly three screens instead of six.
The page stays long because the content stays, but each section is short. Where a section has
more than about 6 items, mobile shows the first 6 with a "Show all" button, so all items remain
on the page without a 37,000 px scroll.

---

## 2. Item-by-item check

Every current item, with its new section number from §1. **Kept** = same content, new
presentation. **Merged** = shown once where it used to appear twice. **Flag** = see §3.

| Current item | Current section | New § | Status |
|---|---|---|---|
| Institution of Eminence | 01 | 1 | Kept |
| हिंदी / English | 01 | 1 | Kept ("English" currently links to `#`; to be fixed) |
| −A A A+ | 01 | 1 | Kept |
| NAAC | 01 | 1 | Kept |
| डीयू कुलगीत | 01 | 1 | Kept |
| Student Grievance Redressal | 01 | 1 (also in footer, as today) | Kept |
| Samarth@DU | 01 | 1 | Kept |
| UoD Foundation · Udhmodya Foundation | 01 | 1 | Kept |
| Home | 01 | 1 | Kept |
| Logo (Hindi + English) | 01 | 2 | Kept (gets alt text) |
| Search | 01 | 2 | Kept (gets a label) |
| 12 main menus, 118 links | 02 | 2 | Kept |
| Colleges panel (91 colleges A–Z) | 02 | 2 (panel) + 9 (card → A–Z page) | Kept |
| Departments panel (80 links by faculty) | 02 | 2 (panel) + 9 | Kept |
| Important Links panel (11 groups, 76 links) | 02 | 2 (panel) | Kept |
| Hero slides ×5 | 03 | 4 | Kept (no auto-rotation; headlines as text) |
| Hero "i" news box (Latest News / Press / Events / Notifications) | 03b | 6 | **Merged** (identical to the Latest @DU sidebar) |
| Ticker ×6 links | 04 | 3 | Kept (static) |
| 16 Faculties / 86 Departments / 91 Colleges | 05 | 8 | Kept (still links) |
| Public Self Disclosure | 05 | 9 | Kept |
| NEP PGCF 2024 Syllabi · NEP UGCF 2022 Syllabi · ABC | 05 | 5 | Kept |
| राजभाषा प्रकोष्ठ + word of the day | 05 | 9 | Kept |
| DU – Short Movie · Glimpses · DU Centenary | 06 | 11 | Kept |
| Work with DU · Study at DU (Admissions 2026-27) · Examination & Results | 06 | 5 | Kept (more prominent) |
| Recent Activities / New Initiatives / Awards / Global Linkages + View All | 07 | 7 | Kept |
| Spotlight · Lecture Series · In Media | 08 | 6 | Kept |
| View All (identical to Spotlight) | 08 | 6 | **Merged** (becomes the link to the full archive) |
| Latest / Press Release / Events / Notifications sidebar | 08 | 6 | Kept |
| Hidden "Examinations & Results" pane | 08 | 6 | Kept as a tab; **Flag** (its items are 2021–22) |
| Hidden "Study" / "Work" panes | 07 | — | **Flag** (exist in the HTML, never shown) |
| DU Gallery + View Entire Gallery + Highlights 2025 + photos | 09 | 11 | Kept |
| Admissions call to action | 10 | 10 | Kept |
| IT Services · Placement Cell · HR & Trainings · Cyber Security | 11 | 12 | Kept |
| Facebook · UnivofDelhi · YouTube · CyberDost feeds | 12 | 13 | Kept (load on scroll) |
| DU Map + both campus addresses + social icons | 12 | 14 | Kept |
| Footer link groups (16 links) | 12 | 15 | Kept |
| Hindi domain names ×3 | 12 | 15 | Kept |
| Powered by Samarth · Maintained by DUCC | 12 | 15 | Kept |
| STQC / OWASP Top 10 2017 badge | 12 | 15 | Kept; **Flag** (2017) |
| "© Copyright 2020-2021" (second copyright line) | 12 | 15 | **Flag** (duplicate and outdated) |
| "Last Updated on …" | 12 | 15 | Kept (GIGW requires it) |
| "Supports: Firefox 2.0+, Chrome 6.0+, IE 8.0+, Safari 4.0+" | 12 | 15 | **Flag** (outdated) |

Count check: 0 items dropped; 3 duplicates merged; 6 items flagged for a content decision.

---

## 3. Content decisions for DU (not design decisions)

These items are kept in the design until DU decides otherwise:

| # | Item | Issue | Suggested option |
|---|---|---|---|
| 1 | "Examinations & Results" pane | 60 items from 2021–22 | Keep the tab; DU supplies current exam notices |
| 2 | Hidden "Study" / "Work" panes | in the HTML but never visible | Confirm whether DU wants them shown (they would fit section 5) |
| 3 | Second copyright line "© Copyright 2020-2021" | duplicates "© Copyrights - University of Delhi" | One line: "© 2026 University of Delhi" |
| 4 | Browser support line (IE 8.0+ etc.) | IE 8 is long unsupported; the new site won't support it | Update to current browsers, or remove |
| 5 | OWASP Top 10 2017 badge | refers to a 2017 audit | Keep, or replace with the latest audit certificate |
| 6 | "English" link | points to `#` | Point to the English version of the current page |

---

## 4. What this means for the design (input for Phase 4)

- The page keeps 15 sections, so **visual rhythm** matters: alternating white / soft-tint
  backgrounds, consistent section headings and generous spacing (Oxford's discipline) keep a long
  page easy to scan.
- **Tabs remain** in Notices (6) and Activities (7) because the content needs them. They must be
  real, accessible tabs with high-contrast active states (DU's current active tab is 2.4:1).
- **Mobile "Show all"** keeps every item on the page while stopping sections from growing to
  thousands of pixels.
- **No moving content:** the ticker becomes a static strip, the hero stops rotating, and photo
  strips get pause and arrow controls.
- **Weight:** keeping all the content and cutting weight are compatible. Most of the 14.5 MB is
  five hero PNGs (9.7 MB) and duplicated HTML, not the content itself.
