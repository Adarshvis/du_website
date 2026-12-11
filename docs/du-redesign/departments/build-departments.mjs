// Builds departments.json: DU's 82 departments grouped by faculty (du.ac.in "Departments" page),
// each with the PG / Ph.D. programmes it runs (from ../programmes/programmes.json, i.e. the 2026-27 Bulletins).
// Sources: sources/du-departments-2.html (https://www.du.ac.in/index.php?page=departments-2, fetched 10 Dec 2026)
// Usage: node docs/du-redesign/departments/build-departments.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const cheerio = require(path.resolve(import.meta.dirname, '../../../node_modules/cheerio'))

const DIR = import.meta.dirname
const SITE = 'https://www.du.ac.in/'
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const $ = cheerio.load(fs.readFileSync(path.join(DIR, 'sources', 'du-departments-2.html'), 'utf8'))

const depts = []
$('.depart-heading').each((_, s) => {
  const faculty = $(s).find('h3').first().clone().children().remove().end().text().trim()
  $(s).find('.card-depart').each((_, c) => {
    const C = $(c)
    const links = C.find('a').map((_, a) => ({ t: $(a).text().trim(), h: ($(a).attr('href') || '').trim() })).get().filter((l) => l.t && !/^javasc/i.test(l.h))
    const page = links.find((l) => /View Department/i.test(l.t))
    const site = links.find((l) => !/View Department/i.test(l.t))
    const name = C.find('.card-title').text().replace(/\s+/g, ' ').trim()
    depts.push({
      id: slug(name.replace(/^Department of /i, '')),
      name,
      faculty,
      phone: C.find('.card-phone').text().replace(/\s+/g, ' ').trim().replace(/^-$/, ''),
      email: C.find('.card-email').first().text().replace(/\s+/g, ' ').trim().replace(/^-$/, ''),
      website: site ? (/^https?:/i.test(site.h) ? site.h : 'http://' + site.h.replace(/^\/+/, '')) : '',
      duPage: page ? new URL(page.h, SITE).href : '',
      programmes: [],
    })
  })
})

// ---- programmes -> department ------------------------------------------------------------
const PROGS = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'programmes', 'programmes.json'), 'utf8')).filter((p) => p.level !== 'UG')
const words = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z]+/g, ' ').split(' ').filter((w) => w.length > 2 && !/^(department|and|the|for|with|studies|study|science|sciences|of|programme|master|hons)$/.test(w))
// subject of a programme: drop the degree ("M.A.", "M.Sc.", "Ph.D. —", "Master of ...")
const subjectOf = (n) => n.replace(/^Ph\.D\.\s*—\s*/, '').replace(/^(M\.A\.|M\.Sc\.|M\.Com\.|M\.Tech\.|LL\.M\.?|M\.Ed\.|B\.Ed\.|M\.P\.Ed\.|B\.P\.Ed\.|MBA|MCA|M\.Lib\.I\.Sc\.|B\.Lib\.I\.Sc\.)\s*/i, '').replace(/^Master of\s+/i, '').replace(/\s*\(.*?\)\s*$/, '').trim()
// PG: who offers each programme, read from the bulletin's own seat tables ("Offered by Department/Colleges" + one row per offerer)
function pgOfferers(file) {
  const L = fs.readFileSync(path.join(DIR, '..', 'programmes', 'bulletins', file), 'utf8').split(/\r?\n/)
  const starts = []
  L.forEach((l, i) => { const m = l.match(/For admission to (.+?), the candidates/); if (m) starts.push([i, m[1].replace(/\s+/g, ' ').trim()]) })
  const out = {}
  starts.forEach(([i, name], k) => {
    const end = k + 1 < starts.length ? starts[k + 1][0] : L.length
    const rows = []
    let inTable = false, last = null
    for (let j = i; j < end; j++) {
      const t = L[j].trim()
      if (/^UR\s+SC\b/.test(t)) { inTable = true; last = null; continue }
      if (!inTable) continue
      if (/^(Seat Matrix is as per|Total\b)/i.test(t)) { inTable = false; continue }
      if (!t || /^[\dC\s]+$/.test(t)) continue // blank, page numbers, C1/C2 headers
      const m = t.match(/^(.*?[A-Za-z)&,])\s+(?:\d|NA\b)/)
      if (m) { last = { name: m[1].replace(/\s+/g, ' ') }; rows.push(last) }
      else if (/^Department of /.test(t)) { last = { name: t.replace(/\s+/g, ' ') }; rows.push(last) } // row whose numbers slipped to other lines (M.Sc. Zoology)
      else if (last && /^[A-Za-z(]/.test(t)) last.name += ' ' + t // wrapped name, e.g. "(South Delhi Campus)", "Women (W)"
    }
    out[name] = rows.map((r) => r.name.trim())
  })
  return out
}
const OFFER = { ...pgOfferers('pg-two-year-2026-27.txt') }
// our programme name -> the bulletin's heading, where the bulletin words it differently
const HEADING = {
  'M.Sc. Mathematics': 'M.A./M.Sc. Mathematics', 'M.Sc. Statistics': 'M.A./M.Sc. Statistics', 'Master of Computer Applications (MCA)': 'Master of Computer Application (MCA)',
  'Master of Operational Research': 'M.A. Operational Research', 'M.Sc. Biophysics and Bioinformatics': 'M.Sc. Biophysics', 'M.Tech. Microwaves and Communication': 'M.Tech. Microwave Electronics',
  'Bachelor of Physical Education (B.P.Ed.)': "Bachelor's of Physical Education (B.P.Ed.)", 'M.A. (Hindustani Music) Vocal/Instrumental (Sitar / Sarod / Guitar / Violin / Santoor)': 'M.A. (Hindustani Music) Vocal/Instrumental (Sitar/Sarod/Guitar/Violin/Santoor)',
}
// the bulletin's department names -> DU's Departments page names (same departments, different spelling)
const SPELL = {
  'Department of Modern Indian Language & Literary Studies': 'Department of Indian Languages and Literary Studies', 'Language & Literary Studies': 'Department of Indian Languages and Literary Studies',
  'Department of Electronic Science': 'Department of Electronics Science',
  'Department of Physical Education and Sport Sciences': 'Department of Physical Education & Sports Sciences',
}
const NOTABLE = {
  'LL.B.': 'Department of Law', 'LL.M.': 'Department of Law', // Faculty of Law programmes have no seat table in this bulletin
  // the M.A. Percussion table names the Department of Music and reserves its college seats for 'M.A. in Hindustani Music, M.A. in Karnataka Music ... and M.A. in Percussion Music'
  'M.A. (Hindustani Music) Vocal/Instrumental (Sitar / Sarod / Guitar / Violin / Santoor)': 'Department of Music', 'M.A. (Karnataka Music) Vocal/Instrumental': 'Department of Music',
}
const deptKey = (s) => words(s.replace(/\(.*?\)/g, '').replace(/^Department of /i, '')).sort().join(' ')
const byKey = new Map(depts.map((d) => [deptKey(d.name), d]))
// Ph.D. names that differ from the department's (Ph.D. bulletin lists departments, not tables)
const PHD = { 'Faculty of Law': 'Department of Law', 'Faculty of Education': 'Department of Education', 'Electronic Sciences': 'Department of Electronics Science' }
const byName = new Map(depts.map((d) => [d.name, d]))
const unmatched = [], viaColleges = []
for (const p of PROGS) {
  let targets = []
  const offer = OFFER[HEADING[p.name] || p.name] || OFFER[p.name.replace(/\s*\(.*\)$/, '')]
  const deptOf = (raw) => {
    const o = raw.split(/\s{2,}/)[0].trim() // drop text that leaked in from a neighbouring column
    const base = o.replace(/\s*\(.*$/, '').trim()
    return byName.get(SPELL[base]) || byKey.get(deptKey(o)) || depts.filter((d) => o.startsWith(d.name)).sort((a, b) => b.name.length - a.name.length)[0] // "Department of Music Miranda House ..." (rows merged in the PDF)
  }
  if (offer) targets = [...new Set(offer.map(deptOf).filter(Boolean))]
  if (!targets.length && NOTABLE[p.name]) targets = [byName.get(NOTABLE[p.name])]
  else if (p.level === 'Ph.D.') { const sub = subjectOf(p.name); const d = byName.get(PHD[sub]) || byKey.get(deptKey(sub)); if (d) targets = [d] }
  for (const d of targets) d.programmes.push({ name: p.name, level: p.level, id: slug(p.name) })
  if (!targets.length) (offer && offer.length ? viaColleges : unmatched).push(p.name + (offer ? ' [' + offer.join(' | ') + ']' : ''))
}

fs.writeFileSync(path.join(DIR, 'departments.json'), JSON.stringify({ generated: '2026-12-10', source: SITE + 'index.php?page=departments-2', departments: depts }, null, 1))
const fac = [...new Set(depts.map((d) => d.faculty))]
console.log(`${depts.length} departments in ${fac.length} groups; ${depts.filter((d) => d.programmes.length).length} run at least one PG/Ph.D. programme; ${PROGS.length - unmatched.length - viaColleges.length}/${PROGS.length} programmes placed in a department`)
console.log('websites:', depts.filter((d) => d.website).length, '· emails:', depts.filter((d) => d.email).length)
if (viaColleges.length) console.log('offered only by colleges/centres (no department):', viaColleges)
if (unmatched.length) console.log('programmes not placed:', unmatched)
