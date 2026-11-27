import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
const OX = 'reference/oxford-live-2026-11/sections', DU = 'C:/Users/jagdish/AppData/Local/Temp/claude/0f88b9a9e5036ad4/5e186da0-0784-4e5b-a75a-7671450cf94a/scratchpad/du-sec', OUT = 'docs/du-redesign/screens/compare'
mkdirSync(OUT, { recursive: true })
const pairs = [['1-header-and-hero', '01-header-and-hero-desktop.jpg', 'header-hero.png'], ['2-start-journey-and-tasks', '02-start-your-journey-course-search-desktop.jpg', 'tasks.png'], ['3-news-cards', '03-latest-news-desktop.jpg', 'news-cards.png'], ['4-explore', '11-explore-the-university-desktop.jpg', 'explore.png'], ['5-feature-split', '05-what-you-make-it-audience-cards-desktop.jpg', 'feature.png'], ['6-footer', '13-footer-desktop.jpg', 'footer.png']]
const W = 1440, label = (t, bg) => Buffer.from(`<svg width="${W}" height="56"><rect width="100%" height="100%" fill="${bg}"/><text x="24" y="37" font-family="Arial" font-size="24" font-weight="700" fill="#fff">${t}</text></svg>`)
for (const [name, ox, du] of pairs) {
  const a = await sharp(`${OX}/${ox}`).resize({ width: W }).toBuffer(), b = await sharp(`${DU}/${du}`).resize({ width: W }).toBuffer()
  const ha = (await sharp(a).metadata()).height, hb = (await sharp(b).metadata()).height
  await sharp({ create: { width: W, height: ha + hb + 112 + 24, channels: 3, background: '#ffffff' } })
    .composite([{ input: label('OXFORD (ox.ac.uk, live)', '#002147'), top: 0, left: 0 }, { input: a, top: 56, left: 0 }, { input: label('DU MOCK-UP (revision 3: Newsreader + carousel)', '#652b7c'), top: 56 + ha + 24, left: 0 }, { input: b, top: 56 + ha + 24 + 56, left: 0 }])
    .png().toBuffer().then((buf) => sharp(buf).resize({ width: 1100 }).jpeg({ quality: 72 }).toFile(`${OUT}/${name}.jpg`))
  console.log(name, ha, hb)
}
