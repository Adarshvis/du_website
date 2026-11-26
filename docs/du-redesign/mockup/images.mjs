// Makes small WebP copies of the DU images the mock-up uses (from proto-du/assets) into mockup/img/.
import sharp from 'sharp'
import { readFileSync, readdirSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
const d = JSON.parse(readFileSync('docs/du-redesign/mockup/data.json', 'utf8'))
const SRC = 'proto-du/assets/www.du.ac.in', OUT = 'docs/du-redesign/mockup/img'
mkdirSync(OUT, { recursive: true })
const find = (rel) => { if (!rel) return null; const p = path.join(SRC, rel); if (existsSync(p)) return p
  const dir = path.dirname(p); if (!existsSync(dir)) return null; const base = path.basename(rel).slice(0, 55); const hit = readdirSync(dir).find(f => f.startsWith(base)); return hit ? path.join(dir, hit) : null }
const jobs = [
  ...d.hero.map((h, i) => [h.img, `hero-${i + 1}`, i === 0 ? 1600 : 800]),
  ...Object.entries(d.activities).flatMap(([k, arr]) => arr.map((c, i) => [c.img, `act-${k}-${i + 1}`, 640])),
  ...d.gallery.imgs.map((g, i) => [g, `gallery-${i + 1}`, 1200]),
  ...d.services.map((s, i) => [s.img, `service-${i + 1}`, 640]),
]
const map = {}; let inB = 0, outB = 0, missing = []
for (const [rel, name, w] of jobs) {
  const src = find(rel); if (!src) { missing.push(rel); continue }
  const dest = path.join(OUT, name + '.webp')
  await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(dest)
  inB += statSync(src).size; outB += statSync(dest).size; map[rel] = 'img/' + name + '.webp'
}
// logo: keep PNG (transparent), but resized
const logo = find(d.logo); if (logo) { await sharp(logo).resize({ height: 160, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo.png')); map[d.logo] = 'img/logo.png' }
writeFileSync(path.join(OUT, 'map.json'), JSON.stringify(map, null, 1))
console.log(`converted ${Object.keys(map).length} images: ${(inB / 1048576).toFixed(1)} MB -> ${(outB / 1048576).toFixed(2)} MB; missing: ${missing.length ? missing.join(', ') : 'none'}`)
