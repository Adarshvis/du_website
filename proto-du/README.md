# proto-du: frozen snapshot of du.ac.in

Reference material for the DU redesign (Phase 1 of the plan: capture → section inventory →
DU vs Oxford comparison → design spec → build the `du` template). **Not imported into the CMS.**

- **Captured:** 2026-11-24 (exact timestamp in `manifest.json`)
- **Re-capture:** `npm run capture:du` (overwrites in place; the live site changes daily, so
  re-capturing changes the baseline — do it deliberately)
- **View offline:** open any file in `pages/` directly in a browser

## Folders

| Folder | Contents |
|---|---|
| `raw/` | HTML exactly as served by du.ac.in. Use this for analysis (markup, classes, headings). |
| `pages/` | Same HTML, made viewable offline: `<base>` removed, same-site CSS/JS/images/fonts pointed at `assets/`, links between captured pages point at each other, all other links go to the live site. |
| `assets/` | Mirrored same-site files, original folder structure kept (`assets/www.du.ac.in/uploads/...`, `assets/admission.uod.ac.in/...`). |
| `screenshots/` | Full-page JPEGs of `pages/`, desktop 1440 px and mobile 390 px (iPhone UA). Pages over 15,000 px are split into `-partN`. |
| `manifest.json` | Per-page stats (bytes, links, images, scripts, stylesheets) and failed downloads. |

## Pages

| Group | File | Live URL | Height desktop / mobile |
|---|---|---|---|
| Home | `home` | https://www.du.ac.in/ | 5,648 / 12,319 px |
| About DU | `about-du` | `index.php?page=About-DU` | 4,079 / 8,667 |
| About DU | `about-du-overview` | `index.php?page=about-du-2` | 4,030 / 8,474 |
| News & Events | `news` | `index.php?page=news` | 2,759 / 5,214 |
| News & Events | `news-article` | `index.php?mact=News,cntnt01,detail,0&cntnt01articleid=17805&cntnt01returnid=219` | 2,627 / 5,782 |
| News & Events | `events` | `index.php?page=events` | 2,491 / 4,814 |
| News & Events | `notice-board` | `index.php?page=notice-board-view-all` | 2,837 / 5,514 |
| Academics | `courses-syllabi` | `index.php?page=syllabi` | 2,651 / 5,733 |
| Academics | `colleges` | `index.php?page=colleges-2` | 4,587 / 10,291 |
| Academics | `faculties` | `index.php?page=faculties` | 2,730 / 7,556 |
| Academics | `departments` | `index.php?page=departments-2` | 14,514 / 37,811 |
| Admissions | `study-at-du` | `index.php?page=study-at-du` | 5,055 / 9,880 |
| Admissions | `admission-portal` | https://admission.uod.ac.in/ (separate site) | 8,056 / 8,722 |

## Known gaps in the offline copy

- **Third-party widgets** (Facebook, X/Twitter feeds, Google Tag Manager, YouTube) load from the
  internet and some do not render from `file://`, so the "DU@Social Media" boxes look empty offline.
- **`notice-board` images stay remote.** That page eagerly loads ~480 news thumbnails (~100 MB,
  no lazy loading), so its `<img>` tags point at the live site instead of being mirrored.
- `https://www.du.ac.in/next.png` returns 404 on the live site too.
- Upload filenames longer than 80 characters are shortened to `prefix-<hash>.ext` (DU has
  filenames over 200 characters, which break Windows' 260-character path limit).

## Facts noticed during capture (feed into Phase 2)

- Raw HTML weight: home 751 KB, notice board 719 KB, news 626 KB; even simple pages are
  100–210 KB because the full mega-menu and college/department panels repeat on every page.
- Hero banners are 1.8–2.2 MB PNGs (`uploads/images/*Banner*.png`).
- The notice board loads ~100 MB of images on one page view.
- Mobile pages are 2–2.6× taller than desktop; departments is 37,811 px tall on a phone.
