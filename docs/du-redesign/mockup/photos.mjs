// Photo trial (26 Nov 2026): swaps DU's text-heavy poster images for real photographs from the DU
// photo gallery (https://glimpses.du.ac.in, Piwigo), WITHOUT any layout change.
// Output: mockup/img/photos/*.webp + img/photos.json (DU image path -> photo), then
//   node docs/du-redesign/mockup/build.mjs --photos   ->  index-photos.html
// Originals are cached in proto-du/glimpses/ (not committed).
import sharp from 'sharp'
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import path from 'node:path'

const DIR = 'docs/du-redesign/mockup', CACHE = 'proto-du/glimpses', OUT = `${DIR}/img/photos`
mkdirSync(CACHE, { recursive: true }); mkdirSync(OUT, { recursive: true })
const map = JSON.parse(readFileSync(`${DIR}/img/map.json`, 'utf8'))
const slotToRel = Object.fromEntries(Object.entries(map).map(([rel, p]) => [path.basename(p, path.extname(p)), rel]))

// slot -> [glimpses image id, width, note]. "event" = a photo of that very event; "stand-in" = campus photo.
const PICKS = {
  'hero-1': [2344, 1600, 'stand-in: Vice Regal Lodge illuminated (103rd Convocation not yet on glimpses)'],
  'hero-2': [1253, 1600, 'stand-in: students in the library (Campus Life)'],
  'hero-3': [1237, 1600, 'stand-in: students (Campus Life)'],
  'hero-4': [11654, 1600, 'event: Viksit Bharat: Hindi bhasha aur sahitya, 8 Sep 2026'],
  'hero-5': [11688, 1600, 'event: Cyber Satarkta 1.0, Oct 2026'],
  'act-recent-2': [11689, 640, 'event: Cyber Satarkta 1.0'],
  'gallery-1': [2596, 1200, 'Vice Regal Lodge, side view (DU Photo Album)'],
  'gallery-2': [1250, 1200, 'Department of Zoology'],
  'gallery-3': [1235, 1200, 'heritage corridor (Campus Life)'],
  'service-1': [1254, 640, 'library computers (Campus Life)'],
  'service-2': [1242, 640, 'students (Campus Life)'],
  'service-3': [1239, 640, 'students (Campus Life)'],
  'service-4': [11680, 640, 'event: Cyber Satarkta 1.0 demo'],
  // campus mosaic (26 Nov): new slots, referenced in build.mjs as 'photo:<slot>'
  'mosaic-1': [2597, 1280, 'aerial view of the campus (DU Photo Album 2011)'],
  'mosaic-2': [1241, 900, 'students on campus (Campus Life)'],
  'mosaic-3': [1987, 900, 'event: DU Centenary Run, 18 Nov 2022'],
  // LAPL-inspired sections (26 Nov)
  'college': [2342, 2000, 'Vice Regal Lodge, front lawns (Campus Life)'],
  'spot-1': [135, 1100, 'event: Centenary Year commemorative coin'],
  'spot-2': [2599, 1300, 'NCC cadets on parade (DU Photo Album)'],
  'aud-1': [1240, 800, 'campus gate (Campus Life)'],
  'aud-2': [1243, 800, 'students on campus (Campus Life)'],
  'aud-3': [6410, 800, "event: International Students' Fair, 2019"],
  'aud-4': [1255, 800, 'students in the library (Campus Life)'],
  'aud-5': [1233, 800, 'reading hall (Campus Life)'],
  'aud-6': [9321, 800, 'event: Centenary Alumni Meet, 21 Apr 2023'],
  'pride-1': [2589, 1000, 'students (DU Photo Album)'],
  'pride-2': [1252, 1000, 'students in the library (Campus Life)'],
  'pride-3': [1256, 1000, 'heritage archway (Campus Life)'],
}

const api = async (q) => (await (await fetch(`https://glimpses.du.ac.in/ws.php?format=json&${q}`, { headers: { 'User-Agent': 'Mozilla/5.0' } })).json()).result
const overrides = {}, credits = []
for (const [slot, [id, w, note]] of Object.entries(PICKS)) {
  const rel = slotToRel[slot] || `photo:${slot}` // existing DU image slot, or a new photo-only slot
  // cached per requested width; uses the smallest glimpses size that is really >= w, else the original
  const raw = path.join(CACHE, `${id}-w${w}.jpg`)
  if (!existsSync(raw)) {
    const info = await api(`method=pwg.images.getInfo&image_id=${id}`)
    const get = async (url) => Buffer.from(await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).arrayBuffer())
    const d = Object.values(info.derivatives).filter((x) => x.width >= w).sort((a, b) => a.width - b.width)[0]
    let buf = await get(d?.url || info.element_url)
    if ((await sharp(buf).metadata()).width < Math.min(w, Number(info.width))) buf = await get(info.element_url)
    writeFileSync(raw, buf)
  }
  const dest = `${OUT}/${slot}.webp`
  await sharp(raw).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 74 }).toFile(dest)
  overrides[rel] = `img/photos/${slot}.webp`
  credits.push({ slot, id, page: `https://glimpses.du.ac.in/picture.php?/${id}`, note, kb: Math.round(statSync(dest).size / 1024) })
}
writeFileSync(`${DIR}/img/photos.json`, JSON.stringify({ overrides, credits }, null, 1))
console.table(credits.map(({ slot, id, kb, note }) => ({ slot, id, kb, note })))
