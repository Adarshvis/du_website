/**
 * Template 5 (du) interior pages: one du-pages document for every internal link used by the du
 * header / footer / home page, with University of Delhi wording, so the du site never falls back to
 * another template's (USF) content. Idempotent: upserted by slug, so edits made in the admin to
 * pages with other slugs are untouched (pages seeded here are overwritten on re-run).
 *
 * Usage: npm run seed:du-pages
 */
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'
import { paragraph, rich, textNode, list, linkNode } from '../lib/bridge/rich'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)

const P = (t: string) => paragraph([textNode(t)])
const body = (lead: string, ...more: string[]) => rich([P(lead), ...more.map(P)])
const bodyH = (parts: (string | [string])[]) => rich(parts.map((p) => (Array.isArray(p) ? heading(p[0], 'h2') : P(p))))

type Def = { slug: string; title: string; section?: [string, string]; lead: string; more?: string[]; related?: [string, string][]; cta?: [string, string, string] }

const SEC = {
  about: ['About', '/about-du'] as [string, string],
  acad: ['Academics', '/courses-syllabi'] as [string, string],
  adm: ['Admissions', '/admissions'] as [string, string],
  res: ['Research', '/research-profile'] as [string, string],
  life: ['Campus Life', '/campus-life'] as [string, string],
  news: ['News & Events', '/news'] as [string, string],
}

const R = {
  about: ['About DU', '/about-du'], vc: ["VC's message", '/about-du/vc-message'], naac: ['NAAC', '/about-du/du-naac'], nirf: ['DU in NIRF', '/du-nirf'],
  courses: ['Courses & Syllabi', '/courses-syllabi'], colleges: ['Colleges', '/academics/colleges'], depts: ['Departments', '/departments'],
  adm: ['Admissions', '/admissions'], portal: ['Admission Portal', 'https://admission.uod.ac.in/'], research: ['Research profile', '/research-profile'],
  campus: ['Campus life', '/campus-life'], news: ['News', '/news'], events: ['Events', '/events'], contact: ['Contact', '/contact'],
} as Record<string, [string, string]>

const DEFS: Def[] = [
  { slug: 'about-du', title: 'About the University of Delhi', section: SEC.about, lead: 'Established in 1922, the University of Delhi is one of India’s premier public universities — a collegiate university with more than 90 colleges, 16 faculties and a large number of departments and centres spread across its North, South, East and West campuses.', more: ['The University is accredited NAAC A++ and has been recognised as an Institution of Eminence. It teaches hundreds of thousands of undergraduate, postgraduate and research students, and its alumni include leaders in public life, science, the arts, business and sport.'], related: [R.vc, R.naac, R.nirf, ['Administration', '/administration']] },
  { slug: 'about', title: 'About', section: SEC.about, lead: 'Learn about the University of Delhi — its history, vision, leadership, rankings and accreditation.', related: [R.about, R.vc, R.naac, R.nirf] },
  { slug: 'about-du/mission-vision', title: 'Mission & Vision', section: SEC.about, lead: 'The University of Delhi aims to provide high-quality, accessible education, to advance knowledge through research, and to serve society through outreach and public engagement.', more: ['Its mission is to nurture critical thinking, creativity and ethical leadership in students from every background, and to remain a national centre of excellence in teaching and scholarship.'], related: [R.about, R.vc] },
  { slug: 'about-du/vc-message', title: 'Vice-Chancellor’s message', section: SEC.about, lead: 'A message from the Vice-Chancellor to students, faculty, staff and alumni of the University of Delhi.', more: ['The University’s strength lies in its people and its collegiate community. We welcome you to a university that has shaped generations of scholars and leaders, and that continues to grow in research, innovation and social responsibility.'], related: [R.about, ['Administration', '/administration']] },
  { slug: 'about-du/du-naac', title: 'NAAC accreditation', section: SEC.about, lead: 'The University of Delhi is accredited with the highest grade, A++, by the National Assessment and Accreditation Council (NAAC).', more: ['Accreditation reports, institutional data and related documents are maintained by the University’s Internal Quality Assurance Cell.'], related: [R.about, R.nirf] },
  { slug: 'du-nirf', title: 'DU in the NIRF rankings', section: SEC.about, lead: 'The National Institutional Ranking Framework (NIRF) ranks higher-education institutions in India. The University of Delhi and its colleges feature prominently across the university, college and discipline-wise categories.', related: [R.about, ['DU ranking', '/du-ranking'], R.naac] },
  { slug: 'du-ranking', title: 'DU ranking', section: SEC.about, lead: 'National and international rankings in which the University of Delhi and its colleges feature.', related: [R.nirf, R.naac, R.about] },
  { slug: 'administration', title: 'Administration', section: SEC.about, lead: 'The University is governed by its statutory bodies and administered by the Vice-Chancellor, the Registrar and the University’s officers, deans and committees.', related: [['Committees', '/committees'], R.vc, R.contact] },
  { slug: 'committees', title: 'Committees', section: SEC.about, lead: 'Statutory and standing committees of the University of Delhi, including grievance redressal, ethics, academic and administrative committees.', related: [['Administration', '/administration'], R.about] },
  { slug: 'academics', title: 'Academics', section: SEC.acad, lead: 'Explore the University of Delhi’s faculties, departments, colleges, courses and syllabi.', related: [R.courses, R.colleges, R.depts, ['Libraries', '/academics/libraries']] },
  { slug: 'courses-syllabi', title: 'Courses & Syllabi', section: SEC.acad, lead: 'Find undergraduate, postgraduate, M.Phil. and Ph.D. programmes offered by the University and its colleges, together with their syllabi.', more: ['Undergraduate programmes follow the NEP 2020 Undergraduate Curriculum Framework (UGCF 2022); postgraduate programmes follow the PGCF 2024 framework.'], related: [['UGCF 2022 syllabi', '/nep-ugcf-2022-syllabi'], ['Courses calendar', '/academics/courses-calendar'], R.depts, R.colleges] },
  { slug: 'nep-ugcf-2022-syllabi', title: 'NEP UGCF 2022 syllabi', section: SEC.acad, lead: 'Syllabi for undergraduate programmes under the National Education Policy 2020 Undergraduate Curriculum Framework (UGCF 2022).', related: [R.courses, R.depts] },
  { slug: 'academics/courses-calendar', title: 'Courses calendar', section: SEC.acad, lead: 'Key academic dates — admissions, semester start, examinations and results — published by the University of Delhi.', related: [['Events', '/events'], R.courses, R.adm] },
  { slug: 'calendar', title: 'Calendar', section: SEC.news, lead: 'Academic and event calendar of the University of Delhi.', related: [['Courses calendar', '/academics/courses-calendar'], R.events] },
  { slug: 'academics/colleges', title: 'Colleges', section: SEC.acad, lead: 'More than 90 colleges are affiliated with the University of Delhi, across all its campuses — from Acharya Narendra Dev College and Daulat Ram College to Hindu College, St. Stephen’s College and Sri Venkateswara College.', related: [R.depts, R.courses, R.adm] },
  { slug: 'departments', title: 'Departments', section: SEC.acad, lead: 'The University’s academic departments and centres are organised into 16 faculties, covering the sciences, humanities, social sciences, commerce, law, medicine and more.', related: [R.colleges, R.courses, R.research] },
  { slug: 'academics/libraries', title: 'Libraries', section: SEC.acad, lead: 'The DU Library System and the DU eLibrary give students and researchers access to books, journals, e-resources and research information systems.', related: [['E-journals', '/du-e-journals'], R.research, R.courses] },
  { slug: 'du-e-journals', title: 'DU e-journals', section: SEC.acad, lead: 'Electronic journals and databases available to members of the University of Delhi community through the DU Library System.', related: [['Libraries', '/academics/libraries'], R.research] },
  { slug: 'academics/undergraduate-graduate-studies', title: 'Undergraduate & postgraduate studies', section: SEC.acad, lead: 'Undergraduate and postgraduate programmes at the University of Delhi across its faculties and colleges.', related: [R.courses, ['Post-graduate', '/post-graduate'], R.adm] },
  { slug: 'post-graduate', title: 'Post-graduate programmes', section: SEC.acad, lead: 'Master’s programmes offered by the University’s departments and colleges, under the NEP 2020 PGCF 2024 framework.', related: [R.courses, R.depts, R.adm] },
  { slug: 'admissions', title: 'Admissions', section: SEC.adm, lead: 'Admission to undergraduate, postgraduate and research programmes at the University of Delhi is handled through the University’s online Admission Portal.', more: ['Check programme eligibility, important dates and bulletins of information, then register and apply on the portal.'], related: [R.portal, ['Freshmen', '/admissions/freshmen'], ['International students', '/admissions/international'], R.courses], cta: ['Ready to apply?', 'Open the Admission Portal', 'https://admission.uod.ac.in/'] },
  { slug: 'admissions/freshmen', title: 'Freshmen', section: SEC.adm, lead: 'Everything a first-year student needs — how to apply, what to expect at your college, and how to settle in at the University of Delhi.', related: [R.adm, R.portal, R.colleges, R.campus] },
  { slug: 'admissions/international', title: 'International students', section: SEC.adm, lead: 'The Foreign Students’ Registry supports international applicants and students with admissions, visas, accommodation and orientation.', related: [R.adm, R.contact, R.colleges] },
  { slug: 'financial-aid/apply', title: 'Financial aid — apply', section: SEC.adm, lead: 'Scholarships, fee concessions and other financial support are available to eligible students. Applications for the new cycle are now open.', related: [['Get started', '/financial-aid/getstarted'], R.adm, R.contact] },
  { slug: 'financial-aid/getstarted', title: 'Financial aid — get started', section: SEC.adm, lead: 'Learn which scholarships and concessions you may be eligible for, and what documents you will need to apply.', related: [['Apply for aid', '/financial-aid/apply'], R.adm] },
  { slug: 'research-profile', title: 'Research profile', section: SEC.res, lead: 'The University of Delhi is a leading centre for research, with active programmes across the sciences, humanities and social sciences, supported by national and international funding agencies.', related: [['Major areas of research', '/major-areas-of-research'], ['Research opportunities', '/research-opportunities'], ['Thesis repository', '/thesis-repository'], ['Undergraduate research', '/research-innovation/undergraduate-research']] },
  { slug: 'research', title: 'Research', section: SEC.res, lead: 'Research, innovation and entrepreneurship at the University of Delhi.', related: [R.research, ['Major areas', '/major-areas-of-research'], ['Opportunities', '/research-opportunities']] },
  { slug: 'major-areas-of-research', title: 'Major areas of research', section: SEC.res, lead: 'Research at the University of Delhi spans life sciences, physical sciences, social sciences, humanities, commerce, law, medical sciences and interdisciplinary fields.', related: [R.research, R.depts] },
  { slug: 'research-opportunities', title: 'Research opportunities', section: SEC.res, lead: 'Ph.D. and M.Phil. programmes, fellowships, research grants and collaborations are available to scholars at the University of Delhi.', related: [R.research, ['Thesis repository', '/thesis-repository'], R.depts] },
  { slug: 'research-innovation/undergraduate-research', title: 'Undergraduate research', section: SEC.res, lead: 'Undergraduate research gives students the chance to explore what excites them, work with faculty mentors, and prepare for postgraduate study, a career, or something unexpected.', more: ['Students can take part in departmental projects, college research initiatives and innovation programmes during their degree.'], related: [R.research, ['Research opportunities', '/research-opportunities'], R.courses] },
  { slug: 'thesis-repository', title: 'Thesis repository', section: SEC.res, lead: 'Doctoral and M.Phil. theses of the University of Delhi are made available through the Shodhganga thesis repository.', related: [R.research, ['Libraries', '/academics/libraries']] },
  { slug: 'campus-life', title: 'Campus life', section: SEC.life, lead: 'Life at the University of Delhi goes well beyond the classroom — societies, sport, culture, festivals and a city that never stops.', related: [['Activities & programs', '/campus-life/activities-programs'], ['Arts & culture', '/campus-life/arts-culture'], ['Athletics & fitness', '/campus-life/athletics-fitness'], ['Health & safety', '/campus-life/health-safety']] },
  { slug: 'campus-life/activities-programs', title: 'Activities & programs', section: SEC.life, lead: 'Student societies, NCC and NSS units, clubs, fests and community programmes run throughout the year across DU’s colleges and departments.', related: [R.campus, R.events] },
  { slug: 'campus-life/arts-culture', title: 'Arts & culture', section: SEC.life, lead: 'Theatre, music, dance, film, literature and the visual arts are central to college life at the University of Delhi.', related: [R.campus, ['Gallery', '/gallery']] },
  { slug: 'campus-life/athletics-fitness', title: 'Athletics & fitness', section: SEC.life, lead: 'DU’s sports facilities, teams and Fit India initiatives support students who want to compete or simply stay active.', related: [R.campus, ['Health & safety', '/campus-life/health-safety']] },
  { slug: 'campus-life/health-safety', title: 'Health & safety', section: SEC.life, lead: 'The Health Centre, counselling, and safety and grievance-redressal cells support the wellbeing of students, faculty and staff.', related: [R.campus, R.contact] },
  { slug: 'central-placement', title: 'Central placement', section: SEC.life, lead: 'The Central Placement Cell connects DU students with employers and internship opportunities.', related: [R.campus, ['Careers', '/careers']] },
  { slug: 'careers', title: 'Careers', section: SEC.about, lead: 'Teaching, non-teaching and research positions and recruitment notices at the University of Delhi.', related: [['Administration', '/administration'], R.contact] },
  { slug: 'news', title: 'News & notices', section: SEC.news, lead: 'The latest news, notices and announcements from the University of Delhi.', related: [R.events, ['Calendar', '/calendar'], ['Gallery', '/gallery']] },
  { slug: 'news/student-life', title: 'Student life news', section: SEC.news, lead: 'Stories about student achievements, societies and campus activity at the University of Delhi.', related: [R.news, R.campus] },
  { slug: 'events', title: 'Events', section: SEC.news, lead: 'Seminars, conferences, festivals and cultural events at the University of Delhi.', related: [R.news, ['Calendar', '/calendar']] },
  { slug: 'gallery', title: 'Gallery', section: SEC.news, lead: 'Photographs from the University of Delhi’s campuses, events and heritage buildings.', related: [['Film gallery', '/gallery/film'], R.events] },
  { slug: 'gallery/film', title: 'Film gallery', section: SEC.news, lead: 'Videos and films from the University of Delhi.', related: [['Gallery', '/gallery'], R.events] },
  { slug: 'tender/college', title: 'Tenders', section: SEC.about, lead: 'Tender notices issued by the University’s offices, departments, centres, hostels and colleges.', related: [R.news, R.contact] },
  { slug: 'contact', title: 'Contact', section: SEC.about, lead: 'University of Delhi, Benito Juarez Marg, South Campus, New Delhi — 110021.', more: ['Phone: +91 11 2700 6900. Email: registrar@du.ac.in.'], related: [R.about, ['Administration', '/administration']] },
  { slug: 'a-z', title: 'A–Z index', lead: 'An alphabetical index of the University of Delhi’s departments, offices and services.', related: [R.about, R.colleges, R.depts] },
  { slug: 'privacy-policies', title: 'Privacy policy', lead: 'How the University of Delhi collects, uses and protects personal information on this website.', related: [['Disclaimer', '/disclaimer'], R.contact] },
  { slug: 'disclaimer', title: 'Disclaimer', lead: 'This website is maintained by the University of Delhi. Content is provided for general information; please verify important details with the relevant office.', related: [['Privacy policy', '/privacy-policies'], R.contact] },
]

for (const d of DEFS) {
  const crumbs = [{ label: 'Home', url: '/' }, ...(d.section ? [{ label: d.section[0], url: d.section[1] }] : []), { label: d.title }]
  const layout: any[] = [
    { blockType: 'duHeading', text: d.title, level: 'h2' },
    { blockType: 'duRich', body: body(d.lead, ...(d.more || [])), sec: { band: 'white' } },
  ]
  if (d.related?.length) {
    layout.push({ blockType: 'duRich', head: { title: 'Related pages' }, body: rich([list(d.related.map(([label, url]) => [linkNode({ label, url })]))]), sec: { band: 'white' } })
  }
  if (d.cta) layout.push({ blockType: 'duCta', heading: d.cta[0], button: { label: d.cta[1], url: d.cta[2], newTab: true } })
  const data = { title: d.title, slug: d.slug, metaDescription: d.lead.slice(0, 200), breadcrumbs: crumbs, layout } as any
  const found = await payload.find({ collection: 'du-pages', where: { slug: { equals: d.slug } }, limit: 1, depth: 0 })
  if (found.docs[0]) await payload.update({ collection: 'du-pages', id: found.docs[0].id as any, data })
  else await payload.create({ collection: 'du-pages', data })
  log(`${found.docs[0] ? 'updated' : 'created'} ${d.slug}`)
}
log(`Done (${DEFS.length} pages).`)
process.exit(0)
