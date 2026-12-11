// DU's centres and institutes (du.ac.in Centers/Institutes page) with the programmes each runs, for the
// Template 5 Centres page. Writes ../../../src/data/du/centres.json.
// Usage: node docs/du-redesign/departments/build-centres.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const DIR = import.meta.dirname
const cheerio = createRequire(import.meta.url)(path.resolve(DIR, '../../../node_modules/cheerio'))
const SRC = 'https://www.du.ac.in/index.php?page=centersinstitutes'
const $ = cheerio.load(fs.readFileSync(path.join(DIR, 'sources', 'du-centersinstitutes.html'), 'utf8'))
const PROGS = JSON.parse(fs.readFileSync(path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'programmes.json'), 'utf8')).entries
// Department / centre pages that exist on the Template 5 site (from the beta site's directory pages)
const BETA = new Set(fs.readFileSync(path.join(DIR, 'sources', 'beta-department-slugs.txt'), 'utf8').match(/\/[^"\s]+/g))
const BETA_C = fs.existsSync(path.join(DIR, 'sources', 'beta-centre-slugs.txt')) ? new Set(fs.readFileSync(path.join(DIR, 'sources', 'beta-centre-slugs.txt'), 'utf8').match(/\/[^"\s]+/g)) : new Set()

// Programmes a centre runs, as the 2026-27 PG Bulletin's "Offered by" seat tables name it (pg-two-year-2026-27.txt),
// plus the Ph.D. entries named after the centre in the Ph.D. bulletin.
const RUNS = {
  'Centre for Hindu Studies': ['m-a-hindu-studies'],
  'Cluster Innovation Centre': ['m-sc-mathematics-education', 'ph-d-cluster-innovation-centre'],
  'Dr. B.R. Ambedkar Center for Biomedical Research': ['m-sc-m-sc-ph-d-combined-degree-course-biomedical-sciences', 'm-sc-m-sc-ph-d-combined-degree-course-biomedical-sciences-one-year'],
  'Institute of Informatics & Communication': ['m-sc-informatics', 'ph-d-institute-of-informatics-communication'],
}
const base = (n) => n.replace(/\*$/, '').replace(/\s*\([A-Z]+\)\s*$/, '').replace(/\(([A-Z]+)\)$/, '').trim()

const centres = $('.card-depart').toArray().map((c) => {
  const name = $(c).find('.card-title').text().replace(/\s+/g, ' ').trim().replace(/\*$/, '').replace(/([a-z])\(/, '$1 (')
  const web = ($(c).find('.card-email a').attr('href') || '').trim()
  const slug = ($(c).find('a[href*="page="]').attr('href') || '').split('page=')[1] || ''
  const ids = RUNS[base(name)] || []
  const progs = ids.map((id) => {
    const e = PROGS.find((x) => x.id === id)
    if (!e) throw new Error('unknown programme ' + id)
    return [e.deg + (e.level === 'Ph.D.' ? '' : ' ' + e.subject), e.level, e.id, e.name]
  })
  const page = slug && (BETA.has('/' + slug) || BETA_C.has('/' + slug)) ? '/' + slug : slug ? 'https://www.du.ac.in/index.php?page=' + slug : ''
  return { id: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, web: /^https?:\/\/[^/]+\.[a-z]/i.test(web) ? web : '', page, programmes: progs }
})
for (const k of Object.keys(RUNS)) if (!centres.some((c) => base(c.name) === k)) throw new Error('no centre named ' + k)

const out = path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'centres.json')
fs.writeFileSync(out, JSON.stringify({ source: SRC, centres }))
console.log(`${centres.length} centres, ${centres.filter((c) => c.programmes.length).length} run programmes, ${centres.filter((c) => c.page.startsWith('/')).length} link to a Template 5 page`)
