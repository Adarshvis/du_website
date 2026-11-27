/**
 * Template 5 (du, "DU redesign") demo content: du-header + du-footer globals and a complete `home`
 * page in du-pages that exercises every du block (src/blocks/du/home.ts) with DU-flavoured content.
 * Images are left empty so the du placeholder art shows (upload real photos to the "Template 5 Media"
 * library and attach them in the admin).
 *
 * Idempotent: the home page is upserted by slug; globals are overwritten.
 *
 * Usage: npm run seed:du                 seed globals + home page
 *        npm run seed:du -- --activate   also switch Site Settings → template to "du" (prints old value)
 *        npm run seed:du -- --template X restore Site Settings → template to X (e.g. usf)
 */
process.env.PAYLOAD_PUSH = 'false'
import path from 'path'
import fs from 'fs'
import { getPayload } from 'payload'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)

const L = (label: string, url: string, newTab = false) => ({ label, url, newTab })

/* ---------------------------------------------------------------- real photos (from the mockup)
 * Clean DU campus photographs live in docs/du-redesign/mockup/img/photos/; the activity posters in
 * docs/du-redesign/mockup/img/. Each slot is uploaded once into du-media (idempotent by filename)
 * and attached to the matching block below. Credits: https://glimpses.du.ac.in (see img/photos.json).
 */
const IMG_DIR = path.resolve(process.cwd(), 'docs/du-redesign/mockup/img')
const srcOf = (slot: string) => {
  const inPhotos = path.join(IMG_DIR, 'photos', `${slot}.webp`)
  const inRoot = path.join(IMG_DIR, `${slot}.webp`)
  return fs.existsSync(inPhotos) ? inPhotos : inRoot
}
const ALT: Record<string, string> = {
  'hero-1': 'The illuminated Viceregal Lodge at the University of Delhi',
  'hero-2': 'Students studying in a University of Delhi library',
  'hero-3': 'Students on the University of Delhi campus',
  'act-recent-1': 'Recent activity at the University of Delhi',
  'act-recent-2': 'Cyber Satarkta awareness programme',
  'act-recent-3': 'Recent news at the University of Delhi',
  'act-recent-4': 'Recent news at the University of Delhi',
  'act-awards-1': 'An award ceremony at the University of Delhi',
  'act-awards-2': 'Recognition at the University of Delhi',
  'act-awards-3': 'A faculty member of the University of Delhi',
  'act-awards-4': 'An award at the University of Delhi',
  'act-initiatives-1': 'A University of Delhi biodiversity park',
  'act-initiatives-2': 'A University of Delhi endowment initiative',
  'act-initiatives-3': 'Fit India movement at the University of Delhi',
  'act-initiatives-4': 'Electropreneur Park incubation initiative',
  'spot-1': 'Centenary year commemorative coin',
  'spot-2': 'NCC cadets on parade at the University of Delhi',
  college: 'The Viceregal Lodge and front lawns, University of Delhi',
  'gallery-1': 'The Viceregal Lodge, side view',
  'gallery-2': 'The Department of Zoology, University of Delhi',
  'gallery-3': 'A heritage corridor on campus',
  'aud-1': 'A campus gate at the University of Delhi',
  'aud-2': 'Students on the University of Delhi campus',
  'aud-3': "International Students' Fair at the University of Delhi",
  'aud-4': 'Students in the University of Delhi library',
  'aud-5': 'A reading hall at the University of Delhi',
  'aud-6': 'Centenary alumni meet at the University of Delhi',
  'mosaic-1': 'Aerial view of the University of Delhi campus',
  'mosaic-2': 'Students on the University of Delhi campus',
  'mosaic-3': 'The DU Centenary Run',
  'pride-1': 'Students at the University of Delhi',
  'pride-2': 'Students in the University of Delhi library',
  'pride-3': 'A heritage archway on campus',
  'service-1': 'Library computers at the University of Delhi',
  'service-2': 'Students at the University of Delhi',
  'service-3': 'Students at the University of Delhi',
  'service-4': 'Cyber-security demonstration at the University of Delhi',
}
const mediaCache = new Map<string, number | string>()
async function img(slot: string): Promise<number | string | undefined> {
  if (mediaCache.has(slot)) return mediaCache.get(slot)
  const file = srcOf(slot)
  if (!fs.existsSync(file)) {
    log(`  (image missing for slot "${slot}": ${file})`)
    return undefined
  }
  const filename = `${slot}.webp`
  const found = await payload.find({ collection: 'du-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const doc: any = found.docs[0] || (await payload.create({ collection: 'du-media', data: { alt: ALT[slot] || '' } as any, filePath: file }))
  mediaCache.set(slot, doc.id)
  return doc.id
}

/** Upload an arbitrary file (e.g. the logo PNG) from the mockup img folder into du-media. */
async function upload(file: string, alt = ''): Promise<number | string | undefined> {
  const full = path.join(IMG_DIR, file)
  if (!fs.existsSync(full)) return undefined
  const filename = path.basename(file)
  const found = await payload.find({ collection: 'du-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const doc: any = found.docs[0] || (await payload.create({ collection: 'du-media', data: { alt } as any, filePath: full }))
  return doc.id
}
const logoId = await upload('logo.png', 'University of Delhi')

/* -------- restore template (used to revert after a preview) -------- */
const tIdx = process.argv.indexOf('--template')
if (tIdx !== -1 && process.argv[tIdx + 1]) {
  await payload.updateGlobal({ slug: 'site-settings', data: { siteTemplate: process.argv[tIdx + 1] } as any })
  log(`Site Settings → template set to "${process.argv[tIdx + 1]}".`)
  process.exit(0)
}

/* ============================================================ du-header */
await payload.updateGlobal({
  slug: 'du-header',
  data: {
    branding: { siteName: 'University of Delhi', logo: logoId },
    utility: {
      recruit: L('Administration', '/administration'),
      quickLinks: [
        L('Admission Portal', 'https://admission.uod.ac.in/'),
        L('Courses calendar', '/academics/courses-calendar'),
        L('Notice board', '/news'),
        L('Tenders', '/tender/college'),
        L('Careers', '/careers'),
        L('Contact', '/contact'),
      ],
      hindiUrl: 'https://hindi.du.ac.in/',
    },
    search: { placeholder: 'Search', action: '/search' },
    cta: L('Apply now', 'https://admission.uod.ac.in/'),
    nav: [
      { label: 'About', groups: [{ heading: 'The University', links: [L('About DU', '/about-du'), L('Mission & Vision', '/about-du/mission-vision'), L("VC's message", '/about-du/vc-message'), L('Administration', '/administration'), L('NAAC', '/about-du/du-naac')] }] },
      { label: 'Academics', groups: [{ heading: 'Study', links: [L('Courses & Syllabi', '/courses-syllabi'), L('Colleges', '/academics/colleges'), L('Departments', '/departments'), L('Libraries', '/academics/libraries'), L('UG & PG studies', '/academics/undergraduate-graduate-studies')] }] },
      { label: 'Admissions', groups: [{ heading: 'Apply', links: [L('Admissions', '/admissions'), L('Freshmen', '/admissions/freshmen'), L('International', '/admissions/international'), L('Admission Portal', 'https://admission.uod.ac.in/'), L('UG syllabi (UGCF 2022)', '/nep-ugcf-2022-syllabi')] }] },
      { label: 'Research', groups: [{ heading: 'Research', links: [L('Research profile', '/research-profile'), L('Major areas', '/major-areas-of-research'), L('Opportunities', '/research-opportunities'), L('UG research', '/research-innovation/undergraduate-research'), L('Thesis repository', '/thesis-repository')] }] },
      { label: 'Campus Life', groups: [{ heading: 'Life at DU', links: [L('Campus life', '/campus-life'), L('Activities & programs', '/campus-life/activities-programs'), L('Arts & culture', '/campus-life/arts-culture'), L('Athletics & fitness', '/campus-life/athletics-fitness'), L('Health & safety', '/campus-life/health-safety')] }] },
      { label: 'News & Events', groups: [{ heading: 'Updates', links: [L('News', '/news'), L('Events', '/events'), L('Calendar', '/calendar'), L('Gallery', '/gallery')] }], alignRight: true },
    ],
    highlights: {
      enabled: true,
      label: 'Highlights',
      items: [
        { ...L('Financial aid — apply for the new cycle', '/financial-aid/apply'), urgent: true },
        L('Undergraduate admissions now open', '/admissions'),
        L('NEP UGCF 2022 syllabi published', '/nep-ugcf-2022-syllabi'),
        L('Explore the courses calendar', '/academics/courses-calendar'),
        L('DU in the NIRF rankings', '/du-nirf'),
      ],
    },
  } as any,
})
log('du-header seeded.')

/* ============================================================ du-footer */
await payload.updateGlobal({
  slug: 'du-footer',
  data: {
    branding: {
      logo: logoId,
      logoAlt: 'University of Delhi — home',
      contacts: [
        { icon: 'map-pin', title: 'University of Delhi', text: 'Benito Juarez Marg, South Campus, New Delhi — 110021' },
        { icon: 'phone', title: 'Phone', text: '+91 11 2700 6900', url: 'tel:+911127006900' },
        { icon: 'mail', title: 'Email', text: 'registrar@du.ac.in', url: 'mailto:registrar@du.ac.in' },
      ],
    },
    columns: [
      { heading: 'About', links: [L('About DU', '/about-du'), L("VC's message", '/about-du/vc-message'), L('Administration', '/administration'), L('NAAC', '/about-du/du-naac')] },
      { heading: 'Academics', links: [L('Courses & Syllabi', '/courses-syllabi'), L('Colleges', '/academics/colleges'), L('Departments', '/departments'), L('Libraries', '/academics/libraries')] },
      { heading: 'Admissions', links: [L('Admissions', '/admissions'), L('Admission Portal', 'https://admission.uod.ac.in/'), L('Financial aid', '/financial-aid/apply'), L('International Students', '/admissions/international')] },
      { heading: 'Quick links', links: [L('Courses calendar', '/academics/courses-calendar'), L('Placement', '/central-placement'), L('E-journals', '/du-e-journals'), L('Careers', '/careers')] },
      { heading: 'Connect', links: [L('Contact', '/contact'), L('News', '/news'), L('Events', '/events'), L('A–Z index', '/a-z')] },
    ],
    social: {
      title: 'Connect with us',
      links: [
        { platform: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
        { platform: 'x', label: 'X (Twitter)', url: 'https://x.com/' },
        { platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
        { platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
        { platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
      ],
    },
    bottomBar: {
      copyrightText: 'University of Delhi',
      showDynamicYear: true,
      legalLinks: [L('Privacy policy', '/privacy-policies'), L('Disclaimer', '/disclaimer'), L('A–Z index', '/a-z'), L('Contact', '/contact')],
    },
  } as any,
})
log('du-footer seeded.')

/* ============================================================ home page */
const sec = (band: 'white' | 'tint' = 'white', anchor?: string) => ({ band, anchor })
const head = (title: string, highlight?: string, link?: any) => ({ title, highlight, link })

const layout: any[] = [
  {
    blockType: 'duHero',
    slides: [
      { image: await img('hero-2'), chip: 'Admissions 2026', title: 'Your place at Delhi begins here', summary: 'Undergraduate and postgraduate admissions for 2026 are now open across 90+ colleges and 16 faculties.', button: L('Explore admissions', '/admissions') },
      { image: await img('hero-1'), chip: 'About DU', title: 'A hundred years of learning and leadership', summary: 'Since 1922, the University of Delhi has shaped scholars, scientists, writers and leaders.', button: L('About the University', '/about-du') },
      { image: await img('hero-3'), chip: 'Research', title: 'An Institution of Eminence', summary: 'Delhi leads in research with NAAC A++ accreditation and a growing global footprint.', button: L('Research at DU', '/research-profile') },
    ],
    tasks: [
      { icon: 'graduation', title: 'Admissions', sub: 'Apply for 2026', url: '/admissions' },
      { icon: 'document', title: 'Courses calendar', sub: 'Dates & schedule', url: '/academics/courses-calendar' },
      { icon: 'calendar', title: 'Notices', sub: 'Latest circulars', url: '/news' },
      { icon: 'building', title: 'Colleges', sub: '90+ colleges', url: '/academics/colleges' },
      { icon: 'book', title: 'Libraries', sub: 'DULS catalogue', url: '/academics/libraries' },
      { icon: 'award', title: 'Departments', sub: 'All departments', url: '/departments' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duFind',
    kicker: 'Start your DU journey',
    heading: 'What can we help you find?',
    placeholder: 'Search courses, colleges, notices…',
    action: '/search',
    coursesLabel: 'Search courses',
    websiteLabel: 'Search the website',
    popularLabel: 'Popular',
    chips: [L('Undergraduate', '/academics/undergraduate-graduate-studies'), L('Postgraduate', '/post-graduate'), L('M.Phil / Ph.D.', '/m.phil'), L('Syllabi', '/courses-syllabi'), L('Colleges', '/academics/colleges'), L('Departments', '/departments')],
    sideLinks: [
      { icon: 'graduation', title: 'Admission portal', sub: 'CSAS & PG registration', url: 'https://admission.uod.ac.in/' },
      { icon: 'document', title: 'Financial aid', sub: 'Apply online', url: '/financial-aid/apply' },
      { icon: 'calendar', title: 'Courses calendar', sub: 'Semester schedule', url: '/academics/courses-calendar' },
      { icon: 'award', title: 'Academics', sub: 'Programmes & resources', url: '/academics' },
      { icon: 'star', title: 'Scholarships', sub: 'Financial support', url: '/financial-aid/getstarted' },
      { icon: 'briefcase', title: 'Careers', sub: 'Work with DU', url: '/careers' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duNotices',
    head: head('Notices'),
    tabs: [
      {
        label: 'Academic',
        notices: [
          { day: '24', month: 'Nov', title: 'Revised academic calendar for the even semester 2025–26', url: '/news', isNew: true },
          { day: '22', month: 'Nov', title: 'Guidelines for CBCS to NEP credit transfer', url: '/news' },
          { day: '20', month: 'Nov', title: 'Last date to submit examination forms extended', url: '/news', tag: 'Exams' },
          { day: '18', month: 'Nov', title: 'Workshop on Outcome-Based Education for faculty', url: '/news' },
          { day: '15', month: 'Nov', title: 'Notification regarding minor and skill-enhancement courses', url: '/news' },
          { day: '12', month: 'Nov', title: 'Reconstitution of the Standing Committee on Academic Matters', url: '/news' },
          { day: '10', month: 'Nov', title: 'Schedule for internal assessment submission', url: '/news' },
          { day: '08', month: 'Nov', title: 'Call for proposals: new value-added courses', url: '/news' },
        ],
      },
      {
        label: 'Examinations',
        notices: [
          { day: '23', month: 'Nov', title: 'Datesheet for November–December 2025 semester examinations', url: '/news', isNew: true },
          { day: '21', month: 'Nov', title: 'Instructions for online examination portal', url: '/news' },
          { day: '19', month: 'Nov', title: 'Centre allotment for practical examinations', url: '/news' },
          { day: '16', month: 'Nov', title: 'Revaluation window now open', url: '/news' },
          { day: '13', month: 'Nov', title: 'Issue of provisional degree certificates', url: '/news' },
          { day: '09', month: 'Nov', title: 'Grievance redressal for examination related matters', url: '/news' },
        ],
      },
      {
        label: 'Administration',
        notices: [
          { day: '24', month: 'Nov', title: 'Refund of fee — last date extended to 30 November', url: '/news', isNew: true, tag: 'Urgent' },
          { day: '20', month: 'Nov', title: 'Tender for campus-wide Wi-Fi upgrade', url: '/news' },
          { day: '17', month: 'Nov', title: 'Office order: revised working hours', url: '/news' },
          { day: '14', month: 'Nov', title: 'Recruitment of non-teaching staff', url: '/news' },
          { day: '11', month: 'Nov', title: 'Empanelment of vendors for 2026', url: '/news' },
        ],
      },
    ],
    eventsTitle: 'Latest events',
    events: [
      { day: '28', month: 'Nov', title: 'Convocation 2026 — registration briefing', url: '/events' },
      { day: '27', month: 'Nov', title: 'International conference on Sustainability Science', url: '/events' },
      { day: '26', month: 'Nov', title: 'Centenary lecture series: Science & Society', url: '/events' },
      { day: '25', month: 'Nov', title: 'Cyber सतर्कता awareness drive', url: '/events' },
      { day: '23', month: 'Nov', title: 'Inter-college cultural festival Antardhvani', url: '/events' },
      { day: '21', month: 'Nov', title: 'Viksit Bharat Young Leaders Dialogue', url: '/events' },
    ],
    eventsMore: L('All events (74)', '/events'),
    sec: sec('tint', 'notices'),
  },
  {
    blockType: 'duFocus',
    head: head('DU in Focus'),
    tabs: [
      {
        label: 'Research',
        feature: { image: await img('act-recent-1'), tag: 'Research', date: '24 Nov 2026', title: 'Delhi researchers map urban heat with open data', url: '/research-profile' },
        items: [
          { image: await img('act-recent-2'), meta: 'Innovation', title: 'New incubation centre backs 20 student start-ups', url: '/research-profile' },
          { image: await img('act-recent-3'), meta: 'Grants', title: 'DU wins national grant for green-hydrogen research', url: '/research-profile' },
          { image: await img('act-recent-4'), meta: 'Publications', title: 'Faculty study on monsoon variability features in Nature', url: '/research-profile' },
        ],
      },
      {
        label: 'Awards',
        feature: { image: await img('act-awards-1'), tag: 'Awards', date: '20 Nov 2026', title: 'Alumna honoured with national science award', url: '/news' },
        items: [
          { image: await img('act-awards-2'), meta: 'Sports', title: 'DU athletes top the inter-university championship', url: '/news' },
          { image: await img('act-awards-3'), meta: 'Academics', title: 'Three departments ranked in the national top ten', url: '/news' },
          { image: await img('act-awards-4'), meta: 'Teaching', title: 'Two professors receive national teaching fellowships', url: '/news' },
        ],
      },
      {
        label: 'Initiatives',
        feature: { image: await img('act-initiatives-1'), tag: 'Initiatives', date: '18 Nov 2026', title: 'Campus-wide drive towards a net-zero University', url: '/news' },
        items: [
          { image: await img('act-initiatives-2'), meta: 'Community', title: 'NSS volunteers lead a city clean-up programme', url: '/news' },
          { image: await img('act-initiatives-3'), meta: 'Access', title: 'New assistive-technology lab opens for students', url: '/news' },
          { image: await img('act-initiatives-4'), meta: 'Digital', title: 'All syllabi now available in an open repository', url: '/news' },
        ],
      },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duStats',
    kicker: 'DU at a glance',
    items: [
      { icon: 'building', value: '90+', label: 'Colleges & institutions', url: '/academics/colleges' },
      { icon: 'book', value: '16', label: 'Faculties', url: '/departments' },
      { icon: 'flask', value: '86', label: 'Departments', url: '/departments' },
      { icon: 'users', value: '6 L+', label: 'Students', url: '/about' },
      { icon: 'award', value: 'A++', label: 'NAAC accreditation', url: '/about' },
      { icon: 'star', value: 'IoE', label: 'Institution of Eminence', url: '/research-profile' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duSpot',
    head: head('In the spotlight'),
    items: [
      { image: await img('spot-1'), tone: 'purple', heading: 'DU Centenary: a century of excellence', url: '/about-du', text: 'Explore a hundred years of teaching, research and public service through stories, photographs and milestones.' },
      { image: await img('spot-2'), tone: 'gold', heading: 'University Highlights 2025', url: '/du-nirf', text: 'A year of new courses, research breakthroughs, rankings and student achievement.' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duCollege',
    image: await img('college'),
    heading: 'Find a college or institution',
    placeholder: 'Type a college name…',
    caption: 'Faculty of Arts, North Campus',
    browseAll: L('Browse all colleges A–Z', '/academics/colleges'),
    colleges: [
      { name: 'Hindu College', url: 'http://www.hinducollege.ac.in/' },
      { name: 'Miranda House', url: 'https://www.mirandahouse.ac.in/' },
      { name: 'St. Stephen’s College', url: 'https://www.ststephens.edu/' },
      { name: 'Hans Raj College', url: 'http://www.hansrajcollege.ac.in/' },
      { name: 'Lady Shri Ram College for Women', url: 'https://lsr.edu.in/' },
      { name: 'Shri Ram College of Commerce', url: 'http://www.srcc.edu/' },
      { name: 'Kirori Mal College', url: 'https://kmc.du.ac.in/' },
      { name: 'Ramjas College', url: 'http://ramjas.du.ac.in/' },
      { name: 'Gargi College', url: 'http://gargicollege.in/' },
      { name: 'Sri Venkateswara College', url: 'http://www.svc.ac.in/' },
      { name: 'Daulat Ram College', url: 'http://www.dr.du.ac.in/' },
      { name: 'Deshbandhu College', url: 'http://www.deshbandhucollege.ac.in/' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duExplore',
    head: head('Explore the University', undefined, L('More stories', '/news')),
    items: [
      { image: await img('gallery-1'), meta: 'Student life', title: 'A day in the life of a first-year student', text: 'From lectures to societies, see how students shape their time at Delhi.', url: '/news/student-life' },
      { image: await img('gallery-2'), meta: 'Library', title: 'Inside the Delhi University Library System', text: 'One of South Asia’s largest academic library networks.', url: '/academics/libraries' },
      { image: await img('gallery-3'), meta: 'Sustainability', title: 'Greening the North and South campuses', text: 'How DU is working towards a net-zero future.', url: '/campus-life' },
    ],
    word: { enabled: true, label: L('Word of the day', '/a-z'), hindi: 'विद्या', english: 'Knowledge, learning', kicker: 'A new word every day from our Hindi department.' },
    sec: sec('tint'),
  },
  {
    blockType: 'duCta',
    kicker: 'Admissions 2026',
    heading: 'Begin your application today',
    text: 'Register on the Common Seat Allocation System for undergraduate programmes, or apply for postgraduate and Ph.D. study.',
    button: L('Go to the admission portal', 'https://admission.uod.ac.in/'),
    image: await img('aud-1'),
    sec: sec('white'),
  },
  {
    blockType: 'duAud',
    head: head('Information for'),
    items: [
      { image: await img('aud-1'), tone: 't1', title: 'Prospective students', sub: 'Courses, admissions and campus visits', url: '/admissions' },
      { image: await img('aud-2'), tone: 't2', title: 'Current students', sub: 'Timetables, exams and services', url: '/campus-life' },
      { image: await img('aud-3'), tone: 't3', title: 'International students', sub: 'Applying from outside India', url: '/admissions/international' },
      { image: await img('aud-4'), tone: 't1', title: 'Researchers', sub: 'Funding, facilities and collaboration', url: '/research' },
      { image: await img('aud-5'), tone: 't2', title: 'Faculty & staff', sub: 'Resources and opportunities', url: '/administration' },
      { image: await img('aud-6'), tone: 't3', title: 'Alumni', sub: 'Stay connected with Delhi', url: '/about-du' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duMosaic',
    head: head('DU in pictures & film'),
    feature: { image: await img('mosaic-1'), title: 'Campus life at Delhi', sub: 'A short film', url: '/gallery/film', isVideo: true },
    tiles: [
      { image: await img('mosaic-2'), title: 'Glimpses', sub: 'Photo stories', url: 'https://glimpses.du.ac.in/' },
      { image: await img('mosaic-3'), title: 'DU Centenary', sub: 'A century in photographs', url: '/gallery' },
      { image: await img('gallery-2'), title: 'Highlights 2025', sub: 'The year in pictures', url: '/du-nirf' },
    ],
    more: L('Visit the gallery', '/gallery'),
    sec: sec('white'),
  },
  {
    blockType: 'duPride',
    photos: [{ image: await img('pride-1') }, { image: await img('pride-2') }, { image: await img('pride-3') }],
    heading: 'Points of pride',
    tiles: [
      { icon: 'star', tone: 'p1', text: 'Institution of Eminence recognised by the Government of India', button: L('Learn more', '/research-profile') },
      { icon: 'award', tone: 'p2', text: 'NAAC A++ accreditation for academic quality', button: L('About NAAC', '/about-du/du-naac') },
      { icon: 'check', tone: 'p3', text: 'Consistently ranked among India’s top universities (NIRF)', button: L('NIRF ranking', '/du-nirf') },
      { icon: 'globe', tone: 'p4', text: 'A growing presence in global university rankings', button: L('Rankings', '/du-ranking') },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duSvc',
    head: head('Services & quick links'),
    items: [
      { image: await img('service-1'), title: 'Examination branch', url: '/academics/courses-calendar' },
      { image: await img('service-2'), title: 'Delhi University Library System', url: '/academics/libraries' },
      { image: await img('service-3'), title: 'Placement cell', url: '/central-placement' },
      { image: await img('service-4'), title: 'Equal Opportunity Cell', url: '/committees' },
    ],
    sec: sec('tint'),
  },
  {
    blockType: 'duSocial',
    head: head('DU on social media'),
    cols: [
      { icon: 'facebook', title: 'Facebook', desc: 'News and campus updates', links: [L('University of Delhi', 'https://www.facebook.com/'), L('DU Admissions', 'https://www.facebook.com/')], foot: L('Follow', 'https://www.facebook.com/') },
      { icon: 'x', title: 'X (Twitter)', desc: 'Announcements and notices', links: [L('@UnivofDelhi', 'https://x.com/'), L('@DU_Admissions', 'https://x.com/')], foot: L('Follow', 'https://x.com/') },
      { icon: 'instagram', title: 'Instagram', desc: 'Photos and campus life', links: [L('@universityofdelhi', 'https://www.instagram.com/')], foot: L('Follow', 'https://www.instagram.com/') },
      { icon: 'youtube', title: 'YouTube', desc: 'Lectures and events', links: [L('University of Delhi', 'https://www.youtube.com/')], foot: L('Subscribe', 'https://www.youtube.com/') },
    ],
    sec: sec('white'),
  },
]

const existing = await payload.find({ collection: 'du-pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })
if (existing.docs[0]) {
  await payload.update({ collection: 'du-pages', id: existing.docs[0].id as any, data: { title: 'Home', layout } as any })
  log('du-pages home updated.')
} else {
  await payload.create({ collection: 'du-pages', data: { title: 'Home', slug: 'home', metaDescription: 'University of Delhi — admissions, academics, research, colleges, notices and events.', layout } as any })
  log('du-pages home created.')
}

/* -------- optional: activate the template for a preview -------- */
if (process.argv.includes('--activate')) {
  const s: any = await payload.findGlobal({ slug: 'site-settings' })
  log(`(previous Site Settings → template: "${s?.siteTemplate || 'usf'}")`)
  await payload.updateGlobal({ slug: 'site-settings', data: { siteTemplate: 'du' } as any })
  log('Site Settings → template set to "du".')
}

log('Done.')
process.exit(0)
