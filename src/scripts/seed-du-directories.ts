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
  {
    slug: 'centersinstitutes',
    title: 'Centres & Institutes',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Centres & Institutes' }],
    layout: [{ blockType: 'duCentres', title: 'Centres & Institutes' }],
  },
  {
    slug: 'a-z',
    title: 'Site Map',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Site Map' }],
    layout: [{ blockType: 'duSitemap', title: 'Site Map' }],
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
// Header menu: "Programmes" first under Courses & Syllabi (DU's syllabus pages follow), and next to
// "Courses & Syllabi" in the Academics menu. Added once; existing links are left as they are.
const header: any = await payload.findGlobal({ slug: 'du-header', depth: 0 })
const PROG = { label: 'Programmes', url: '/programmes' }
let added = 0
for (const item of header.nav || []) {
  for (const g of item.groups || []) {
    const links: any[] = g.links || []
    if (links.some((l) => l.url === PROG.url)) continue
    if (item.label === 'Courses & Syllabi' && links.some((l) => l.url === '/nep-ugcf-2022-syllabi')) { links.unshift({ ...PROG }); added++ }
    else {
      const i = links.findIndex((l) => l.url === '/courses-syllabi')
      if (i >= 0) { links.splice(i + 1, 0, { ...PROG }); added++ }
    }
  }
}
if (added) await payload.updateGlobal({ slug: 'du-header', data: { nav: header.nav } })
console.log(`header: ${added ? `added Programmes to ${added} menu group(s)` : 'Programmes already in the menu'}`)
// Home page quick-access cards: "Programmes" first, and (for now) no Academic Bank of Credits card, so
// there are still 6. Done once; the other cards are left as they are.
const home: any = (await payload.find({ collection: 'du-pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })).docs[0]
const heroBlock = home?.layout?.find((b: any) => b.blockType === 'duHero')
const isAbc = (t: any) => /Academic Bank of Credits/i.test(t.title || '')
if (heroBlock && (!(heroBlock.tasks || []).some((t: any) => t.url === '/programmes') || (heroBlock.tasks || []).some(isAbc))) {
  const rest = (heroBlock.tasks || []).filter((t: any) => t.url !== '/programmes' && !isAbc(t)).map(({ id, ...t }: any) => t)
  heroBlock.tasks = [{ icon: 'layers', title: 'Programmes', sub: 'Every UG, PG and Ph.D. programme', url: '/programmes' }, ...rest].slice(0, 6)
  await payload.update({ collection: 'du-pages', id: home.id, data: { layout: home.layout } as any })
  console.log(`home: quick-access cards now ${heroBlock.tasks.map((t: any) => t.title).join(' · ')}`)
} else console.log('home: Programmes card already there')
process.exit(0)
