/**
 * Template 5 directory pages: puts the interactive directory blocks (data in src/data/du/) on their
 * existing routes. Run after seed:du-pages, which creates the pages.
 *
 * Usage: pnpm seed:du-directories
 */
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })

const PAGES = [
  {
    slug: 'departments',
    title: 'Departments',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Departments' }],
    layout: [{ blockType: 'duDepartments', title: 'Departments' }],
  },
  {
    slug: 'academics/colleges',
    title: 'Colleges',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Colleges' }],
    layout: [{ blockType: 'duColleges', title: 'Colleges' }],
  },
  {
    slug: 'programmes',
    title: 'Programmes',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Programmes' }],
    layout: [{ blockType: 'duProgrammes', title: 'Programmes' }],
  },
]

for (const p of PAGES) {
  const found = await payload.find({ collection: 'du-pages', where: { slug: { equals: p.slug } }, limit: 1 })
  const doc = found.docs[0]
  if (doc) await payload.update({ collection: 'du-pages', id: doc.id, data: p as any })
  else await payload.create({ collection: 'du-pages', data: p as any })
  console.log(`${doc ? 'updated' : 'created'} /${p.slug}`)
}
process.exit(0)
