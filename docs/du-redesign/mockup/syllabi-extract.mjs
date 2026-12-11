// Builds syllabi.json: every syllabus / notification PDF linked from the 7 du.ac.in syllabus pages, auto-tagged.
// Source: the du.ac.in HTML cached by src/scripts/seed-du-content.ts in %TEMP%/du-scrape (re-run that seed to refresh).
// Usage: node docs/du-redesign/mockup/syllabi-extract.mjs
import { syllabusRows } from './syllabi-rows.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const cheerio = require(path.resolve(import.meta.dirname, '../../../node_modules/cheerio'))

const CACHE = path.join(os.tmpdir(), 'du-scrape')
const SITE = 'https://www.du.ac.in/'
const PAGES = [
  ['nep-ugcf-2022-syllabi', 'UGCF 2022', 'UG'],
  ['nep-pgcf-2024-syllabi', 'PGCF 2024', 'PG'],
  ['revised-syllabi-ug', 'Revised 2019', 'UG'],
  ['revised-syllabi-2019-2020', 'Revised 2019', 'PG'],
  ['revised-cbcs-syllabi', 'CBCS', 'UG'],
  ['cbcs-syllabus', 'CBCS', 'UG'],
  ['other-courses', 'Certificate & Diploma', 'Cert'],
  // DU's older menu pages (Courses & Syllabi > Under-Graduate / Post-Graduate / Ph.D. / M.Phil.)
  ['under-graduate', 'Older UG', 'UG'],
  ['post-graduate', 'Older PG', 'PG'],
  ['ph.d.', 'Ph.D.', 'PhD'],
  ['m.phil.', 'M.Phil.', 'MPhil'],
]
const LATE = new Set(['under-graduate', 'post-graduate', 'ph.d.', 'm.phil.']) // their links can repeat files already listed on the framework pages

// department keyword -> [department, faculty]; first match wins, so specific names come first
const DEPTS = [
  [/home sci/i, 'Home Science', 'Science'],
  [/physical edu|sports sci|\bb\.?p\.?ed/i, 'Physical Education & Sports', 'Interdisciplinary & Applied Sciences'],
  [/environment/i, 'Environmental Studies', 'Science'],
  [/business econ/i, 'Business Economics', 'Applied Social Sciences & Humanities'],
  [/journalism|bmmmc|mass comm|patrakarita/i, 'Journalism & Mass Communication', 'Arts'],
  [/hist(ory|orical)/i, 'History', 'Social Sciences'],
  [/pol(itical)?\.? ?sc/i, 'Political Science', 'Social Sciences'],
  [/sociolog/i, 'Sociology', 'Social Sciences'],
  [/geograph/i, 'Geography', 'Social Sciences'],
  [/african/i, 'African Studies', 'Social Sciences'],
  [/social work/i, 'Social Work', 'Social Sciences'],
  [/m\.?tech|microwave/i, 'Electronic Science', 'Interdisciplinary & Applied Sciences'],
  [/econom/i, 'Economics', 'Social Sciences'],
  [/english/i, 'English', 'Arts'],
  [/hindi/i, 'Hindi', 'Arts'],
  [/punjab/i, 'Punjabi', 'Arts'],
  [/urdu/i, 'Urdu', 'Arts'],
  [/persian/i, 'Persian', 'Arts'],
  [/arabic/i, 'Arabic', 'Arts'],
  [/sanskrit/i, 'Sanskrit', 'Arts'],
  [/sindhi/i, 'Sindhi', 'Arts'],
  [/linguist/i, 'Linguistics', 'Arts'],
  [/philosoph/i, 'Philosophy', 'Arts'],
  [/psycholog/i, 'Psychology', 'Arts'],
  [/buddhis/i, 'Buddhist Studies', 'Arts'],
  [/tamil|telugu|bengali|mil ?& ?ls|mills|modern indian lang/i, 'Modern Indian Languages', 'Arts'],
  [/\bgrs\b|german|russian|french|spanish|romance|slavonic|tibetan|pali|chinese|japanese|korean/i, 'Germanic, Romance & other languages', 'Arts'],
  [/library|blisc|mlisc/i, 'Library & Information Science', 'Arts'],
  [/astrophys|physics/i, 'Physics & Astrophysics', 'Science'],
  [/chemi/i, 'Chemistry', 'Science'],
  [/botany/i, 'Botany', 'Science'],
  [/zoolog/i, 'Zoology', 'Science'],
  [/geolog/i, 'Geology', 'Science'],
  [/anthropolog/i, 'Anthropology', 'Science'],
  [/biochem|microbio|genetics|biophysic|biomedic|life sc|biological/i, 'Life Sciences', 'Science'],
  [/electronic/i, 'Electronic Science', 'Interdisciplinary & Applied Sciences'],
  [/statistic/i, 'Statistics', 'Mathematical Sciences'],
  [/operational research/i, 'Operational Research', 'Mathematical Sciences'],
  [/computer sc|\bmca\b|data struct|reinforcement/i, 'Computer Science', 'Mathematical Sciences'],
  [/math|graph theory/i, 'Mathematics', 'Mathematical Sciences'],
  [/commerce|b\.?com|\bbba\b|\bbms\b|\bmba\b|e-commerce|management studies/i, 'Commerce & Business', 'Commerce & Business Studies'],
  [/music|fine arts|\bbfa\b|percussion|sitar|karnatak/i, 'Music & Fine Arts', 'Music & Fine Arts'],
  [/\blaw\b|ll\.?b/i, 'Law', 'Law'],
  [/educat|\bb\.?ed|\bitep\b|special edu/i, 'Education', 'Education'],
  [/b\.?tech|technology/i, 'Technology', 'Technology'],
  [/vocational|b\.?voc|\bcvs\b|\bba ?\(vs\)/i, 'Vocational Studies', 'Applied Social Sciences & Humanities'],
  [/cluster innovation|\bcic\b/i, 'Cluster Innovation Centre', 'Interdisciplinary & Applied Sciences'],
]
const FAC = [
  [/faculty of arts/i, 'Arts'], [/faculty of social sci|social science fac/i, 'Social Sciences'], [/faculty of science|science fac/i, 'Science'],
  [/mathematical sci/i, 'Mathematical Sciences'], [/applied social|fassh/i, 'Applied Social Sciences & Humanities'],
  [/interdisciplinary/i, 'Interdisciplinary & Applied Sciences'], [/faculty of educ/i, 'Education'], [/faculty of law/i, 'Law'],
  [/faculty of tech/i, 'Technology'], [/faculty of music/i, 'Music & Fine Arts'], [/faculty of commerce/i, 'Commerce & Business Studies'],
]
const POOL = /\b(SECs?|VACs?|AECs?|GEs?|skill enhancement|value addition|ability enhancement|generic elective)\b/i

const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 }
function semesters(t) {
  const out = new Set()
  // "Sem-VII/VIII", "Semester-IV,V & VI", "Semester- V& VI", "Sem - IV/V", "Semester-4,5&6"
  for (const m of t.matchAll(/sem(?:ester)?s?\.?\s*[-–:]?\s*((?:(?:\b(?:viii|vii|vi|iv|v|iii|ii|i|[1-8])\b)\s*(?:[,/&]|and|to|-|–)?\s*)+)/gi)) {
    const nums = m[1].match(/\b(viii|vii|vi|iv|v|iii|ii|i|[1-8])\b/gi) || []
    const vals = nums.map((n) => ROMAN[n.toLowerCase()] || Number(n))
    if (/\bto\b/i.test(m[1]) && vals.length === 2) for (let k = vals[0]; k <= vals[1]; k++) out.add(k)
    else vals.forEach((v) => out.add(v))
  }
  // "5th semester", "1st & 2nd Semester", "3rd Sem", "2nd Sem"
  const ord = t.match(/((?:\b[1-8](?:st|nd|rd|th)\b\s*(?:[,&]|and)?\s*)+)\s*sem/i)
  if (ord) (ord[1].match(/[1-8]/g) || []).forEach((n) => out.add(Number(n)))
  return [...out].filter((n) => n >= 1 && n <= 10).sort((a, b) => a - b)
}
function dateOf(href) {
  const f = decodeURIComponent(href.split('/').pop())
  for (const m of f.matchAll(/(?<!\d)(\d{2})[-_]?(\d{2})[-_]?(20\d{2})(?!\d)/g)) {
    const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])]
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 2012 && y <= 2027) return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }
  const y = href.match(/Syllabus_(20\d{2})/)
  return y ? `${y[1]}-07-01` : ''
}
function kind(t) {
  if (/flowchart/i.test(t)) return 'Flowchart'
  if (/guideline|assessment|progression|ordinance|multiple entry|nomenclature|outcomes|swayam|semester away|amendment to the clause/i.test(t)) return 'Guidelines'
  if (/notification|regarding|amend|revision|revised|change in|modification|replacement|addition|increase|offering|shifting|\breg\b/i.test(t)) return 'Notification'
  return 'Syllabus'
}
const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,.)])/g, '$1').trim()

const rows = []
for (const [page, framework, level] of PAGES) {
  const file = path.join(CACHE, page + '.html')
  if (!fs.existsSync(file)) { console.warn('missing cache', page); continue }
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'))
  const mb = $('#generic .main-body').length ? $('#generic .main-body').first() : $('.search-light-cont').first()
  let section = ''
  mb.find('h2,h3,h4,h5,a,.panel-title').each((_, el) => {
    const $el = $(el)
    if (el.tagName !== 'a') { const h = clean($el.text()); if (h && !/^\+/.test(h)) section = h.replace(/^\+\s*/, ''); return }
    let href = ($el.attr('href') || '').trim()
    let label = clean($el.text())
    if (/^\+/.test(label)) { section = label.replace(/^\+\s*/, ''); return }
    if (!href || href.startsWith('#') || /^javascript|^mailto/i.test(href) || /index\.php\?page=/i.test(href)) return
    if (!/\.(pdf|docx?|xlsx?)(\?|$)/i.test(href) && !/drive\.google|centenary\.du\.ac\.in/i.test(href)) return
    // generic link text ("Download", "Click here") -> use the table row / list item text
    if (!label || /^(download|click here|view|pdf|link)$/i.test(label)) label = clean($el.closest('tr,li,p').text().replace(/download|click here/gi, '')) || label
    if (page === 'revised-syllabi-2019-2020' && !/^(https?:|uploads\/)/i.test(href)) href = 'uploads/RevisedSyllabi1/' + href
    const url = new URL(href.replace(/^\/+/, ''), SITE).href
    rows.push({ page, framework, level, section, label, url })
  })
}

// one entry per (page, file): several labels pointing at the same PDF become one document covering several programmes
const byKey = new Map()
const seenUrl = new Set(rows.filter((r) => !LATE.has(r.page)).map((r) => r.url))
for (const r of rows) {
  if (LATE.has(r.page) && seenUrl.has(r.url)) continue
  const k = r.page + '|' + r.url
  if (!byKey.has(k)) byKey.set(k, { ...r, labels: [] })
  const e = byKey.get(k)
  if (r.label && !e.labels.includes(r.label)) e.labels.push(r.label)
}

const docs = []
for (const e of byKey.values()) {
  let title = e.labels.length > 1 && e.labels.every((l) => l.length < 60) ? e.labels.join(' · ') : e.labels[0] || 'Untitled'
  // generic labels on the older pages ("Annexure-I", "Syllabus") get DU's section heading so they make sense on their own
  if (LATE.has(e.page) && e.section && /^(annexure|syllabus$|teaching schedule|notice|b\.a\.?\/b\.com$|b\.sc\.?$|b\.tech\.?$)/i.test(title)) title = `${title} — ${e.section}`
  const hay = `${title} ${e.section}`
  let level = e.level
  if (e.framework === 'UGCF 2022' && /\b(M\.?A\.?|M\.?Sc\.?|MCA|M\.?Com|PG\b|PGCF|post-?graduate|master)/.test(title) && !/\bB\.?A\b|UG\b|under-?graduate/i.test(title)) level = 'PG'
  if (/^revised-syllabi-ug|^cbcs|^revised-cbcs/.test(e.page) && /post-?graduate/i.test(e.section)) level = 'PG'
  const depts = []
  for (const [re, d, f] of DEPTS) if (re.test(title) && !depts.some((x) => x[0] === d)) depts.push([d, f])
  let faculty = (FAC.find(([re]) => re.test(title)) || [])[1] || depts[0]?.[1] || ''
  const pool = POOL.test(title) && depts.length === 0
  if (pool) faculty = 'Common courses'
  docs.push({
    id: docs.length + 1,
    title,
    framework: e.framework,
    level,
    faculty: faculty || 'Other / University-wide',
    departments: pool ? ['Common pool (GE / SEC / VAC / AEC)'] : depts.map((d) => d[0]),
    semesters: semesters(hay.replace(/notification[^"]*dated[^"]*/i, (s) => s)),
    type: kind(title),
    date: dateOf(e.url),
    url: e.url,
    source: `https://www.du.ac.in/index.php?page=${e.page}`,
    group: e.section,
  })
}
// Rows DU shows that link no syllabus file (a course name only) or link a page / file our pass above skips
// (e.g. a language centre's course page): kept so the explorer has every row the Template 5 tables had.
const fileKey = (u) => { try { u = decodeURI(u) } catch {} return u.replace(/&amp;/g, '&').toLowerCase().split('/').pop() }
const haveFile = new Set(docs.map((d) => fileKey(d.url)))
let extra = 0
for (const [page, framework, level] of PAGES) {
  if (page === 'revised-syllabi-ug' || page === 'cbcs-syllabus') continue // not DU menu pages; their rows are on the pages above
  const file = path.join(CACHE, page + '.html')
  if (!fs.existsSync(file)) continue
  for (const r of syllabusRows(fs.readFileSync(file, 'utf8'))) {
    if (r.url && (/index\.php\?page=/i.test(r.url) || haveFile.has(fileKey(r.url)))) continue // menu links, or already listed
    if (r.url) haveFile.add(fileKey(r.url))
    const title = r.title // DU's own row text, as the Template 5 tables showed it
    const depts = []
    for (const [re, d, f] of DEPTS) if (re.test(title) && !depts.some((x) => x[0] === d)) depts.push([d, f])
    // A row that is itself a course / department name ("Department of Nursing", "Anatomy (LHMC)",
    // "Certificate Course in Travel and Tourism") is its own subject; a generic row ("Syllabus") takes DU's heading.
    const GENERIC = /notification|regarding|syllab|revised|click|continue|annexure|^\W*$/i
    const asSubject = (t) => t.replace(/^Department of /i, '').replace(/^(Advanced |Intensive |PG )?(Certificate|Diploma)( Course)? in /i, '').replace(/\s*\([^)]*\)/g, '').replace(/\s+–.*$/, '').trim()
    if (!depts.length) {
      const own = title.length < 70 && !GENERIC.test(title) ? asSubject(title) : ''
      const head = r.subject && r.subject.length < 60 && !GENERIC.test(r.subject) ? asSubject(r.subject) : ''
      const subj = own || head
      if (subj && subj.length > 2) depts.push([subj.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(And|Of|In|The|For|&)\b/g, (w) => w.toLowerCase()), ''])
    }
    docs.push({
      id: 0, title, framework, level,
      faculty: (FAC.find(([re]) => re.test(title)) || [])[1] || depts[0]?.[1] || (depts.length ? 'Other' : 'Other / University-wide'),
      departments: depts.map((d) => d[0]),
      semesters: semesters(title), type: r.url ? kind(title) : 'Syllabus', date: r.url ? dateOf(r.url) : '', url: r.url,
      source: `https://www.du.ac.in/index.php?page=${page}`, group: r.category,
    })
    extra++
  }
}
console.log(`${extra} more rows from DU's page tables (course names without a file, and pages / files linked there)`)
docs.sort((a, b) => (b.date || '0').localeCompare(a.date || '0'))
docs.forEach((d, i) => (d.id = i + 1))

const out = path.join(import.meta.dirname, 'syllabi.json')
fs.writeFileSync(out, JSON.stringify(docs, null, 1))
const pct = (f) => Math.round((100 * docs.filter(f).length) / docs.length) + '%'
console.log(`${rows.length} links -> ${docs.length} documents  (written ${path.relative(process.cwd(), out)})`)
console.log('per page:', Object.fromEntries(PAGES.map(([p]) => [p, docs.filter((d) => d.source.endsWith(p)).length])))
console.log('tagged  faculty:', pct((d) => !/^Other/.test(d.faculty)), ' dept:', pct((d) => d.departments.length), ' semester:', pct((d) => d.semesters.length), ' date:', pct((d) => d.date))
console.log('types:', Object.fromEntries(['Syllabus', 'Notification', 'Guidelines', 'Flowchart'].map((t) => [t, docs.filter((d) => d.type === t).length])))
