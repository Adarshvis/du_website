// Parses DU's official UG Seat Matrix 2026-27 (admission.uod.ac.in, 03-07-2026) into seat-matrix-ug.json:
// one entry per college with every programme it offers and its sanctioned seats by category.
// Source text: sources/ug-seat-matrix-2026.table.txt  (pdftotext -table sources/pdf/ug-seat-matrix-2026.pdf)
// Usage: node docs/du-redesign/colleges/build-seat-matrix.mjs
import fs from 'node:fs'
import path from 'node:path'

const DIR = import.meta.dirname
const SRC = path.join(DIR, 'sources', 'ug-seat-matrix-2026.table.txt')
const lines = fs.readFileSync(SRC, 'utf8').split(/\r?\n/)
const CATS = ['UR', 'OBC-NCL', 'SC', 'ST', 'EWS', 'Sikh', 'Christian'] // count towards intake
const EXTRA = ['PwBD', 'CW', 'KM'] // supernumerary seats on top of intake

const colleges = []
let cur = null, pending = null
const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,)\/])/g, '$1').replace(/\(\s+/g, '(').trim()

function flush() {
  if (!pending) return
  const nums = pending.text.match(/(\s+\d+){10}\s*$/)
  if (!nums) return // still waiting for the numbers (name wraps onto the next line)
  const v = nums[0].trim().split(/\s+/).map(Number)
  const name = clean(pending.text.slice(0, nums.index))
  const seats = Object.fromEntries(CATS.map((c, i) => [c, v[i]]))
  const extra = Object.fromEntries(EXTRA.map((c, i) => [c, v[7 + i]]))
  cur.programmes.push({ name, intake: v.slice(0, 7).reduce((a, b) => a + b, 0), seats, extra })
  pending = null
}

for (const raw of lines) {
  const line = raw.replace(/\f/g, '')
  const t = line.trim()
  if (!t) continue
  // college heading: deeply indented, not a header row, not a number row
  if (/^\s{30,}\S/.test(line) && !/^(OBC-|S\.No\.|\d|[ivx]+$)/i.test(t) && !/\d+\s*$/.test(t) && t.length > 4) {
    if (pending) pending = null
    cur = { name: t.replace(/\s*\((W|M)\)\s*$/i, ''), women: /\(W\)\s*$/i.test(t), heading: t, programmes: [] }
    colleges.push(cur)
    continue
  }
  if (!cur || /^S\.No\.|^OBC-$/.test(t)) continue
  const m = t.match(/^(\d+)\.\s+(.*)$/)
  if (m) { pending = { text: m[2] }; flush(); continue }
  if (pending) { pending.text += ' ' + t; flush() }
}

const real = colleges.filter((c) => c.programmes.length)
const dropped = colleges.filter((c) => !c.programmes.length).map((c) => c.heading)
fs.writeFileSync(path.join(DIR, 'seat-matrix-ug.json'), JSON.stringify({
  source: 'https://admission.uod.ac.in/userfiles/downloads/03-07-2026-UGSeatMatrix2026.pdf',
  session: '2026-27', categories: CATS, supernumerary: EXTRA, colleges: real,
}, null, 1))
const progs = real.flatMap((c) => c.programmes)
console.log(`${real.length} colleges, ${progs.length} college-programme rows, ${new Set(progs.map((p) => p.name)).size} distinct programme names, ${progs.reduce((a, p) => a + p.intake, 0)} seats`)
console.log('women\'s colleges:', real.filter((c) => c.women).length)
if (dropped.length) console.log('headings with no rows (check):', dropped.slice(0, 15))
