// Builds programmes.html (find a programme) and programme.html (one programme) mock-ups from
// ../programmes/programmes.json (2026-27 Bulletins of Information; see ../programmes/SOURCES.md).
// Layout: UNSW-style study-area icon cards + Harvard level switch and subject rows + Toronto A–Z bar and degree chips,
// with the same compact ANU-like table styling as syllabi.html. Run build.mjs first, then:
//   node docs/du-redesign/mockup/build-programmes-page.mjs
import fs from 'node:fs'
import path from 'node:path'

const DIR = import.meta.dirname
const home = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
const PROGS = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'programmes', 'programmes.json'), 'utf8'))
const MAIN_OPEN = '<main id="main" tabindex="-1">'
const [before, rest] = home.split(MAIN_OPEN)
const after = rest.slice(rest.indexOf('</main>') + '</main>'.length)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const CRUMB_JS = '<script>document.addEventListener("click",function(e){var a=e.target.closest("[data-menu]");if(!a)return;var d=document.querySelector("[aria-controls="+a.dataset.menu+"]"),m=document.querySelector(".menu-btn");if(d&&d.offsetParent){e.preventDefault();scrollTo(0,0);setTimeout(function(){if(d.getAttribute("aria-expanded")!=="true")d.click();d.focus()},0)}else if(m&&m.offsetParent){e.preventDefault();m.click();setTimeout(function(){var t=document.getElementById(a.dataset.tab);if(t)t.click()},50)}})</script>'
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---------- 1. subject + degree label for every programme (explicit, so it can be checked) ----------
const EXACT = {
  'B.A. (Programme)': ['B.A. Programme', 'B.A. (Prog.)'],
  'B.Com. (Hons.)': ['Commerce', 'B.Com. (Hons.)'], 'B.Com.': ['Commerce', 'B.Com.'], 'M.Com.': ['Commerce', 'M.Com.'],
  'B.Sc. (Pass) Home Science': ['Home Science', 'B.Sc. (Pass)'],
  'B.Sc. Physical Education, Health Education and Sports (B.Sc. PE, HE&S)': ['Physical Education', 'B.Sc. (PE, HE&S)'],
  'Bachelor of Physical Education (B.P.Ed.)': ['Physical Education', 'B.P.Ed.'], 'Master of Physical Education (M.P.Ed.)': ['Physical Education', 'M.P.Ed.'],
  'Bachelor of Business Administration in Financial Investment Analysis (BBA-FIA)': ['Financial Investment Analysis', 'BBA (FIA)'],
  'B.A. (Hons.) Business Economics (BBE)': ['Business Economics', 'B.A. (Hons.)'],
  'Bachelor of Management Studies (BMS)': ['Management Studies', 'BMS'],
  'B.A. Vocational Studies': ['Vocational Studies', 'B.A.'],
  'B.A. (Hons.) in Music: Vocal / Instrumental (Sitar / Sarod / Guitar / Violin / Santoor)': ['Hindustani Music — Vocal / Instrumental', 'B.A. (Hons.)'],
  'M.A. (Hindustani Music) Vocal/Instrumental (Sitar / Sarod / Guitar / Violin / Santoor)': ['Hindustani Music — Vocal / Instrumental', 'M.A.'],
  'B.A. (Hons.) in Hindustani Music: Percussion (Tabla / Pakhawaj)': ['Percussion — Tabla / Pakhawaj', 'B.A. (Hons.)'],
  'M.A. Percussion (Tabla/Pakhawaj)': ['Percussion — Tabla / Pakhawaj', 'M.A.'],
  'B.A. (Hons.) in Karnatak Music: Vocal / Instrumental (Veena / Violin)': ['Karnatak Music — Vocal / Instrumental', 'B.A. (Hons.)'],
  'M.A. (Karnataka Music) Vocal/Instrumental': ['Karnatak Music — Vocal / Instrumental', 'M.A.'],
  'Bachelor of Elementary Education (B.El.Ed.)': ['Elementary Education', 'B.El.Ed.'],
  'Bachelor of Fine Arts (BFA)': ['Fine Arts', 'BFA'], 'Master of Fine Art (MFA)': ['Fine Arts', 'MFA'],
  'B.Tech. (Computer Science and Engineering)': ['Computer Science and Engineering', 'B.Tech.'],
  'B.Tech. (Electronics and Communication Engineering)': ['Electronics and Communication Engineering', 'B.Tech.'],
  'B.Tech. (Electrical Engineering)': ['Electrical Engineering', 'B.Tech.'],
  'B.Tech. Information Technology and Mathematical Innovations (IT & MI)': ['IT and Mathematical Innovations', 'B.Tech.'],
  'B.A. LL.B. (Hons.)': ['Law', 'B.A. LL.B. (Hons.)'], 'B.B.A. LL.B. (Hons.)': ['Law', 'B.B.A. LL.B. (Hons.)'], 'LL.B.': ['Law', 'LL.B.'], 'LL.M.': ['Law', 'LL.M.'],
  'B.A. B.Ed. (Middle Stage)': ['Integrated Teacher Education (ITEP)', 'B.A. B.Ed. Middle'],
  'B.A. B.Ed. (Secondary Stage)': ['Integrated Teacher Education (ITEP)', 'B.A. B.Ed. Secondary'],
  'B.Sc. B.Ed. (Secondary Stage)': ['Integrated Teacher Education (ITEP)', 'B.Sc. B.Ed. Secondary'],
  'Bachelor of Education (B.Ed.)': ['Education', 'B.Ed.'], 'Master of Education (M.Ed.)': ['Education', 'M.Ed.'],
  'B.Ed. Special Education (Intellectual Disability)': ['Special Education', 'B.Ed. (ID)'],
  'B.Ed. Special Education (Visual Impairment)': ['Special Education', 'B.Ed. (VI)'],
  'Five Year Integrated Programme in Journalism': ['Journalism', 'Integrated (5 yr)'],
  'Bachelor of Library & Information Science (B.Li.Sc.)': ['Library & Information Science', 'B.Li.Sc.'],
  'Master of Library & Information Science (M.Li.Sc.)': ['Library & Information Science', 'M.Li.Sc.'],
  'Master of Computer Applications (MCA)': ['Computer Science', 'MCA'],
  'Master of Operational Research': ['Operational Research', 'Master'],
  'M.Sc./M.Sc.-Ph.D. Combined Degree Course - Biomedical Sciences': ['Biomedical Sciences', 'M.Sc. / M.Sc.-Ph.D.'],
  'M.Tech. Microwaves and Communication': ['Microwaves and Communication', 'M.Tech.'],
  'Master of Physiotherapy': ['Physiotherapy', 'Master'], 'Master in Respiratory Therapy': ['Respiratory Therapy', 'Master'], 'Master in Public Health': ['Public Health', 'Master'],
}
const PREFIX = [[/^B\.A\. \(Hons\.\) /, 'B.A. (Hons.)'], [/^B\.Sc\. \(Hons\.\) /, 'B.Sc. (Hons.)'], [/^B\.Sc\. \(Prog\.\) /, 'B.Sc. (Prog.)'], [/^M\.A\. /, 'M.A.'], [/^M\.Sc\. /, 'M.Sc.'], [/^B\.Voc\. /, 'B.Voc.']]
const PHD = { 'Faculty of Education': 'Education', 'Faculty of Law': 'Law', 'Music (Faculty of Music & Fine Arts)': 'Music', 'Electronic Sciences': 'Electronics', 'Physics & Astrophysics': 'Physics', 'Plant Molecular Biology': 'Plant Molecular Biology & Biotechnology', 'Institute of Informatics & Communication': 'Informatics', 'Physical Education & Sports Sciences': 'Physical Education', 'Slavonic and Finno-Ugrian Studies': 'Russian', 'Anatomy (Medical Sciences)': 'Anatomy', 'Biochemistry (Medical Sciences)': 'Biochemistry (Medical Sciences)', 'Microbiology (Medical Sciences)': 'Microbiology (Medical Sciences)', 'Cluster Innovation Centre': 'Cluster Innovation Centre' }
const ALIAS = { 'Bio-Chemistry': 'Biochemistry', 'Biophysics and Bioinformatics': 'Biophysics', 'Biomedical Science': 'Biomedical Sciences', 'Environmental Science': 'Environmental Studies', 'Environmental Sciences': 'Environmental Studies', 'Italian Studies': 'Italian', 'Russian Studies': 'Russian', Hispanic: 'Spanish', 'Hindi Patrakarita': 'Hindi Journalism', '(Hindi) Journalism': 'Hindi Journalism', 'Mathematics Education': 'Mathematics Education' }
function split(p) {
  let s, d
  if (EXACT[p.name]) [s, d] = EXACT[p.name]
  else if (p.name.startsWith('Ph.D. — ')) { const x = p.name.slice(8); s = PHD[x] || x; d = 'Ph.D.' }
  else for (const [re, lab] of PREFIX) if (re.test(p.name)) { s = p.name.replace(re, ''); d = lab; break }
  if (!s) throw new Error('No subject for ' + p.name)
  return [ALIAS[s] || s, d]
}

// ---------- 2. study areas (UNSW-style cards) — keyword rules, first match wins ----------
const AREAS = [
  ['law', 'Law', /^Law$/],
  ['media', 'Media & Journalism', /Journalism|Mass Communication|Development Communication/],
  ['arts', 'Music & Fine Arts', /Music|Percussion|Fine Arts/],
  ['health', 'Health, Medicine & Sport', /Physical Education|Physiotherapy|Respiratory|Public Health|Anatomy|Medical|Dental|Forensic Medicine|Pathology|Pharmacology|Radiology|Surgery|Biomedical|Healthcare/],
  ['edu', 'Education & Teaching', /Education|Teacher|Lifelong/],
  ['sci', 'Sciences', /^Physical Science|^Applied (Physical|Life)|Anthropology|Biolog|Biochem|Biophysics|Botany|Chemistry|Environmental|Geology|Home Science|Microbiology|^Physics$|Zoology|Genetics|Plant|Life Science|Food and Nutrition|Fabric|Human Development|Resource Management|Forensic Science/],
  ['tech', 'Engineering & Technology', /Engineering|Electronics|Instrumentation|Microwaves|Polymer|Food Technology|IT and Math|Informatics|Innovation/],
  ['math', 'Mathematics & Computing', /Mathemat|Statistics|Computer|Operational|Software/],
  ['com', 'Commerce & Management', /Commerce|Business|Financ|Management|Banking|Retail|Vocational/],
  ['lang', 'Languages & Literature', /Arabic|Bengali|English|French|German|^Hindi$|Italian|Persian|Punjabi|Russian|Sanskrit|Spanish|Urdu|Tamil|Chinese|Japanese|Linguistics|Comparative Indian Literature|Indian Languages|Romance/],
  ['hum', 'Humanities & Social Sciences', /./],
]
const areaOf = (s) => AREAS.find(([, , re]) => re.test(s))[0]
const ICON = {
  lang: '<path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 7-7 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',
  hum: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  sci: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7.5 15h9"/>',
  math: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M8 9l-2 2 2 2M16 9l2 2-2 2M13 8l-2 6"/>',
  tech: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  com: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  law: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  edu: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
  media: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 9h6M7 13h10M7 16h8"/>',
  arts: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  health: '<path d="M20.8 6.6a5 5 0 0 0-8.8-2.3 5 5 0 0 0-8.8 2.3C2.5 11.5 12 20 12 20s9.5-8.5 8.8-13.4z"/><path d="M7 11h3l1.5-2.5L13 13l1.5-2H17"/>',
}
const svg = (k) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`

// ---------- 3. routes, portals, bulletins, durations (all from the bulletins) ----------
const BULLETIN = {
  'ug-2026-27': ['UG Bulletin of Information 2026-27', 'https://www.du.ac.in/uploads/2026/06012026_BOI_UG_2026_27_compressed.pdf'],
  'pg-two-year-2026-27': ['Two-Year PG Bulletin of Information 2026-27', 'https://admission.uod.ac.in/2025/userfiles/downloads/2025/23122025_Bulletin-of-Information-Two-Year_PG_compressed.pdf'],
  'pg-one-year-2026-27': ['One-Year PG Bulletin of Information 2026', 'https://admission.uod.ac.in/userfiles/downloads/04072026-admission-BOI%20One%20Year%20PG%202026%20(1)_compressed_compressed.pdf'],
  'btech-2026-27': ['B.Tech. Bulletin of Information 2026', 'https://admission.uod.ac.in/userfiles/downloads/2026/31052026_BTech-BOI.pdf'],
  'ballb-bballb-2026-27': ['B.A. LL.B. & B.B.A. LL.B. Bulletin of Information 2026', 'https://admission.uod.ac.in/userfiles/downloads/2026/30042026_Bulletin-of-Information_BA-LLB-BBA-LLB_compressed.pdf'],
  'itep-2026-27': ['ITEP Bulletin of Information 2026', 'https://admission.uod.ac.in/userfiles/downloads/27-07-2026-ITEP_BOI_2026.pdf'],
  'ncweb-ug-2026-27-en': ['NCWEB UG Bulletin of Information 2026-27', 'https://admission.uod.ac.in/userfiles/downloads/2026/08072026_Bulletin-of-Information_Eng_compressed.pdf'],
  'ncweb-pg-2026-27': ['NCWEB PG Bulletin of Information 2026-27', 'https://admission.uod.ac.in/userfiles/downloads/2026/01062026_PG_BOI_NCWEB_compressed.pdf'],
  'phd-2026-27-revised': ['Ph.D. Bulletin of Information 2026-27 (revised 10.10.2026)', 'https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf'],
}
const ROUTE = { 'ug-2026-27': 'CUET-UG', 'btech-2026-27': 'JEE Main', 'ballb-bballb-2026-27': 'CLAT', 'itep-2026-27': 'NCET', 'ncweb-ug-2026-27-en': 'NCWEB', 'pg-two-year-2026-27': 'CUET-PG', 'pg-one-year-2026-27': 'One-year PG', 'ncweb-pg-2026-27': 'NCWEB', 'phd-2026-27-revised': 'Ph.D.' }
const PORTAL = { 'CUET-UG': 'https://ugadmission.uod.ac.in/', 'JEE Main': 'https://admission.uod.ac.in/', CLAT: 'https://law.uod.ac.in/', NCET: 'http://itep.uod.ac.in', NCWEB: 'https://ncweb.du.ac.in/', 'CUET-PG': 'https://pgadmission.uod.ac.in/', 'One-year PG': 'https://pgportal.uod.ac.in/', 'Ph.D.': 'http://phd2026.uod.ac.in' }
const ROUTE_NOTE = { 'CUET-UG': 'CUET (UG) 2026 score', 'JEE Main': 'JEE (Main) 2026, Paper I — Common Rank List', CLAT: 'CLAT 2026 score', NCET: 'NCET 2026 score', NCWEB: 'NCWEB merit — women residing in NCT of Delhi', 'CUET-PG': 'CUET (PG) 2026 score', 'One-year PG': 'Merit in DU four-year UG (UGCF 2022) — no entrance test', 'Ph.D.': 'UGC-NET (Dec 2025 / Jun 2026) and interview at the department' }
const duration = (p, route) => {
  if (/^(LL\.B\.|LL\.M\.|Bachelor of Library|Master of Library)/.test(p.name) || route === 'Ph.D.') return ''
  if (/Five Year|LL\.B\. \(Hons\.\)/.test(p.name)) return '5 years'
  return { 'CUET-UG': '3 or 4 years (UGCF 2022)', NCWEB: p.level === 'PG' ? '2 years' : '3 or 4 years (UGCF 2022)', 'JEE Main': '4 years', NCET: '4 years', 'CUET-PG': '2 years', 'One-year PG': '1 year' }[route] || ''
}

// one entry per (programme, route). PG programmes with a one-year route get a second "1-yr" entry (as the One-Year BoI lists them)
const ENTRIES = []
for (const p of PROGS) {
  const [subject, deg] = split(p)
  const route = ROUTE[p.bulletin]
  const base = { name: p.name, subject, area: areaOf(subject), level: p.level, faculty: /^(|NCWEB)$/.test(p.faculty) || p.bulletin === 'ug-2026-27' ? '' : p.faculty /* UG bulletin groups are not faculties */, offeredBy: p.offeredBy || '', note: p.note || '' }
  ENTRIES.push({ ...base, id: slug(p.name + (route === 'NCWEB' ? ' ncweb' : '')), deg: route === 'NCWEB' ? deg + ' · NCWEB' : deg, route, bulletin: p.bulletin, duration: duration(p, route), alsoNcweb: !!p.ncweb })
  if (p.oneYear) ENTRIES.push({ ...base, id: slug(p.name + ' one year'), name: p.name + ' (1 yr)', deg: deg + ' (1 yr)', route: 'One-year PG', bulletin: 'pg-one-year-2026-27', duration: '1 year', oneYearOf: slug(p.name) })
}
const ids = new Set(); for (const e of ENTRIES) { if (ids.has(e.id)) throw new Error('dup id ' + e.id); ids.add(e.id) }
// Syllabus button: search words that DU's syllabus titles actually use (checked against syllabi.json, 10 Dec);
// '' = DU has published no syllabus for this programme yet, so the button is hidden instead of opening an empty search
const SYL_Q = {
  'Applied Physical Sciences with Analytical Methods in Chemistry & Biochemistry': 'Applied Physical Science',
  'Applied Physical Sciences with Industrial Chemistry': 'Industrial Chemistry',
  'Physical Science with Chemistry': 'Physical Science',
  'Physical Science with Computer Science / Informatics Practices': 'Physical Science',
  'Banking Operations': 'Banking',
  'Integrated Teacher Education (ITEP)': 'ITEP',
  'IT and Mathematical Innovations': 'Mathematical Innovations',
  'Lifelong Learning and Extension': 'Adult Continuing Education',
  'Multi-Media and Mass Communication': 'BMMMC',
  'Computer Science and Engineering': '', 'Electrical Engineering': '', 'Elementary Education': '', 'Hindu Studies': '', 'Physiotherapy': '', 'Respiratory Therapy': '',
}
for (const e of ENTRIES) { const k = e.subject.split(' — ')[0]; e.syl = k in SYL_Q ? SYL_Q[k] : k }
// UG (CUET) programmes: colleges and seats from DU's UG Seat Matrix 2026-27 (../colleges/colleges.json)
const COLLEGES = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'colleges', 'colleges.json'), 'utf8')).colleges
for (const e of ENTRIES) {
  if (e.route !== 'CUET-UG') continue
  const at = COLLEGES.map((c) => [c.name, c.programmes.filter((p) => p.programme === e.name).reduce((a, p) => a + p.intake, 0), c.women ? 1 : 0]).filter((x) => x[1])
  if (at.length) e.colleges = at.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}
const SUBJECTS = [...new Set(ENTRIES.map((e) => e.subject))]
console.log(`${PROGS.length} programmes -> ${ENTRIES.length} entries, ${SUBJECTS.length} subjects`)

const SHOW = ['lang', 'hum', 'sci', 'math', 'tech', 'com', 'law', 'edu', 'media', 'arts', 'health'] // display order of the area cards
const DATA = { entries: ENTRIES, areas: SHOW.map((k) => [k, AREAS.find((a) => a[0] === k)[1]]), icons: Object.fromEntries(AREAS.map(([k]) => [k, svg(k)])), bulletin: BULLETIN, portal: PORTAL, routeNote: ROUTE_NOTE }

// ---------- 4. shared CSS (compact, same language as syllabi.html) ----------
const CSS = `
.pg{padding-top:1rem;padding-bottom:3rem;font-size:.82rem}
.pg-crumb{font-size:.74rem;color:var(--c-muted);margin:0 0 .4rem}.pg-crumb a{color:var(--c-purple-700)}
.pg h1{font-size:1.35rem;margin:0 0 .2rem;color:var(--c-ink)}
.pg-lead{font-size:.78rem;color:var(--c-muted);margin:0 0 .9rem;max-width:70ch}
.pg-q{width:100%;max-width:560px;font:inherit;font-size:.85rem;padding:.45rem .7rem;border:1px solid var(--c-line);border-radius:4px;margin:0 0 1rem}
.pg-q:focus{outline:2px solid var(--c-purple-700);outline-offset:0}
.pg-areas{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:.45rem;margin:0 0 1.1rem}
.pg-area{font:inherit;display:flex;flex-direction:column;align-items:center;gap:.3rem;padding:.65rem .4rem .55rem;border:1px solid var(--c-line);border-radius:6px;background:#fff;color:var(--c-ink);cursor:pointer;text-align:center;line-height:1.2;transition:border-color .12s,background .12s}
.pg-area svg{color:var(--c-purple-700)}
.pg-area b{font-size:.74rem;font-weight:600}.pg-area small{font-size:.66rem;color:var(--c-muted)}
.pg-area:hover{border-color:var(--c-purple-700)}
.pg-area[aria-pressed=true]{background:var(--c-purple-700);border-color:var(--c-purple-700);color:#fff}.pg-area[aria-pressed=true] svg,.pg-area[aria-pressed=true] small{color:#fff}
.pg-area:focus-visible,.pg-tab:focus-visible,.pg-route:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:1px}
.pg-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1.2rem;border-bottom:1px solid var(--c-line);margin:0 0 .5rem}
.pg-tabs{display:flex;gap:1.3rem;overflow-x:auto;scrollbar-width:none}
.pg-tab{font:inherit;font-size:.84rem;font-weight:600;background:none;border:0;padding:.5rem 0;color:var(--c-ink);cursor:pointer;white-space:nowrap}
.pg-tab i{font-style:normal;font-weight:400;font-size:.72rem;color:var(--c-muted);margin-left:.25rem}
.pg-tab[aria-pressed=true]{color:var(--c-purple-800);box-shadow:inset 0 -2px 0 var(--c-purple-700)}
.pg-view{margin-left:auto;display:flex;border:1px solid var(--c-line);border-radius:4px;overflow:hidden}
.pg-view button{font:inherit;font-size:.72rem;padding:.22rem .6rem;border:0;background:#fff;color:var(--c-muted);cursor:pointer}
.pg-view button[aria-pressed=true]{background:var(--c-purple-50);color:var(--c-purple-800);font-weight:600}
.pg-routes{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem;margin:0 0 .6rem;font-size:.72rem;color:var(--c-muted)}
.pg-route{font:inherit;font-size:.7rem;padding:.12rem .5rem;border:1px solid var(--c-line);border-radius:99px;background:#fff;color:var(--c-text);cursor:pointer}
.pg-route i{font-style:normal;color:var(--c-muted);margin-left:.2rem}
.pg-route[aria-pressed=true]{border-color:var(--c-purple-700);background:var(--c-purple-50);color:var(--c-purple-800)}
.pg-az{position:sticky;top:var(--pg-top,60px);z-index:5;display:flex;justify-content:space-between;gap:.1rem;background:#fff;border-bottom:1px solid var(--c-line);padding:.3rem 0;margin:0 0 .2rem;overflow-x:auto;scrollbar-width:none}
.pg-az a,.pg-az span{flex:1 0 auto;text-align:center;font-size:.74rem;font-weight:700;padding:.1rem .25rem;color:var(--c-purple-700);text-decoration:none;border-radius:3px}
.pg-az a:hover{background:var(--c-purple-50)}.pg-az span{color:#cfc8d6;font-weight:400}
.pg-meta{display:flex;justify-content:space-between;gap:1rem;font-size:.72rem;color:var(--c-muted);margin:.3rem 0 .2rem}
.pg-meta button{font:inherit;background:none;border:0;padding:0;color:var(--c-purple-700);text-decoration:underline;cursor:pointer}
.pg-group{display:grid;grid-template-columns:2.2rem minmax(0,1fr);border-top:1px solid var(--c-line);scroll-margin-top:110px}
.pg-group>h2{font-size:1rem;font-weight:700;color:var(--c-ink);margin:0;padding:.45rem 0;font-family:inherit}
.pg-group.is-area{grid-template-columns:1fr}.pg-group.is-area>h2{font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--c-purple-800);padding:.7rem 0 .2rem;display:flex;align-items:center;gap:.4rem}
.pg-group.is-area>h2 svg{width:16px;height:16px;color:var(--c-purple-700)}
.pg-rows{list-style:none;margin:0;padding:0}
.pg-row{display:grid;grid-template-columns:minmax(0,15rem) minmax(0,1fr);gap:.2rem 1rem;align-items:baseline;padding:.42rem 0;border-bottom:1px solid var(--c-line)}
.pg-rows .pg-row:last-child{border-bottom:0}
.pg-row:hover{background:#faf8fb}
.pg-sub b{display:block;font-size:.86rem;font-weight:600;color:var(--c-ink);line-height:1.3}
.pg-sub small{font-size:.68rem;color:var(--c-muted)}
.pg-degs{display:flex;flex-wrap:wrap;gap:.3rem}
.pg-deg{font-size:.72rem;padding:.1rem .45rem;border-radius:3px;text-decoration:none;white-space:nowrap;border:1px solid transparent}
.pg-deg.ug{background:#efe9f6;color:#4b1f7a}.pg-deg.pg{background:#e6f0f7;color:#174a6b}.pg-deg.yr{background:#fff;color:#174a6b;border-color:#b9d3e6}.pg-deg.phd{background:#f3efe4;color:#6a4b07}
.pg-deg:hover{text-decoration:underline}
.pg-key{display:flex;flex-wrap:wrap;gap:.3rem .8rem;font-size:.68rem;color:var(--c-muted);margin:.6rem 0 0}.pg-key span{display:inline-flex;align-items:center;gap:.3rem}.pg-key .pg-deg{padding:0 .35rem;font-size:.64rem}
.pg-none{padding:1.4rem 0;color:var(--c-muted)}
/* v2: header matches the syllabi page (lilac band, title left / pill search right, underline level tabs on the band's edge) */
.pg{padding-top:0}
.pg-hero{background:#f6f2f8;border-bottom:1px solid #e3d8ec;padding:.8rem 0 0;margin:0 0 1.4rem}
.pg-hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,460px);grid-template-areas:"crumb crumb" "h1 search" "tabs tabs";align-items:center;column-gap:2rem}
.pg-hero .pg-crumb{grid-area:crumb;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-ink);margin:0}
.pg-hero .pg-crumb a{color:var(--c-ink);text-decoration:none}.pg-hero .pg-crumb span{color:var(--c-purple-700)}
.pg-hero h1{grid-area:h1;font-size:1.9rem;font-weight:700;letter-spacing:-.01em;line-height:1.15;margin:.55rem 0 1.1rem;color:var(--c-ink)}
.pg-search{grid-area:search;display:flex;border:1px solid #cbbbdc;border-radius:999px;background:#fff;padding:3px}
.pg-search:hover{border-color:#a993c2}.pg-search:focus-within{outline:2px solid var(--c-purple-700);outline-offset:1px}
.pg-search .pg-q{flex:1;min-width:0;max-width:none;margin:0;border:0;border-radius:999px;padding:.5rem 1rem;font-size:.92rem;background:transparent}
.pg-search .pg-q:focus{outline:none}
.pg-search button{flex:none;width:38px;height:38px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--c-purple-800);color:#fff;cursor:pointer}
.pg-hero .pg-tabs{grid-area:tabs;margin:0 0 -1px;gap:1.6rem}
.pg-hero .pg-tab{padding:.55rem 0 .6rem;font-size:.84rem;color:var(--c-text);box-shadow:inset 0 -3px 0 transparent}
.pg-hero .pg-tab:hover{color:var(--c-purple-800);box-shadow:inset 0 -3px 0 #cdbbe0}
.pg-hero .pg-tab[aria-pressed=true]{color:var(--c-purple-800);box-shadow:inset 0 -3px 0 var(--c-purple-800)}
.pg-bar{justify-content:flex-end;border-bottom:0;margin:0 0 .4rem}
.pg-src{font-size:.68rem;color:var(--c-muted);margin:.4rem 0 0}
.pg-tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1rem;margin:0 0 .6rem}.pg-tools .pg-routes,.pg-tools .pg-bar{margin:0}
@media (max-width:860px){
  .pg-hero{margin-bottom:1rem}
  .pg-hero .wrap{grid-template-columns:1fr;grid-template-areas:"crumb" "h1" "search" "tabs"}
  .pg-hero h1{font-size:1.4rem;margin:.4rem 0 .7rem}
  .pg-hero .pg-tabs{gap:1.2rem;margin:.6rem calc(-1 * var(--gutter,1rem)) -1px;padding:0 var(--gutter,1rem)}
}
@media (min-width:1200px){.pg-areas{grid-template-columns:repeat(11,minmax(0,1fr))}}
@media (max-width:760px){
  .pg-areas{display:flex;overflow-x:auto;scrollbar-width:none;gap:.4rem;margin-right:calc(-1 * var(--gutter,1rem));padding-right:var(--gutter,1rem)}
  .pg-area{flex:0 0 96px}
  .pg-view{margin-left:0}
  .pg-row{grid-template-columns:1fr}
  .pg-group{grid-template-columns:1.6rem minmax(0,1fr)}
}
/* programme page */
.pp-cols{columns:2;column-gap:2rem;list-style:none;margin:.4rem 0 1rem;padding:0;font-size:.8rem}.pp-cols li{display:flex;justify-content:space-between;gap:.8rem;break-inside:avoid;padding:.2rem 0;border-bottom:1px dashed #ece4f2}.pp-cols i{font-style:normal;color:var(--c-muted);font-size:.7rem}.pp-cols b{font-weight:400}.pp-cols span{color:var(--c-muted);font-variant-numeric:tabular-nums}
@media (max-width:760px){.pp-cols{columns:1}}
.pp{padding-top:1rem;padding-bottom:3rem;font-size:.84rem;max-width:860px}
.pp-kicker{font-size:.72rem;color:var(--c-muted);margin:0 0 .25rem;display:flex;align-items:center;gap:.35rem}.pp-kicker svg{width:16px;height:16px;color:var(--c-purple-700)}
.pp h1{font-size:1.45rem;margin:0 0 .6rem;color:var(--c-ink);line-height:1.25}
.pp-cta{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1.1rem}
.pp-cta a{font-size:.8rem;font-weight:600;padding:.4rem .9rem;border-radius:4px;text-decoration:none;border:1px solid var(--c-purple-700);color:var(--c-purple-700)}
.pp-cta a.is-main{background:var(--c-purple-700);color:#fff}
.pp-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));border:1px solid var(--c-line);border-radius:6px;margin:0 0 1.3rem}
.pp-facts div{padding:.6rem .8rem;border-left:1px solid var(--c-line)}.pp-facts div:first-child{border-left:0}
.pp-facts dt{font-size:.66rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--c-muted);margin:0 0 .15rem}
.pp-facts dd{margin:0;font-size:.82rem;color:var(--c-ink)}
.pp h2{font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:var(--c-purple-800);margin:1.2rem 0 .4rem;padding-bottom:.25rem;border-bottom:1px solid var(--c-line);font-family:inherit}
.pp p{margin:.3rem 0;line-height:1.5}
.pp-note{background:#fff4d6;color:#5c4400;padding:.5rem .7rem;border-radius:4px;font-size:.78rem}
.pp-src{font-size:.72rem;color:var(--c-muted)}.pp-src a{color:var(--c-purple-700)}
@media (max-width:620px){.pp-facts div{border-left:0;border-top:1px solid var(--c-line)}.pp-facts div:first-child{border-top:0}}
`

// ---------- 5. client code (real functions, injected with their data) ----------
function listPage(DATA) {
  const E = DATA.entries, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const norm = (s) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
  const LV = [['all', 'All'], ['UG', 'Undergraduate'], ['PG', 'Postgraduate'], ['Ph.D.', 'Ph.D.']]
  const ROUTES = ['CUET-UG', 'JEE Main', 'CLAT', 'NCET', 'NCWEB', 'CUET-PG', 'One-year PG', 'Ph.D.']
  const S = { lv: 'all', area: '', route: '', q: '', view: 'az' }
  const P = new URLSearchParams(location.search); for (const k in S) if (P.get(k)) S[k] = P.get(k)
  const save = () => { const u = new URLSearchParams(); for (const k in S) if (S[k] && !(k === 'lv' && S[k] === 'all') && !(k === 'view' && S[k] === 'az')) u.set(k, S[k]); history.replaceState(null, '', u.toString() ? '?' + u : location.pathname) }
  const cls = (e) => (e.level === 'Ph.D.' ? 'phd' : e.route === 'One-year PG' ? 'yr' : e.level === 'PG' ? 'pg' : 'ug')
  const match = (e, skip) => (skip === 'lv' || S.lv === 'all' || e.level === S.lv) && (skip === 'area' || !S.area || e.area === S.area) && (skip === 'route' || !S.route || e.route === S.route || (S.route === 'NCWEB' && e.alsoNcweb)) &&
    (!S.q || norm(S.q).split(' ').every((w) => norm(e.subject + ' ' + e.name + ' ' + e.deg).includes(w)))
  const areaName = Object.fromEntries(DATA.areas)
  // static controls
  $('#pg-areas').innerHTML = DATA.areas.map(([k, t]) => '<button type="button" class="pg-area" data-area="' + k + '" aria-pressed="false">' + DATA.icons[k] + '<b>' + esc(t) + '</b><small></small></button>').join('')
  $('#pg-tabs').innerHTML = LV.map(([k, t]) => '<button type="button" class="pg-tab" data-lv="' + k + '" aria-pressed="false">' + t + '<i></i></button>').join('')
  $('#pg-routes').innerHTML = '<span>How you get in:</span>' + ROUTES.map((r) => '<button type="button" class="pg-route" data-route="' + r + '" aria-pressed="false">' + r + '<i></i></button>').join('')
  function render() {
    save()
    const count = (skip, f) => E.filter((e) => match(e, skip) && f(e)).length
    $$('.pg-area').forEach((b) => { const n = count('area', (e) => e.area === b.dataset.area); b.querySelector('small').textContent = n + ' programmes'; b.setAttribute('aria-pressed', String(S.area === b.dataset.area)); b.hidden = !n && S.area !== b.dataset.area })
    $$('.pg-tab').forEach((b) => { b.querySelector('i').textContent = count('lv', (e) => b.dataset.lv === 'all' || e.level === b.dataset.lv); b.setAttribute('aria-pressed', String(S.lv === b.dataset.lv)) })
    $$('.pg-route').forEach((b) => { const n = count('route', (e) => e.route === b.dataset.route || (b.dataset.route === 'NCWEB' && e.alsoNcweb)); b.querySelector('i').textContent = n; b.setAttribute('aria-pressed', String(S.route === b.dataset.route)); b.hidden = !n && S.route !== b.dataset.route })
    $$('.pg-view button').forEach((b) => b.setAttribute('aria-pressed', String(S.view === b.dataset.view)))
    const hits = E.filter((e) => match(e))
    const bySub = new Map(); hits.forEach((e) => { if (!bySub.has(e.subject)) bySub.set(e.subject, []); bySub.get(e.subject).push(e) })
    const ORDER = { UG: 0, PG: 1, 'Ph.D.': 2 }
    const row = (s) => { const l = bySub.get(s).sort((a, b) => ORDER[a.level] - ORDER[b.level] || (a.route === 'One-year PG') - (b.route === 'One-year PG'))
      const fac = [...new Set(l.map((e) => e.faculty).filter(Boolean))][0]
      return '<li class="pg-row"><div class="pg-sub"><b>' + esc(s) + '</b><small>' + esc(fac ? 'Faculty of ' + fac : areaName[l[0].area]) + '</small></div><div class="pg-degs">' +
        l.map((e) => '<a class="pg-deg ' + cls(e) + '" href="programme.html?p=' + e.id + '" title="' + esc(e.name + ' — ' + e.route) + '">' + esc(e.deg) + '</a>').join('') + '</div></li>' }
    const subs = [...bySub.keys()].sort((a, b) => a.localeCompare(b))
    const letters = new Set(subs.map((s) => s[0].toUpperCase()))
    $('#pg-az').hidden = S.view !== 'az' || !subs.length
    $('#pg-az').innerHTML = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => letters.has(c) ? '<a href="#l-' + c + '">' + c + '</a>' : '<span aria-hidden="true">' + c + '</span>').join('')
    $('#pg-meta').innerHTML = '<span>' + subs.length + (subs.length === 1 ? ' subject · ' : ' subjects · ') + hits.length + (hits.length === 1 ? ' programme' : ' programmes') + '</span>' + (S.area || S.route || S.q || S.lv !== 'all' ? '<button type="button" data-reset>Clear all filters</button>' : '')
    let html
    if (S.view === 'area') {
      html = DATA.areas.filter(([k]) => subs.some((s) => bySub.get(s)[0].area === k)).map(([k, t]) => '<section class="pg-group is-area"><h2>' + DATA.icons[k] + esc(t) + '</h2><ul class="pg-rows">' + subs.filter((s) => bySub.get(s)[0].area === k).map(row).join('') + '</ul></section>').join('')
    } else {
      html = [...letters].sort().map((c) => '<section class="pg-group" id="l-' + c + '"><h2>' + c + '</h2><ul class="pg-rows">' + subs.filter((s) => s[0].toUpperCase() === c).map(row).join('') + '</ul></section>').join('')
    }
    $('#pg-list').innerHTML = html || '<p class="pg-none">No programmes match. Try fewer words or clear the filters.</p>'
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.area) S.area = S.area === b.dataset.area ? '' : b.dataset.area
    else if (b.dataset.lv) S.lv = b.dataset.lv
    else if (b.dataset.route) S.route = S.route === b.dataset.route ? '' : b.dataset.route
    else if (b.dataset.view) S.view = b.dataset.view
    else if (b.hasAttribute('data-reset')) { Object.assign(S, { lv: 'all', area: '', route: '', q: '' }); $('#pg-q').value = '' }
    else return
    render()
  })
  const q = $('#pg-q'); q.value = S.q
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value.trim(); render() }, 120) })
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus() } })
  // keep the A–Z bar just under the sticky site header
  const hdr = document.querySelector('header'); const setTop = () => document.documentElement.style.setProperty('--pg-top', (hdr && getComputedStyle(hdr).position === 'sticky' ? hdr.getBoundingClientRect().height : 0) + 'px')
  setTop(); addEventListener('scroll', setTop, { passive: true }); addEventListener('resize', setTop)
  render()
}

function detailPage(DATA) {
  const E = DATA.entries, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const id = new URLSearchParams(location.search).get('p')
  const e = E.find((x) => x.id === id) || E.find((x) => x.subject === 'History' && x.level === 'UG')
  const areaName = Object.fromEntries(DATA.areas)
  const [bName, bUrl] = DATA.bulletin[e.bulletin]
  const same = E.filter((x) => x.subject === e.subject && x.id !== e.id)
  const facts = [['Degree', e.deg], ['Level', { UG: 'Undergraduate', PG: 'Postgraduate', 'Ph.D.': 'Doctoral' }[e.level]], ['Duration', e.duration], ['Admission', e.route]]
    .concat(e.faculty ? [['Faculty', 'Faculty of ' + e.faculty]] : []).filter(([, v]) => v)
  document.title = e.name + ' — University of Delhi'
  document.getElementById('pp').innerHTML =
    '<p class="pg-crumb"><a href="index.html">Home</a> › <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> › <a href="programmes.html">Programmes</a> › ' + esc(e.subject) + '</p>' +
    '<p class="pp-kicker">' + DATA.icons[e.area] + esc(areaName[e.area]) + '</p>' +
    '<h1>' + esc(e.name) + (e.route === 'One-year PG' ? ' <small style="font-size:.6em;color:var(--c-muted);font-weight:400">(one-year)</small>' : '') + (e.route === 'NCWEB' ? ' <small style="font-size:.6em;color:var(--c-muted);font-weight:400">(NCWEB)</small>' : '') + '</h1>' +
    '<div class="pp-cta"><a class="is-main" href="' + DATA.portal[e.route] + '" target="_blank" rel="noopener">Apply — ' + esc(e.route) + ' portal ↗</a>' +
    (e.level !== 'Ph.D.' && e.syl ? '<a href="syllabi.html?q=' + encodeURIComponent(e.syl) + '">Syllabus</a>' : '') +
    '<a href="' + bUrl + '" target="_blank" rel="noopener">Bulletin (PDF) ↗</a></div>' +
    '<dl class="pp-facts">' + facts.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>' +
    (e.note ? '<p class="pp-note">' + esc(e.note) + '</p>' : '') +
    '<h2>How you get in</h2><p>' + esc(DATA.routeNote[e.route]) + '.</p>' +
    (e.route === 'One-year PG' ? '<p>Open only to students who completed the four-year UG programme under UGCF 2022 at the University of Delhi (including SOL / NCWEB). Minimum 50% (45% for SC / ST / PwBD).</p>' : '') +
    (e.offeredBy ? '<h2>Where it is offered</h2><p>' + esc(e.offeredBy).split('; ').join('<br>') + '</p>' : e.colleges ? '<h2>Where it is offered</h2><p>' + e.colleges.length + ' college' + (e.colleges.length === 1 ? '' : 's') + ' · ' + e.colleges.reduce((a, c) => a + c[1], 0).toLocaleString('en-IN') + ' seats in 2026-27. <a href="colleges.html?course=' + encodeURIComponent(e.name) + '">Compare colleges →</a></p><ul class="pp-cols">' + e.colleges.map((c) => '<li><b>' + esc(c[0]) + (c[2] && !/women/i.test(c[0]) ? ' <i>(women)</i>' : '') + '</b><span>' + c[1] + '</span></li>').join('') + '</ul>' : e.level === 'UG' && e.route === 'CUET-UG' ? '<h2>Where it is offered</h2><p>Colleges and seats are listed in the CSAS (UG) seat matrix on <a href="https://admission.uod.ac.in/" target="_blank" rel="noopener">admission.uod.ac.in</a>.</p>' : '') +
    (e.alsoNcweb ? '<p>Also offered through <b>NCWEB</b> for women residing in Delhi.</p>' : '') +
    (same.length ? '<h2>Other ' + esc(e.subject) + ' programmes</h2><div class="pg-degs">' + same.map((x) => '<a class="pg-deg ' + (x.level === 'Ph.D.' ? 'phd' : x.route === 'One-year PG' ? 'yr' : x.level === 'PG' ? 'pg' : 'ug') + '" href="programme.html?p=' + x.id + '">' + esc(x.deg) + '</a>').join('') + '</div>' : '') +
    '<h2>Source</h2><p class="pp-src">' + esc(bName) + ' — <a href="' + bUrl + '" target="_blank" rel="noopener">download PDF</a>. Eligibility, seats and the full programme description are in the bulletin.</p>'
}

// ---------- 6. write pages ----------
const page = (title, body, fn) => before.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} — University of Delhi</title>`).replace('</style>', CSS + '</style>') +
  MAIN_OPEN + '\n' + body + `\n<script>(${fn.toString()})(${JSON.stringify(DATA).replace(/</g, '\\u003c')})</script>\n</main>` + after

const body = `
<section class="pg-hero">
  <div class="wrap">
    <p class="pg-crumb"><a href="index.html">Home</a> / <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> / <span>Programmes</span></p>${CRUMB_JS}
    <h1>Programmes</h1>
    <form class="pg-search" role="search" onsubmit="return false">
      <label class="sr" for="pg-q">Search programmes</label>
      <input class="pg-q" id="pg-q" type="search" placeholder="E.g. History, B.Com, M.Sc. Physics, LL.B." autocomplete="off">
      <button type="submit" aria-label="Search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button>
    </form>
    <div class="pg-tabs" id="pg-tabs" role="group" aria-label="Level"></div>
  </div>
</section>
<div class="wrap pg">
  <div class="pg-areas" id="pg-areas" role="group" aria-label="Study area"></div>
  <div class="pg-tools">
  <div class="pg-routes" id="pg-routes" role="group" aria-label="Admission route"></div>
  <div class="pg-bar">
    <div class="pg-view" role="group" aria-label="View"><button type="button" data-view="az" aria-pressed="true">A–Z</button><button type="button" data-view="area" aria-pressed="false">By study area</button></div></div>
  </div>
  <nav class="pg-az" id="pg-az" aria-label="Jump to letter"></nav>
  <div class="pg-meta" id="pg-meta" aria-live="polite"></div>
  <div id="pg-list"></div>
  <p class="pg-key"><span><i class="pg-deg ug">UG</i>Undergraduate</span><span><i class="pg-deg pg">PG</i>Two-year postgraduate</span><span><i class="pg-deg yr">(1 yr)</i>One-year PG (DU four-year graduates)</span><span><i class="pg-deg phd">Ph.D.</i>Doctoral</span></p>
  <p class="pg-src">All programmes offered for admission in 2026-27, as listed in the University's Bulletins of Information.</p>
</div>`
fs.writeFileSync(path.join(DIR, 'programmes.html'), page('Programmes', body, listPage))
fs.writeFileSync(path.join(DIR, 'programme.html'), page('Programme', '<div class="wrap pp" id="pp"></div>' + CRUMB_JS, detailPage))
console.log('programmes.html + programme.html written')
// Template 5 (Next.js app) reads the same data
// no em dashes in what visitors read (Oxford/Stanford style): "Ph.D. — English" -> "Ph.D. English", "Music — Vocal" -> "Music (Vocal)"
const undash = (t) => typeof t !== 'string' ? t : t.replace(/^Ph\.D\. — /, 'Ph.D. ').replace(/^(.+?) — (.+)$/, '$1 ($2)')
for (const e of DATA.entries || []) { e.name = undash(e.name); e.subject = undash(e.subject) }
fs.writeFileSync(path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'programmes.json'), JSON.stringify(DATA))
