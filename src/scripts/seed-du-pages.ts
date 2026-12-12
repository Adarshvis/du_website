/**
 * Template 5 (du) interior pages: creates/updates rich `du-pages` records for every internal route
 * referenced across `du-header`, `du-footer`, and `du-pages/home`, plus structured directories
 * (`/academics/colleges` with all 90 colleges and institutions grouped A–Z, `/departments` with all 15 faculties /
 * 80 departments, and statutory / accessibility pages), so every link in Template 5 resolves cleanly.
 *
 * Usage: pnpm seed:du-pages
 */
process.env.PAYLOAD_PUSH = 'false'
import path from 'path'
import fs from 'fs'
import { getPayload } from 'payload'
import { heading, linkNode, list, paragraph, rich, textNode } from '../lib/bridge/rich'
import { duHref } from './du-links'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)

const D: any = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'docs/du-redesign/mockup/data.json'), 'utf8'))

const P = (t: string) => paragraph([textNode(t)])
const body = (lead: string, ...more: string[]) => rich([P(lead), ...more.map(P)])

type Def = {
  slug: string
  title: string
  section?: [string, string]
  lead: string
  more?: string[]
  groups?: { heading: string; links: { label: string; url: string }[] }[]
  related?: [string, string][]
  cta?: [string, string, string]
}

const SEC = {
  about: ['About DU', '/about-du'] as [string, string],
  acad: ['Academics', '/academics'] as [string, string],
  adm: ['Admissions', '/study-at-du'] as [string, string],
  res: ['Research', '/research-profile'] as [string, string],
  amenities: ['Amenities', '/computer-centre'] as [string, string],
  policy: ['Website policies', '/a-z'] as [string, string],
}

const R = {
  about: ['About DU', '/about-du'],
  vc: ["VC's message", '/about-du/vc-message'],
  naac: ['DU - NAAC', '/about-du/du-naac'],
  nirf: ['DU-NIRF', '/du-nirf'],
  courses: ['Courses & Syllabi', '/courses-syllabi'],
  colleges: ['Colleges A–Z', '/academics/colleges'],
  depts: ['Departments', '/departments'],
  adm: ['Admissions 2026-27', 'https://admission.uod.ac.in/'],
  research: ['Research profile', '/research-profile'],
  news: ['Notices & Updates', '/news'],
  events: ['Events', '/events'],
} as Record<string, [string, string]>

const DEFS: Def[] = [
  {
    slug: 'about-du',
    title: 'About the University of Delhi',
    section: SEC.about,
    lead: 'Established in 1922 as a unitary, teaching and residential university by an Act of the Central Legislative Assembly, the University of Delhi is India’s premier institution of higher learning — home to 16 faculties, 86 academic departments, and 90 constituent and affiliated colleges.',
    more: [
      'Recognised by the Government of India as an Institution of Eminence (IoE) and accredited with the highest A++ grade by NAAC, the University serves more than 7 lakh students across regular, open learning, and research programmes.',
      'Its North, South, East, and West campuses blend historic architecture such as the Vice Regal Lodge with modern laboratories, libraries, and interdisciplinary research centres.',
    ],
    related: [R.vc, R.naac, R.nirf, ['Administration', '/administration']],
  },
  {
    slug: 'about-du/mission-vision',
    title: 'Vision and Mission',
    section: SEC.about,
    lead: 'To remain a globally respected centre of teaching, research, and public service — advancing critical inquiry, innovation, and inclusive nation building.',
    more: [
      'The University strives to nurture ethical leadership, interdisciplinary scholarship, and accessible higher education for learners from every part of India and across the world.',
    ],
    related: [R.about, R.vc, ['Strategic Plan 2024-2047', '/strategic-plan-2024-2047']],
  },
  {
    slug: 'about-du/vc-message',
    title: "VC's Messages & Videos",
    section: SEC.about,
    lead: 'Messages and addresses from the Vice-Chancellor to students, faculty members, researchers, staff, and alumni of the University of Delhi.',
    more: [
      'Celebrating over a century of learning, inclusion, and nation building as the University expands academic programmes under NEP 2020, global research collaborations, and campus infrastructure.',
    ],
    related: [R.about, ['Administration', '/administration']],
  },
  {
    slug: 'about-du/du-naac',
    title: 'DU - NAAC Accreditation',
    section: SEC.about,
    lead: 'The University of Delhi is accredited with the highest A++ grade by the National Assessment and Accreditation Council (NAAC).',
    more: [
      'Self-Study Reports, institutional quality metrics, and accreditation records are coordinated by the Internal Quality Assurance Cell (IQAC).',
    ],
    related: [R.nirf, R.about, ['IQAC', '/internal-quality-assurance-cell-iqac']],
  },
  {
    slug: 'du-nirf',
    title: 'DU - NIRF Rankings',
    section: SEC.about,
    lead: 'National Institutional Ranking Framework (NIRF) submissions and national standing of the University of Delhi and its constituent colleges.',
    more: ['Explore annual NIRF disclosures across Overall, University, College, and Research categories.'],
    related: [['DU Ranking', '/du-ranking'], R.naac, R.about],
  },
  {
    slug: 'du-ranking',
    title: 'DU Ranking',
    section: SEC.about,
    lead: 'National and international higher-education rankings featuring the University of Delhi across academic reputation, research output, and employability.',
    related: [R.nirf, R.naac, R.about],
  },
  {
    slug: 'administration',
    title: 'Administration',
    section: SEC.about,
    lead: 'Statutory authorities, principal officers, deans of faculties, and administrative branches of the University of Delhi.',
    related: [['Vice Chancellor', '/vice-chancellor'], ['Registrar', '/registrar'], ['Committees', '/committees'], ['Statutory Bodies', '/statutory-bodies']],
  },
  {
    slug: 'committees',
    title: 'Committees',
    section: SEC.about,
    lead: 'Statutory and standing committees of the University of Delhi covering academic standards, finance, student welfare, internal complaints, and campus governance.',
    related: [['Administration', '/administration'], ['Statutory Bodies', '/statutory-bodies'], R.about],
  },
  {
    slug: 'courses-syllabi',
    title: 'Courses & Syllabi',
    section: SEC.acad,
    lead: 'Undergraduate, Postgraduate, Doctoral, and Skill Enhancement programmes across the University of Delhi under NEP 2020 curriculum frameworks.',
    more: [
      'Browse NEP: UGCF 2022 syllabi for four-year undergraduate honours and research degrees alongside PGCF 2024 postgraduate frameworks.',
    ],
    related: [['NEP: UGCF 2022 Syllabi', '/nep-ugcf-2022-syllabi'], ['NEP: PGCF 2024 Syllabi', '/nep-pgcf-2024-syllabi'], ['Academic Bank of Credits (ABC)', '/academic-bank-of-credits-abc'], R.depts],
  },
  {
    slug: 'academics/colleges',
    title: 'Colleges A–Z',
    section: SEC.acad,
    lead: '90 colleges and recognised institutions constitute the University of Delhi across North, South, East, and West Delhi.',
    groups: D.colleges.map((g: any) => ({
      heading: g.heading,
      links: g.links.filter((l: any) => l.label).map((l: any) => ({ label: l.label.trim(), url: duHref(l.href) })),
    })),
    related: [R.depts, R.courses, R.adm],
  },
  {
    slug: 'departments',
    title: 'Departments by faculty',
    section: SEC.acad,
    lead: 'Academic departments of the University of Delhi organised across its faculties, offering postgraduate, research, and interdisciplinary instruction.',
    groups: D.departments.map((g: any) => ({
      heading: g.heading,
      links: g.links.filter((l: any) => l.label).map((l: any) => ({ label: l.label.trim(), url: duHref(l.href) })),
    })),
    related: [R.colleges, R.courses, R.research],
  },
  {
    slug: 'faculties',
    title: 'Faculties of the University of Delhi',
    section: SEC.acad,
    lead: 'Sixteen academic faculties oversee teaching and research across Arts, Science, Commerce, Social Sciences, Mathematical Sciences, Law, Technology, Medical Sciences, Education, Music & Fine Arts, Management Studies, and Open Learning.',
    related: [R.depts, R.colleges, R.courses],
  },
  {
    slug: 'study-at-du',
    title: 'Admissions & Study at DU',
    section: SEC.adm,
    lead: 'Information on undergraduate (CSAS-UG), postgraduate (CSAS-PG), Ph.D., and Non-Collegiate Women’s Education Board (NCWEB) admissions at the University of Delhi.',
    more: ['Consult official Bulletins of Information, eligibility rules, seat matrices, and registration timelines on the University Admission Portal.'],
    related: [R.adm, R.courses, R.colleges],
    cta: ['Admissions 2026-27 Portal', 'Go to the Admission Website', 'https://admission.uod.ac.in/'],
  },
  {
    slug: 'examination-results',
    title: 'Examination & Results',
    section: SEC.acad,
    lead: 'Date sheets, examination forms, semester results, revaluation circulars, and degree notifications issued by the Examination Branch.',
    related: [['Controller of Examination', '/controller-of-examination'], R.news, R.courses],
  },
  {
    slug: 'research-profile',
    title: 'Research Profile',
    section: SEC.res,
    lead: 'An Institution of Eminence advancing foundational and translational research across sciences, engineering, medicine, humanities, and social sciences.',
    related: [['Major Areas of Research', '/major-areas-of-research'], ['Research Opportunities', '/research-opportunities'], ['PUblications & Shodhganga', '/prevention-of-plagiarism-shodhganga-thesis-repository']],
  },
  {
    slug: 'computer-centre',
    title: 'IT Services & Delhi University Computer Centre (DUCC)',
    section: SEC.amenities,
    lead: 'Central campus networking, email services, institutional portals, Samarth e-governance support, and digital training programmes.',
    related: [['Samarth@DU', '/samarthdu'], ['Cyber Security & Awareness', '/cyber-security-awareness'], ['DUCC', '/ducc']],
  },
  {
    slug: 'ducc',
    title: 'Delhi University Computer Centre (DUCC)',
    section: SEC.amenities,
    lead: 'Maintains central computing infrastructure, campus Wi-Fi, official web portals, and IT training workshops across the University and its colleges.',
    related: [['IT Services', '/computer-centre'], ['Cyber Security & Awareness', '/cyber-security-awareness']],
  },
  {
    slug: 'screen-reader-access',
    title: 'Screen Reader Access',
    section: SEC.policy,
    lead: 'This website complies with Guidelines for Indian Government Websites (GIGW) and WCAG 2.1 Level AA standards so visitors using assistive technologies can browse independently.',
    more: [
      'Compatible with leading screen readers including NVDA, JAWS, TalkBack, and VoiceOver. Use the header toolbar to increase text size (A− / A / A+) or enable high-contrast mode.',
    ],
    related: [['Accessibility Statement', '/accessibility-statement'], ['Help', '/help'], ['Feedback', '/feedback']],
  },
  {
    slug: 'accessibility-statement',
    title: 'Accessibility Statement',
    section: SEC.policy,
    lead: 'The University of Delhi is committed to ensuring digital accessibility for all users, regardless of technology or ability.',
    more: [
      'Structural landmarks, keyboard focus indicators, skip links, semantic tables, high-contrast tokens, and screen-reader announcements for external links are built into the template.',
    ],
    related: [['Screen Reader Access', '/screen-reader-access'], ['Help', '/help'], ['Feedback', '/feedback']],
  },
  {
    slug: 'privacy-policies',
    title: 'Privacy Policy',
    section: SEC.policy,
    lead: 'This portal does not automatically capture specific personal information from visitors unless voluntarily provided through service or admission portals.',
    related: [['Disclaimer', '/disclaimer'], ['Terms of Use', '/terms-of-use'], ['Copyright Policy', '/copyright-policy']],
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    section: SEC.policy,
    lead: 'Content on this portal is published for academic and administrative information by the University of Delhi. Official gazettes, circulars, and signed notices from respective offices prevail in case of discrepancy.',
    related: [['Privacy Policy', '/privacy-policies'], ['Terms of Use', '/terms-of-use']],
  },
  {
    slug: 'a-z',
    title: 'Site Map & Important Links',
    section: SEC.policy,
    lead: 'Quick directory of faculties, departments, colleges, student services, administrative offices, and website policies at the University of Delhi.',
    groups: [
      {
        heading: 'Core Directories',
        links: [
          { label: 'About DU', url: '/about-du' },
          { label: 'Colleges A–Z (90 colleges)', url: '/academics/colleges' },
          { label: 'Departments by faculty', url: '/departments' },
          { label: 'Courses & Syllabi', url: '/courses-syllabi' },
          { label: 'Notices & Updates', url: '/news' },
          { label: 'Latest Events', url: '/events' },
        ],
      },
      {
        heading: 'Student & Governance Policies',
        links: [
          { label: 'Screen Reader Access', url: '/screen-reader-access' },
          { label: 'Accessibility Statement', url: '/accessibility-statement' },
          { label: 'Privacy Policy', url: '/privacy-policies' },
          { label: 'Disclaimer', url: '/disclaimer' },
          { label: 'Terms of Use', url: '/terms-of-use' },
          { label: 'Copyright Policy', url: '/copyright-policy' },
          { label: 'Hyperlinking Policy', url: '/hyperlinking-policy' },
        ],
      },
    ],
  },
  {
    slug: 'help',
    title: 'Help',
    section: SEC.policy,
    lead: 'Guidance on navigating the University of Delhi website, searching courses and colleges, viewing PDF circulars, and using accessibility controls.',
    more: [
      'Use the Colleges, Departments, and Important Links buttons in the header to browse directories alphabetically or by faculty, or use the main search bar to find courses and notices.',
    ],
    related: [['Screen Reader Access', '/screen-reader-access'], ['Site Map', '/a-z']],
  },
  {
    slug: 'feedback',
    title: 'Feedback',
    section: SEC.policy,
    lead: 'We welcome suggestions regarding website content, accessibility, and broken links across the University of Delhi portal.',
    more: ['For technical portal queries, contact the Delhi University Computer Centre (DUCC).'],
    related: [['DUCC', '/ducc'], ['Help', '/help']],
  },
  {
    slug: 'terms-of-use',
    title: 'Terms of Use',
    section: SEC.policy,
    lead: 'Terms and conditions governing the use of official information, academic resources, and digital services hosted by the University of Delhi.',
    related: [['Copyright Policy', '/copyright-policy'], ['Privacy Policy', '/privacy-policies'], ['Disclaimer', '/disclaimer']],
  },
  {
    slug: 'copyright-policy',
    title: 'Copyright Policy',
    section: SEC.policy,
    lead: 'Material featured on this site may be reproduced free of charge in any format or media with due acknowledgement to the University of Delhi and without misleading context.',
    related: [['Hyperlinking Policy', '/hyperlinking-policy'], ['Terms of Use', '/terms-of-use']],
  },
  {
    slug: 'hyperlinking-policy',
    title: 'Hyperlinking Policy',
    section: SEC.policy,
    lead: 'Links to external portals and government platforms are provided solely for visitor convenience. The University of Delhi does not guarantee the continued availability of third-party external websites.',
    related: [['Privacy Policy', '/privacy-policies'], ['Disclaimer', '/disclaimer']],
  },
]

const SKIP = new Set(['', '/', 'home', 'news', 'events', 'search', 'not-found'])
const bySlug = new Map<string, Def>(DEFS.map((d) => [d.slug, d]))

function humanTitle(slug: string, fallbackLabel?: string): string {
  if (fallbackLabel) return fallbackLabel
  const last = slug.split('/').pop() || slug
  return last
    .replace(/^department-of-/, 'Department of ')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

// Collect EVERY internal link label + slug from header/footer/home so nothing ever 404s.
const discovered = new Map<string, string>()
const registerLink = (label?: string, url?: string) => {
  if (!url) return
  const norm = duHref(url)
  if (!norm.startsWith('/') || norm.startsWith('//') || /\.pdf$/i.test(norm)) return
  const clean = norm.replace(/^\/+/, '').split(/[?#]/)[0]
  if (!clean || SKIP.has(clean)) return
  if (!discovered.has(clean) && label) discovered.set(clean, label.trim())
}

for (const u of D.utility || []) registerLink(u.label, u.href)
for (const m of D.menus || []) {
  registerLink(m.label, m.href)
  for (const l of m.links || []) registerLink(l.label, l.href)
}
for (const g of [...(D.colleges || []), ...(D.departments || []), ...(D.important || [])]) {
  for (const l of g.links || []) registerLink(l.label, l.href)
}
for (const g of D.footer?.groups || []) {
  for (const l of g.links || []) registerLink(l.label, l.href)
}
for (const l of D.footer?.all || []) registerLink(l.label, l.href)
for (const s of D.services || []) registerLink(s.label, s.href)
for (const s of D.icons || []) registerLink(s.label, s.href)
for (const s of D.quick?.stats || []) registerLink(s.label, s.href)
for (const s of D.quick?.syllabi || []) registerLink(s.label, s.href)
registerLink(D.quick?.psd?.label, D.quick?.psd?.href)
for (const d of DEFS) if (!discovered.has(d.slug)) discovered.set(d.slug, d.title)

const allSlugs = [...new Set([...DEFS.map((d) => d.slug), ...discovered.keys()])].sort()

let created = 0
let updated = 0

for (const slug of allSlugs) {
  if (SKIP.has(slug)) continue
  const def = bySlug.get(slug)
  const title = def?.title || humanTitle(slug, discovered.get(slug))
  const isDept = slug.startsWith('department-of-')
  const lead =
    def?.lead ||
    (isDept
      ? `${title} at the University of Delhi provides postgraduate instruction, doctoral supervision, seminars, and active research programmes.`
      : `Official information, notices, guidelines, and academic resources for ${title} at the University of Delhi.`)

  const crumbs = [
    { label: 'Home', url: '/' },
    ...(def?.section
      ? [{ label: def.section[0], url: def.section[1] }]
      : isDept
        ? [{ label: SEC.acad[0], url: SEC.acad[1] }]
        : []),
    { label: title },
  ]

  const layout: any[] = [
    { blockType: 'duHeading', text: title, level: 'h2' },
    { blockType: 'duRich', body: body(lead, ...(def?.more || [])), sec: { band: 'white' } },
  ]

  if (def?.groups?.length) {
    const nodes: any[] = []
    for (const grp of def.groups) {
      nodes.push(heading(grp.heading, 'h3'))
      nodes.push(list(grp.links.map((lk) => [linkNode({ label: lk.label, url: lk.url })])))
    }
    layout.push({ blockType: 'duRich', body: rich(nodes), sec: { band: 'tint' } })
  }

  const related = def?.related || (isDept ? [R.depts, R.courses, R.adm] : [R.about, R.courses, R.news])
  if (related.length) {
    layout.push({
      blockType: 'duRich',
      head: { title: 'Related pages' },
      body: rich([list(related.map(([label, url]) => [linkNode({ label, url })]))]),
      sec: { band: 'white' },
    })
  }

  if (def?.cta) {
    layout.push({
      blockType: 'duCta',
      heading: def.cta[0],
      button: { label: def.cta[1], url: def.cta[2], newTab: true },
      sec: { band: 'white' },
    })
  }

  const data = {
    title,
    slug,
    metaDescription: lead.slice(0, 200),
    breadcrumbs: crumbs,
    layout,
  } as any

  const found = await payload.find({ collection: 'du-pages', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  if (found.docs[0]) {
    await payload.update({ collection: 'du-pages', id: found.docs[0].id as any, data })
    updated++
  } else {
    await payload.create({ collection: 'du-pages', data })
    created++
  }
}

log(`Done (${created} created, ${updated} updated, total ${allSlugs.length} DU interior pages).`)
process.exit(0)
