# DU programme list — sources (admission session 2026-27)

Downloaded on 10 Dec 2026 from https://admission.uod.ac.in/ and its linked pages.

- `bulletins/*.txt`: the full text of each bulletin, extracted with `pdftotext -layout`. These files are committed.
- `bulletins/pdf/*.pdf`: the original PDFs (about 28 MB). They are kept locally only; see `bulletins/pdf/.gitignore`. To get them again, download from the URLs below.
- `programmes.json`: the structured list built from these bulletins by `build-programmes.mjs`. Programme names are written exactly as the bulletins print them.

| File | Bulletin | Admission route | Official URL |
|---|---|---|---|
| `ug-2026-27` | UG Bulletin of Information 2026-27 | CUET (UG) 2026 | https://www.du.ac.in/uploads/2026/06012026_BOI_UG_2026_27_compressed.pdf |
| `pg-two-year-2026-27` | Two-Year PG BoI 2026-27 (cover: "Academic Session 2026-27"; the file name says 2025) | CUET (PG) 2026 | https://admission.uod.ac.in/2025/userfiles/downloads/2025/23122025_Bulletin-of-Information-Two-Year_PG_compressed.pdf |
| `pg-one-year-2026-27` | One-Year PG BoI 2026 (published 04.07.2026) | Merit; only for DU 4-year UGCF graduates, including SOL/NCWEB; portal pgportal.uod.ac.in | https://admission.uod.ac.in/userfiles/downloads/04072026-admission-BOI%20One%20Year%20PG%202026%20(1)_compressed_compressed.pdf |
| `btech-2026-27` | B.Tech. BoI 2026 (Faculty of Technology) | JEE (Main) 2026 CRL | https://admission.uod.ac.in/userfiles/downloads/2026/31052026_BTech-BOI.pdf |
| `ballb-bballb-2026-27` | B.A. LL.B. (Hons.) & B.B.A. LL.B. (Hons.) BoI 2026 | CLAT 2026; portal law.uod.ac.in | https://admission.uod.ac.in/userfiles/downloads/2026/30042026_Bulletin-of-Information_BA-LLB-BBA-LLB_compressed.pdf |
| `itep-2026-27` | ITEP BoI 2026 | NCET 2026; portal itep.uod.ac.in | https://admission.uod.ac.in/userfiles/downloads/27-07-2026-ITEP_BOI_2026.pdf |
| `phd-2026-27-revised` | Ph.D. BoI 2026-27, revised 10.10.2026 (**use this one**) | UGC-NET + interview; portal phd2026.uod.ac.in | https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf |
| `phd-2026-27-original` | Ph.D. BoI 2026-27, original 06.10.2026 (superseded) | | https://www.du.ac.in/uploads/new-web/06102026-Ph.D.BoI2026-27.pdf |
| `ncweb-ug-2026-27-en` / `-hi` | NCWEB UG BoI 2026-27 (English / Hindi) | Merit; women in NCT Delhi only | https://admission.uod.ac.in/userfiles/downloads/2026/08072026_Bulletin-of-Information_Eng_compressed.pdf (Hindi: `..._Hindi_compressed.pdf`) |
| `ncweb-pg-2026-27` | NCWEB PG BoI 2026-27 | CUET (PG) via CSAS; women in NCT Delhi only | https://admission.uod.ac.in/userfiles/downloads/2026/01062026_PG_BOI_NCWEB_compressed.pdf |
| `csas-pg-2026` | CSAS (PG) 2026 allocation rules (not a programme list) | | https://admission.uod.ac.in/userfiles/downloads/2026/15052026_PG-CSAS.pdf |

## Not covered yet

- **SOL (DDCE):** out of scope. SOL has its own website and is not part of this project's Programmes page.
- **Which colleges offer each UG programme (seat matrix):** the UG bulletin says this is "published separately" on admission.uod.ac.in.
- **MBBS / BDS / MD / MS:** these are admitted through NEET (MCC), not DU bulletins.
- **Master of Physiotherapy:** listed in the PG bulletin, but a notice dated 14 May 2026 says admission is discontinued.
