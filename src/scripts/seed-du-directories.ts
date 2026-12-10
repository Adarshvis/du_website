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
  // DU's 9 syllabus pages: one explorer, each page opening its own section
  {
    slug: 'nep-ugcf-2022-syllabi',
    title: 'NEP: UGCF 2022 Syllabi',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'NEP: UGCF 2022 Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'NEP: UGCF 2022' }],
  },
  {
    slug: 'nep-pgcf-2024-syllabi',
    title: 'NEP: PGCF 2024 Syllabi',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'NEP: PGCF 2024 Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'NEP: PGCF 2024' }],
  },
  {
    slug: 'revised-syllabi-2019-2020',
    title: 'Revised Syllabi 2019-20',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Revised Syllabi 2019-20' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Revised 2019-20' }],
  },
  {
    slug: 'revised-cbcs-syllabi',
    title: 'Revised CBCS Syllabi',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Revised CBCS Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Revised CBCS' }],
  },
  {
    slug: 'academics/undergraduate-graduate-studies',
    title: 'Under-Graduate',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Under-Graduate' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Under-Graduate' }],
  },
  {
    slug: 'post-graduate',
    title: 'Post-Graduate',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Post-Graduate' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Post-Graduate' }],
  },
  {
    slug: 'ph.d',
    title: 'Ph.D.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Ph.D.' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Ph.D.' }],
  },
  {
    slug: 'm.phil',
    title: 'M.Phil.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'M.Phil.' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'M.Phil.' }],
  },
  {
    slug: 'other-courses',
    title: 'Other Courses',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Courses & Syllabi', url: '/courses-syllabi' }, { label: 'Other Courses' }],
    layout: [{ blockType: 'duSyllabi', title: 'Courses & Syllabi', level: 'Other Courses' }],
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
