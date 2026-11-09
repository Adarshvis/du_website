process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import { getPayload } from 'payload'
const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const out = process.argv[2]
const snap: any = {}
for (const slug of ['ox-header', 'ox-footer', 'ox-theme-settings', 'site-settings'] as const) snap[slug] = await payload.findGlobal({ slug, depth: 0 })
fs.writeFileSync(out, JSON.stringify(snap, null, 2))
const media = await payload.find({ collection: 'ox-media', limit: 200, depth: 0 })
console.log('ox-media count', media.totalDocs, media.docs.slice(0, 8).map((m: any) => `${m.id}:${m.filename}:${m.mimeType}`).join(' | '))
const users = await payload.find({ collection: 'users', limit: 5, depth: 0 })
console.log('users', users.docs.map((u: any) => u.email))
const pages = await payload.find({ collection: 'ox-pages', limit: 100, depth: 0, select: { slug: true, title: true } as any })
console.log('ox-pages', pages.totalDocs, pages.docs.map((p: any) => `${p.id}:${p.slug}`).join(' '))
const news = await payload.find({ collection: 'news', limit: 3, depth: 0 })
console.log('news', news.docs.map((p: any) => `${p.id}:${p.slug}`).join(' '))
const ev = await payload.find({ collection: 'events', limit: 3, depth: 0 })
console.log('events', ev.docs.map((p: any) => `${p.id}:${p.slug}`).join(' '))
process.exit(0)
