import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const globals = ['header', 'footer', 'site-settings', 'ox-header', 'ox-footer', 'unique-header', 'unique-footer', 'du-header', 'du-footer', 'ub-header', 'ub-footer']
  for (const g of globals) {
    try {
      const data = await payload.findGlobal({ slug: g as any })
      const str = JSON.stringify(data)
      if (str.includes('Courses Syllabi') || str.includes('Tenders') || str.includes('Amenities')) {
        console.log(`FOUND in global: ${g}`)
      }
    } catch {}
  }

  // Also search pages
  const pages = await payload.find({ collection: 'pages', limit: 100 })
  for (const p of pages.docs) {
    const s = JSON.stringify(p)
    if (s.includes('Courses Syllabi') || s.includes('Amenities')) {
      console.log(`FOUND in pages doc: slug=${p.slug}, title=${p.title}`)
    }
  }

  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
