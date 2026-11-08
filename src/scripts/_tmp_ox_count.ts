import { getPayload } from 'payload'
import config from '@payload-config'
const payload = await getPayload({ config })
const pages = await payload.find({ collection: 'ox-pages', limit: 100, depth: 0, select: { slug: true, title: true } as any })
console.log('ox-pages', pages.totalDocs, pages.docs.map((d: any) => d.slug).join(', '))
const news = await payload.find({ collection: 'news', limit: 5, depth: 0 })
console.log('news', news.totalDocs, news.docs.map((d: any) => d.slug).join(', '))
const ev = await payload.find({ collection: 'events', limit: 5, depth: 0 })
console.log('events', ev.totalDocs, ev.docs.map((d: any) => d.slug).join(', '))
const m = await payload.find({ collection: 'ox-media', limit: 1, depth: 0 })
console.log('ox-media', m.totalDocs)
process.exit(0)
