# DU redesign — header refinement: references and two variants

**Direction (24 Nov 2026):** the current du.ac.in header is "almost good" and needs refinement,
not replacement. Study reference sites first, then discuss the rest of the site.

## References (captured 24 Nov 2026, 1440 px)

Screens: [`reference/header-refs-2026-11/`](../../reference/header-refs-2026-11/) (desktop, mobile,
scrolled).

| Site | Header structure | Height | Pattern worth borrowing |
|---|---|---|---|
| cambrilearn.com | thin dark utility bar → white row: logo + 6 menus + one CTA button (sticky) | 133 px | thin, quiet utility bar; one call-to-action button |
| lapl.org | alert bar → utility row of **dropdown buttons** (Quick Links ▾, Library Card ▾, Languages ▾) + two **prominent search buttons** → logo + 6 large menus | 254 px | group many secondary links into "Quick links ▾"; language control; prominent search; alert bar for urgent notices |
| ztbaseball.com | logo spans both rows; utility + tabbed nav stacked beside it; CTA right | 123 px | a logo spanning two rows saves height |
| re-cycle.org | bright utility bar (phone, email, socials) → nav over hero photo, two CTAs | 207 px | colour-blocked utility bar; brand-colour CTAs |
| si.edu | **not captured**: Cloudflare returned 403 to automated access | – | (screenshot needed) |
| **du.ac.in today** | utility (11 links) → logo row → purple nav (12 menus + 3 panels) | **452 px** | – |

### Where DU's current header falls short of these
1. **Utility row is 112 px** with "Institution of Eminence" in a large font competing with the logo,
   a 🔗 icon on every link, and two lines at 1440 px. The references use 40–60 px of small text.
2. **The logo row is mostly empty**; search is small and far right. References fill this row with
   search and a call to action.
3. **The purple nav is 217 px tall for one line**, and Colleges / Departments / Important Links are
   clipped at 1440 px. References use 50–60 px.
4. **No clear call to action.** References all have one (Book a call, Join a team, Donate). For DU:
   **Admissions 2026-27**.

## Two refined variants (same three rows, every link kept)

Page: [`header/index.html`](header/index.html) · Screens:
[`screens/header-study-desktop.jpg`](screens/header-study-desktop.jpg),
[`-mobile-a`](screens/header-study-mobile-a.jpg), [`-mobile-b`](screens/header-study-mobile-b.jpg)

| | Variant A: refined as-is | Variant B: LAPL-style |
|---|---|---|
| Utility row (40 px) | light lavender; **Institution of Eminence · NAAC** (bold) │ all 5 service links visible │ Home · हिंदी/English pill · A− A A+ | dark purple; IoE · NAAC in gold │ **Quick links ▾** holds the 5 service links │ same tools |
| Logo row (96 px) | logo │ **Colleges ▾ · Departments ▾ · Important Links ▾** (moved up from the clipped spot) · wider labelled search · **Admissions 2026-27** gold button | same |
| Nav row (52 px) | all **12 menus on one line**, white 15 px, gold underline for the current page and hover | same |
| Total height | **188 px** (DU today 452 px) | **188 px** |
| Mobile | logo + Search + Menu; tools on one line; quick links behind a toggle | same |

Checked at 1440 px: no horizontal overflow, all 12 menus fit, utility on one 40 px line.

## Decision (24 Nov 2026) and build

- **Variant B with a light utility row:** Institution of Eminence · NAAC │ **Quick links ▾** (Samarth@DU,
  Student Grievance Redressal, डीयू कुलगीत, UoD Foundation, Udhmodya Foundation) │ Home · Screen reader
  access · हिंदी/English · A− A A+ · Contrast.
- **"Admissions 2026-27"** stays as the call-to-action button.
- **The purple menu bar stays fixed while scrolling.** Three behaviours are built into the mock-up; choose
  with `?sticky=` in the address:

| `?sticky=` | Behaviour | Notes |
|---|---|---|
| `compact` (**default, recommended**) | bar stays at top; once stuck it gains the DU emblem (replacing "Home"), search and Admissions | essentials always one click away |
| `plain` | bar stays at top, unchanged | simplest |
| `smart` | as compact, but hides while scrolling down and reappears on scrolling up | most reading space, best on phones |

- **Mobile:** the purple bar becomes Menu · Search · Admissions 2026-27 and stays fixed; Menu opens
  Colleges, Departments and Important Links first, then all 12 menus.
- Built into the main mock-up ([`mockup/index.html`](mockup/index.html)). Header total **188 px** at
  1440 px (DU today 452 px); all 12 menus on one line, both normally and when stuck.
- **Tested** (18 automated checks): sizes; one-line fit; all three sticky modes; dropdowns (click,
  hover, Esc, the right-most one stays on screen); the Colleges panel below the bar; Quick links; and the
  1024 and 390 px layouts with the Menu overlay. Two bugs were found and fixed while testing: a hover-then-click
  that closed the dropdown immediately, and the Admissions button inheriting the admissions banner's
  dark styling because of a shared class name.

## Questions for discussion (answered above)
1. Variant A or B (all utility links visible, or grouped)?
2. Utility row light (A) or dark (B)?
3. Is "Admissions 2026-27" the right call to action, or should it rotate with the season
   (admissions, results, convocation)?
4. Should the purple nav row stay visible (sticky) when scrolling, as CambriLearn's header does?
