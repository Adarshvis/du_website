// Builds colleges.json for the Colleges finder by joining DU's own sources:
//  1. du.ac.in "Colleges at DU" list (names + website links)         sources/du-colleges-at-du.html
//  2. UG Seat Matrix 2026-27 (which college offers which programme)   seat-matrix-ug.json  (build-seat-matrix.mjs)
//  3. UG Bulletin of Information 2026-27 (the six minority colleges)  ../programmes/bulletins/ug-2026-27.txt p. "six minority colleges"
//  4. Link check of every college website, 10 Dec 2026                sources/college-link-check-2026-12-10.txt
// Nothing is guessed: campus is NOT included because du.ac.in's campus pages list colleges that are not on those campuses.
// Usage: node docs/du-redesign/colleges/build-colleges.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const cheerio = require(path.resolve(import.meta.dirname, '../../../node_modules/cheerio'))

const DIR = import.meta.dirname
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const key = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/\bsri\b/g, 'shri').replace(/[^a-z]+/g, ' ').replace(/\b(college|for|women|of|the|and|w)\b/g, '').replace(/\s+/g, '')

// 1. DU's list
const html = fs.readFileSync(path.join(DIR, 'sources', 'du-colleges-at-du.html'), 'utf8')
const seg = html.slice(html.indexOf('Colleges at DU</h'))
const $ = cheerio.load(seg.slice(0, seg.indexOf('Last Updated')))
const duList = $('a').map((_, e) => ({ name: $(e).text().replace(/\s+/g, ' ').trim(), url: ($(e).attr('href') || '').trim() })).get().filter((x) => x.name.length > 3 && x.url !== '#')

// DU spells some colleges differently on its two documents: seat-matrix name -> du.ac.in list name
const ALIAS = {
  'Deshbandhu College': 'Deshbandhu College(Morning)',
  'Dr. Bhim Rao Ambedkar College': 'Bhim Rao Ambedkar College',
  'Kamala Nehru College': 'Kamla Nehru College for Women',
  'Maharaja Agrasen College': 'Maharaja Agarsen College',
  'Sri Aurobindo College (Day)': 'Sri Aurobindo College',
  'Sri Venketeswara College': 'Sri Venkateswara College',
  'Swami Shardhanand College': 'Swami Shraddhanand College',
  'Zakir Husain Delhi College (Evening)': 'Zakir Husain Post Graduate Evening College',
}
const OUT_OF_SCOPE = /School of Open Learning/i // SOL is not covered by this site

// 2. seat matrix
const SM = JSON.parse(fs.readFileSync(path.join(DIR, 'seat-matrix-ug.json'), 'utf8'))

// 3. minority colleges (UG Bulletin 2026-27)
const MINORITY = { 'Jesus & Mary College': 'Christian', "St. Stephen's College": 'Christian', 'Mata Sundri College for Women': 'Sikh', 'Sri Guru Gobind Singh College of Commerce': 'Sikh', 'Sri Guru Nanak Dev Khalsa College': 'Sikh', 'Sri Guru Tegh Bahadur Khalsa College': 'Sikh' }
const minorityOf = (n) => { const k = key(n); for (const [m, t] of Object.entries(MINORITY)) if (key(m) === k || k.includes(key(m)) || key(m).includes(k)) return t; return '' }

// 4. link check
const status = new Map(fs.readFileSync(path.join(DIR, 'sources', 'college-link-check-2026-12-10.txt'), 'utf8').trim().split(/\r?\n/).map((l) => { const [c, ...u] = l.split(' '); return [u.join(' '), c] }))

// programme names: seat matrix -> our programmes.json (so rows link to programme.html?p=)
const PROGS = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'programmes', 'programmes.json'), 'utf8')).filter((p) => p.level === 'UG')
const pkey = (s) => s.toLowerCase().replace(/\bprog\.?\b/g, 'programme').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|and|in)\b/g, '').replace(/\s+/g, ' ').trim() // keep "hons": B.Com. and B.Com. (Hons.) are different programmes
const P_ALIAS = {
  'B.A. (Hons.) Business Economics': 'B.A. (Hons.) Business Economics (BBE)',
  'Bachelor of Fine Arts': 'Bachelor of Fine Arts (BFA)',
  'B.A. (Vocational Studies) Tourism Management': 'B.A. Vocational Studies',
  'B.A. (Hons.) Hindustani Music': 'B.A. (Hons.) in Music: Vocal / Instrumental (Sitar / Sarod / Guitar / Violin / Santoor)',
  'B.A. (Hons.) Karnatak Music': 'B.A. (Hons.) in Karnatak Music: Vocal / Instrumental (Veena / Violin)',
  'B.A. (Hons.) Percussion Music': 'B.A. (Hons.) in Hindustani Music: Percussion (Tabla / Pakhawaj)',
  'B.Sc. in Physical Education, Health Education and Sports (B.Sc.[P.E,H.E&S])': 'B.Sc. Physical Education, Health Education and Sports (B.Sc. PE, HE&S)',
  'B.Voc. Health Care Management': 'B.Voc. Healthcare Management',
  'B.Sc. Applied Physical Sciences with Analytical Methods in Chemistry & Biochemistry': 'B.Sc. (Prog.) Applied Physical Sciences with Analytical Methods in Chemistry & Biochemistry',
  'B.Sc. (Hons.) Environmental Sciences': 'B.Sc. (Hons.) Environmental Science',
  'B.Voc. Banking, Financial Services and Insurance': 'B.Voc. Banking Operations',
}
const byKey = new Map(PROGS.map((p) => [pkey(p.name), p.name]))
const unmatchedProg = new Set()
function progOf(n) {
  if (/^B\.A\.\s?Programme/.test(n)) return 'B.A. (Programme)'
  const hit = P_ALIAS[n] || byKey.get(pkey(n))
  if (!hit) unmatchedProg.add(n)
  return hit || ''
}

const smByKey = new Map(SM.colleges.map((c) => [key(ALIAS[c.name.replace(/\s+/g, ' ')] || c.name), c]))
const used = new Set()
const out = []
for (const d of duList) {
  if (OUT_OF_SCOPE.test(d.name)) continue
  const sm = smByKey.get(key(d.name))
  if (sm) used.add(sm)
  out.push(entry(d.name, d.url, sm, 'college'))
}
for (const c of SM.colleges) if (!used.has(c)) out.push(entry(c.name, '', c, /^(Department|Cluster|Delhi School)/.test(c.name) ? 'department' : 'college'))

function entry(name, url, sm, kind) {
  const programmes = sm ? sm.programmes.map((p) => ({ name: p.name, programme: progOf(p.name), intake: p.intake })) : []
  return {
    id: slug(name),
    name: name.replace(/\s*\(\s*Erstwhile[^)]*\)/i, '').replace(/College\(Morning\)/, 'College (Morning)'),
    matrixName: sm?.name || '',
    kind,
    url,
    secure: /^https:/i.test(url),
    linkStatus: url ? status.get(url) || '' : '',
    women: !!sm?.women || /for women|\(w\)/i.test(name),
    evening: /evening/i.test(name),
    minority: minorityOf(name),
    csas: !!sm,
    seats: programmes.reduce((a, p) => a + p.intake, 0),
    programmes,
  }
}
out.sort((a, b) => a.name.localeCompare(b.name))
fs.writeFileSync(path.join(DIR, 'colleges.json'), JSON.stringify({
  generated: '2026-12-10',
  sources: {
    list: 'https://www.du.ac.in/index.php?page=colleges-at-du',
    seatMatrix: SM.source,
    minority: 'UG Bulletin of Information 2026-27 (six minority colleges)',
  },
  colleges: out,
}, null, 1))
const cs = out.filter((c) => c.csas)
console.log(`${out.length} entries: ${cs.length} take CSAS-UG admissions (${cs.filter((c) => c.kind === 'department').length} of them university departments/centres), ${out.length - cs.length} admit through other routes`)
console.log(`women's ${out.filter((c) => c.women).length} · evening ${out.filter((c) => c.evening).length} · minority ${out.filter((c) => c.minority).map((c) => c.name + ' (' + c.minority + ')').join(', ')}`)
console.log(`seats ${cs.reduce((a, c) => a + c.seats, 0)} · links: ${out.filter((c) => c.url && c.linkStatus !== '200').length} not loading cleanly, ${out.filter((c) => c.url && !c.secure).length} on http`)
if (unmatchedProg.size) console.log('programme names not matched:', [...unmatchedProg])
