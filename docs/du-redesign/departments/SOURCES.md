# Departments & Centres: sources

Data for the Departments page (`/departments`) and the Centres & Institutes page (`/centersinstitutes`).

## Where the data comes from

| Data | Source | Saved as |
|---|---|---|
| Departments, faculty groups, phone, email, website, DU page | [du.ac.in › Departments](https://www.du.ac.in/index.php?page=departments-2), fetched 10 Dec 2026 | `sources/du-departments-2.html` |
| Centres & institutes, website, DU page | [du.ac.in › Centers/Institutes](https://www.du.ac.in/index.php?page=centersinstitutes), fetched 10 Dec 2026 | `sources/du-centersinstitutes.html` |
| Faculties (for reference) | [du.ac.in › Faculties](https://www.du.ac.in/index.php?page=faculties) | `sources/du-faculties.html` |
| Which department / centre runs each PG programme | 2026-27 PG Bulletin of Information (two-year), the "Offered by" seat table under each "For admission to …" section | `../programmes/bulletins/pg-two-year-2026-27.txt` |
| Ph.D. programmes | 2026-27 Ph.D. Bulletin (revised); each Ph.D. entry is named after its department | `../programmes/programmes.json` |
| Pages that exist on the Template 5 site | Department and centre links on the beta site's `/departments` and `/centersinstitutes` pages, 10 Dec 2026 | `sources/beta-department-slugs.txt`, `sources/beta-centre-slugs.txt` |

## How programmes are placed

- Only **exact** matches between the bulletin's "Offered by" name and DU's department name are used. There is no fuzzy matching: an earlier fuzzy pass put M.A. Economics under Finance & Business Economics, so it was dropped.
- Spelling differences between the bulletin and DU's list are mapped by hand in `build-departments.mjs` (`HEADING`, `SPELL`, `NOTABLE`, `PHD`). Each mapping comes from the bulletin text.
- Centres: the four centres that run programmes are listed in `build-centres.mjs` (`RUNS`), each confirmed against the bulletin's "Offered by" table:
  - Centre for Hindu Studies
  - Cluster Innovation Centre (CIC)
  - Dr. B.R. Ambedkar Center for Biomedical Research (ACBR)
  - Institute of Informatics & Communication (IIC)

**Result:** 82 departments in 15 groups. The Faculty of Open Learning (SOL) group is left off the page, because SOL is out of scope. 57 departments run at least one PG or Ph.D. programme, and 125 of 141 programmes are placed in a department.

### Programmes not in any department (shown honestly, not guessed)

- **Run by a college, not a department:**
  - Lady Irwin College: M.Sc. Food & Nutrition, Resource Management & Design Application, Human Development & Childhood Studies, Development Communication & Extension, and B.Ed. Special Education (Intellectual Disability)
  - Institute of Home Economics: M.Sc. Food & Nutrition
  - Durgabai Deshmukh College: B.Ed. Special Education (Visual Impairment)
- **Run by an institute outside DU's department list:**
  - Master in Respiratory Therapy (Vallabhbhai Patel Chest Institute)
  - Master in Public Health (NIHFW)
- **Shown on the Centres page:**
  - M.A. Hindu Studies
  - M.Sc. Mathematics Education and Ph.D. (CIC)
  - M.Sc. Biomedical Sciences (ACBR)
- **No "Offered by" table in the bulletin:**
  - M.Sc. Fabric & Apparel Science
  - Master of Physiotherapy
  - Master of Fine Art (MFA)
  - Ph.D. Radiology (the bulletin names no single department)

## Known issues on DU's pages

- On DU's centres page, some cards have no website (`http://` only) or no "Know More" page. Those links are left out instead of pointing nowhere.
- "Department of Applied Sciences & Humanities" links to the du.ac.in home page on DU's site, so it gets no department-page link.

## Rebuild

```
node docs/du-redesign/departments/build-departments.mjs      # departments.json
node docs/du-redesign/departments/build-centres.mjs          # src/data/du/centres.json (needs src/data/du/programmes.json)
node docs/du-redesign/mockup/build-departments-page.mjs      # mockup departments.html + src/data/du/departments.json
npm run seed:du-directories                                  # put the pages on the site (after npm run db:push)
```
