# Colleges data: sources

All data comes from DU's own published documents (collected 10 Dec 2026). PDFs are in `sources/pdf/` and are git-ignored; the extracted text is kept.

| File | Source |
|---|---|
| `sources/pdf/ug-seat-matrix-2026.pdf` | UG Seat Matrix 2026-27: https://admission.uod.ac.in/userfiles/downloads/03-07-2026-UGSeatMatrix2026.pdf |
| `sources/pdf/ug-round3-min-scores-2026.pdf` | UG CSAS Round III minimum allocation scores: https://admission.uod.ac.in/userfiles/downloads/2026/09082026_Minimum_Allocation_Score_RoundThree.pdf |
| `sources/pdf/ug-round1-scores-2026.pdf` | UG Round 1, ECA quota only (not the general cut-offs): https://admission.uod.ac.in/userfiles/downloads/13082026_UG.pdf |
| `sources/pdf/pg-round1-min-scores-2026.pdf` | PG Round I minimum scores: https://admission.uod.ac.in/userfiles/downloads/2026/16062026_PG_Minimum_Allocation_Scores_Round1.pdf |
| `sources/pdf/pg-one-year-matrix-2026.pdf` | One-year PG seat matrix: https://admission.uod.ac.in/userfiles/downloads/31072026_PG_Matrix.pdf |
| `sources/du-colleges-at-du.html` | https://www.du.ac.in/index.php?page=colleges-at-du |
| `sources/college-link-check-2026-12-10.txt` | HTTP status of every college website link, checked 10 Dec 2026 (`000` means no response; some sites may block automated checks) |
| Minority colleges | UG Bulletin of Information 2026-27 (`../programmes/bulletins/ug-2026-27.txt`), "six minority colleges" |

## Build

```
node docs/du-redesign/colleges/build-seat-matrix.mjs   # seat matrix text -> seat-matrix-ug.json
node docs/du-redesign/colleges/build-colleges.mjs      # joins all sources -> colleges.json
node docs/du-redesign/mockup/build-colleges-page.mjs   # -> mockup/colleges.html
node docs/du-redesign/mockup/build-programmes-page.mjs # programme pages list colleges + seats
```

## Checks

- 69 institutions in the seat matrix (= 69 tables in the PDF), 1,410 college-programme rows, 71,421 seats (supernumerary PwBD/CW/KM excluded).
- Every CUET-UG programme (73) maps to its colleges, and the seats across programme pages add up to 71,421.

## Known issues (not used, on purpose)

- **Campus:** du.ac.in's North/South Campus pages list colleges that are not on those campuses (e.g. Maharaja Agrasen, Shyam Lal, Lady Irwin), so campus is not shown.
- **Cut-offs:** the Round III score file only covers seats left in that round, so it is not shown as a cut-off.
- DU spells some colleges differently in its two documents (Kamla/Kamala, Agarsen/Agrasen, Shraddhanand/Shardhanand); see `ALIAS` in `build-colleges.mjs`.
- SOL is out of scope for this site and is excluded.
