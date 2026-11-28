/**
 * Template 3 (ub) header in the buffalo.edu pattern, with University of Delhi content: five top
 * items, search, "Info for" menu, Apply + Give pills. Usage: npm run seed:ub-header
 */
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'
const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
import path from 'path'
import fs from 'fs'
const L = (label: string, url: string, newTab = false) => ({ label, url, newTab })
const IMG = path.resolve(process.cwd(), 'docs/du-redesign/mockup/img/photos')
async function photo(slot: string, alt: string) {
  const filename = `${slot}.webp`
  const found = await payload.find({ collection: 'ub-media' as any, where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  const file = path.join(IMG, filename)
  if (!fs.existsSync(file)) return undefined
  return (await payload.create({ collection: 'ub-media' as any, data: { alt } as any, filePath: file })).id
}
type G = { title: string; links: ReturnType<typeof L>[]; button?: { label: string; url: string } }
const panel = async (label: string, url: string, headline: string, slot: string, alt: string, intro: string, groups: G[], more: ReturnType<typeof L>[] = []) => ({
  label, url, headline, image: await photo(slot, alt), intro, groups, more,
})
await payload.updateGlobal({
  slug: 'ub-header',
  data: {
    siteName: 'University of Delhi',
    tagline: 'An Institution of Eminence',
    nav: [
      await panel('DU at a Glance', '/about-du', 'A century of learning with national impact', 'college', 'The Viceregal Lodge, University of Delhi',
        'Established in 1922, the University of Delhi is one of India’s premier public universities, a collegiate university with more than 90 colleges and 16 faculties, recognised as an Institution of Eminence.',
        [
          { title: 'NAAC A++ accredited', links: [L('About DU', '/about-du'), L('Mission & Vision', '/about-du/mission-vision'), L('Vice-Chancellor’s message', '/about-du/vc-message'), L('DU in NIRF', '/du-nirf')] },
          { title: 'Where we are', links: [L('Our campuses', '/academics/colleges'), L('Administration', '/administration')], button: { label: 'Visit DU', url: '/contact' } },
        ], [L('Resources for the Delhi community', '/news')]),
      await panel('Academics', '/courses-syllabi', 'Programmes across 16 faculties', 'aud-4', 'Students in a University of Delhi library',
        'Explore undergraduate, postgraduate and research programmes offered by the University’s departments and 90+ colleges, under the NEP 2020 curriculum frameworks.',
        [
          { title: 'Study at DU', links: [L('Courses & Syllabi', '/courses-syllabi'), L('Departments', '/departments'), L('Libraries', '/academics/libraries'), L('UG & PG studies', '/academics/undergraduate-graduate-studies')] },
          { title: 'Find your college', links: [L('Colleges', '/academics/colleges'), L('Courses calendar', '/academics/courses-calendar')], button: { label: 'Browse colleges', url: '/academics/colleges' } },
        ]),
      await panel('Research', '/research-profile', 'Research that shapes the nation', 'gallery-2', 'The Department of Zoology, University of Delhi',
        'Researchers at Delhi work across the sciences, humanities and social sciences, supported by national and international funding agencies.',
        [
          { title: 'Research at DU', links: [L('Research profile', '/research-profile'), L('Major areas of research', '/major-areas-of-research'), L('Research opportunities', '/research-opportunities'), L('Thesis repository', '/thesis-repository')] },
          { title: 'For students', links: [L('Undergraduate research', '/research-innovation/undergraduate-research')], button: { label: 'Explore research', url: '/research-profile' } },
        ]),
      await panel('Life at DU', '/campus-life', 'More than the classroom', 'aud-2', 'Students on the University of Delhi campus',
        'Societies, sport, culture and festivals fill the year across DU’s colleges and campuses.',
        [
          { title: 'Student life', links: [L('Activities & programs', '/campus-life/activities-programs'), L('Arts & culture', '/campus-life/arts-culture'), L('Athletics & fitness', '/campus-life/athletics-fitness'), L('Health & safety', '/campus-life/health-safety')] },
          { title: 'What’s on', links: [L('News', '/news'), L('Events', '/events')], button: { label: 'See events', url: '/events' } },
        ]),
      await panel('Admissions', '/admissions', 'Your place at Delhi begins here', 'hero-2', 'Students studying in a University of Delhi library',
        'Undergraduate and postgraduate admissions are handled through the University’s online Admission Portal.',
        [
          { title: 'Ways to apply', links: [L('Admissions', '/admissions'), L('Freshmen', '/admissions/freshmen'), L('International students', '/admissions/international'), L('Financial aid', '/financial-aid/apply')] },
          { title: 'Ready to apply?', links: [L('Admission Portal', 'https://admission.uod.ac.in/', true)], button: { label: 'Apply now', url: 'https://admission.uod.ac.in/' } },
        ]),
    ],
    infoFor: { label: 'Info for', links: [L('Future Students', '/admissions'), L('Current Students', '/campus-life'), L('Faculty and Staff', '/administration'), L('Alumni', '/contact'), L('Visitors', '/contact'), L('Community', '/news')] },
    ctas: [L('Apply', 'https://admission.uod.ac.in/', true), L('Give', '/contact')],
    search: { actionUrl: '/search', param: 'q' },
  } as any,
  depth: 0,
})
console.log('ub-header seeded (buffalo.edu pattern, DU content).')
process.exit(0)
