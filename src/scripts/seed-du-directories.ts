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
    slug: 'faculties',
    title: 'Faculties',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Faculties' }],
    layout: [{ blockType: 'duFaculties', title: 'Faculties' }],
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
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'NEP: UGCF 2022 Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'NEP: UGCF 2022' }],
  },
  {
    slug: 'nep-pgcf-2024-syllabi',
    title: 'NEP: PGCF 2024 Syllabi',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'NEP: PGCF 2024 Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'NEP: PGCF 2024' }],
  },
  {
    slug: 'revised-syllabi-2019-2020',
    title: 'Revised Syllabi 2019-20',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Revised Syllabi 2019-20' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Revised 2019-20' }],
  },
  {
    slug: 'revised-cbcs-syllabi',
    title: 'Revised CBCS Syllabi',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Revised CBCS Syllabi' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Revised CBCS' }],
  },
  {
    slug: 'academics/undergraduate-graduate-studies',
    title: 'Under-Graduate',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Under-Graduate' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Under-Graduate' }],
  },
  {
    slug: 'post-graduate',
    title: 'Post-Graduate',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Post-Graduate' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Post-Graduate' }],
  },
  {
    slug: 'ph.d',
    title: 'Ph.D.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Ph.D.' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Ph.D.' }],
  },
  {
    slug: 'm.phil',
    title: 'M.Phil.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'M.Phil.' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'M.Phil.' }],
  },
  {
    slug: 'other-courses',
    title: 'Other Courses',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Programmes & Syllabi', url: '/courses-syllabi' }, { label: 'Other Courses' }],
    layout: [{ blockType: 'duSyllabi', title: 'Programmes & Syllabi', level: 'Other Courses' }],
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
    if (/^(Courses|Programmes) & Syllabi$/.test(item.label) && links.some((l) => l.url === '/nep-ugcf-2022-syllabi')) { links.unshift({ ...PROG }); added++ }
    else {
      const i = links.findIndex((l) => l.url === '/courses-syllabi')
      if (i >= 0) { links.splice(i + 1, 0, { ...PROG }); added++ }
    }
  }
}
if (added) await payload.updateGlobal({ slug: 'du-header', data: { nav: header.nav } })
console.log(`header: ${added ? `added Programmes to ${added} menu group(s)` : 'Programmes already in the menu'}`)
// Wording: a degree is a "programme" (B.A. (Hons.) History); "course" stays only where it means a paper
// inside one (UGCF's DSC / GE / SEC courses, DU's certificate "Other Courses"). Renames DU's menu and footer
// labels and page titles / breadcrumbs everywhere they appear. Addresses such as /courses-syllabi stay.
const RENAME: Record<string, string> = { 'Courses & Syllabi': 'Programmes & Syllabi', 'Courses Offered': 'Programmes Offered' }
let renamed = 0
const relabel = (o: any): any => {
  if (Array.isArray(o)) return o.map(relabel)
  if (o && typeof o === 'object') {
    for (const k of Object.keys(o)) {
      const v = o[k]
      if (typeof v === 'string' && RENAME[v] && /^(label|title|heading|panelTitle|buttonLabel|text)$/.test(k)) { o[k] = RENAME[v]; renamed++ }
      else if (v && typeof v === 'object') relabel(v)
    }
  }
  return o
}
for (const slug of ['du-header', 'du-footer'] as const) {
  const g: any = await payload.findGlobal({ slug, depth: 0 })
  const before = renamed
  relabel(g)
  if (renamed > before) await payload.updateGlobal({ slug, data: g })
}
const all = await payload.find({ collection: 'du-pages', limit: 2000, depth: 0, pagination: false })
for (const d of all.docs as any[]) {
  const before = renamed
  const data: any = {}
  if (RENAME[d.title]) { data.title = RENAME[d.title]; renamed++ }
  if (Array.isArray(d.breadcrumbs)) { const n = renamed; const b = relabel(d.breadcrumbs); if (renamed > n) data.breadcrumbs = b }
  if (Array.isArray(d.layout)) { const n = renamed; const l = relabel(d.layout); if (renamed > n) data.layout = l }
  if (Object.keys(data).length) await payload.update({ collection: 'du-pages', id: d.id, data })
}
console.log(`wording: ${renamed ? `${renamed} label(s) changed from "course" to "programme"` : 'labels already say programmes'}`)

// Footer, new layout: contact band, four columns, a Government of India line and a policies bar. Done once
// (when the columns are still DU's old ones). Every old footer link keeps a place in the new footer or on Contact Us /
// Website Policies; "Locate Colleges" is the same page as "Colleges".
const footerG: any = await payload.findGlobal({ slug: 'du-footer', depth: 0 })
const admissionsUrl = (header as any)?.cta?.url || '/study-at-du'
const L = (label: string, url: string) => ({ label, url })
if ((footerG.columns || [])[0]?.heading !== 'Study at DU') {
  footerG.columns = [
    { heading: 'Study at DU', links: [
      L('Programmes', '/programmes'), L('Colleges', '/academics/colleges'), L('Departments', '/departments'),
      L('Centres & Institutes', '/centersinstitutes'), L('Admissions 2026-27', admissionsUrl), L('Programmes & Syllabi', '/courses-syllabi'),
      L('University Calendar', '/calendar'), L('Hostels', '/hostels-at-university-of-delhi'), L('Scholarships', '/opportunities-scholarships'),
    ] },
    { heading: 'The University', links: [
      L('About DU', '/about-du'), L('Administration', '/administration'), L('Committees', '/committees'),
      L('Annual Reports', '/annual-reports'), L('University Handbooks', '/university-handbooks-2'), L('Rules & Policies', '/rules-and-policies'),
      L('Guidelines & Notifications', '/guidelines-and-notifications'), L('NIRF', '/du-nirf'), L('NAAC', '/about-du/du-naac'), L('Alumni', 'https://alumni.du.ac.in/'),
    ] },
    { heading: 'Notices & Services', links: [
      L('Jobs & Opportunities', '/careers'), L('Tenders & Quotations', '/tenders-and-quotations'), L('Notification Archive', '/office-orders-2'),
      L('Telephone Directory', '/administrative-offices'), L('Libraries', 'https://duls.du.ac.in/duls/dulslibraries'), L('DU Gallery', 'https://glimpses.du.ac.in/'),
    ] },
    { heading: 'Student Welfare', links: [
      L('Student Grievance Redressal', 'https://app.uod.ac.in/sgr'), L('Anti-Ragging', '/anti-ragging'),
      L('Internal Complaints Committee (ICC)', '/internal-complaints-committee-icc'), L('Equal Opportunity Cell', 'http://eoc.du.ac.in/'),
      L('SC/ST Student Grievance', 'http://www.du.ac.in/du/uploads/sc_st_Grievance_1.pdf'), L('Chief Vigilance Officer', '/chief-vigilance-officer'), L('RTI', '/rti'),
    ] },
  ]
  footerG.gov = { title: 'Government of India', links: [
    L('Ministry of Education', 'https://www.education.gov.in/'), L('University Grants Commission', 'https://www.ugc.gov.in/'),
    L('National Scholarship Portal', 'https://scholarships.gov.in/'), L('Study in India', 'http://studyinindia.gov.in/admission/registrations'),
  ] }
  footerG.bottomBar = { ...(footerG.bottomBar || {}), legalLinks: [
    L('Website Policies', '/website-policies'), L('Accessibility Statement', '/accessibility-statement'), L('Screen Reader Access', '/screen-reader-access'),
    L('Help', '/help'), L('Feedback', '/feedback'), L('Site Map', '/a-z'), L('Contact Us', '/contact-us'),
  ] }
  footerG.branding = { ...(footerG.branding || {}), mapLink: { label: 'Contact us', url: '/contact-us' } }
  await payload.updateGlobal({ slug: 'du-footer', data: footerG })
  console.log('footer: new layout (4 columns, Government of India line, policies bar)')
} else console.log('footer: already on the new layout')

// Dean of Students' Welfare heads the footer's Student Welfare column (idempotent)
{
  const fg: any = await payload.findGlobal({ slug: 'du-footer', depth: 0 })
  const col = (fg.columns || []).find((c: any) => c?.heading === 'Student Welfare')
  if (col && !(col.links || []).some((l: any) => /dsw\.du\.ac\.in/.test(String(l.url)))) {
    col.links = [{ label: "Dean of Students' Welfare", url: 'https://dsw.du.ac.in/', newTab: false }, ...(col.links || [])]
    await payload.updateGlobal({ slug: 'du-footer', data: fg })
    console.log("footer: Dean of Students' Welfare link added")
  }
}

// Faculties sits beside Departments in the footer's Study at DU column (idempotent)
{
  const fg: any = await payload.findGlobal({ slug: 'du-footer', depth: 0 })
  const col = (fg.columns || [])[0]
  if (col?.heading === 'Study at DU' && !(col.links || []).some((l: any) => l.url === '/faculties')) {
    const i = col.links.findIndex((l: any) => l.url === '/departments')
    col.links.splice(i < 0 ? col.links.length : i + 1, 0, { label: 'Faculties', url: '/faculties', newTab: false })
    await payload.updateGlobal({ slug: 'du-footer', data: fg })
    console.log('footer: Faculties link added')
  }
}

for (const p of [
  {
    slug: 'contact-us',
    title: 'Contact Us',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Contact Us' }],
    layout: [{ blockType: 'duContact', title: 'Contact Us', links: [
      { label: 'Telephone Directory', url: '/administrative-offices', note: 'Phone numbers of University offices' },
      { label: 'Locate Colleges', url: '/academics/colleges', note: 'Every college, with its programmes and website' },
      { label: 'Departments', url: '/departments', note: 'Each department, with phone and email' },
      { label: 'Student Grievance Redressal', url: 'https://app.uod.ac.in/sgr', note: 'Raise a grievance online' },
      { label: 'RTI', url: '/rti', note: 'Right to Information' },
      { label: 'Feedback', url: '/feedback', note: 'Tell us about this website' },
      { label: 'DU Map', url: 'https://maps.google.com/?q=University+of+Delhi', note: 'Directions in Google Maps' },
    ] }],
  },
  {
    slug: 'website-policies',
    title: 'Website Policies',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Website Policies' }],
    layout: [{ blockType: 'duLinkList', title: 'Website Policies', intro: 'The policies that govern the use of this website.', links: [
      { label: 'Privacy Policy', url: '/privacy-policies', note: 'What we collect and how it is used' },
      { label: 'Terms of Use', url: '/terms-of-use', note: 'Text awaiting the University’s approval' },
      { label: 'Copyright Policy', url: '/copyright-policy', note: 'Text awaiting the University’s approval' },
      { label: 'Hyperlinking Policy', url: '/hyperlinking-policy', note: 'Text awaiting the University’s approval' },
      { label: 'Disclaimer', url: '/disclaimer', note: 'Limits of the information on this website' },
      { label: 'Website Credits', url: '/website-credits', note: 'Who manages, designed and developed this website' },
    ] }],
  },
]) {
  const found = await payload.find({ collection: 'du-pages', where: { slug: { equals: p.slug } }, limit: 1 })
  if (found.docs[0]) await payload.update({ collection: 'du-pages', id: found.docs[0].id, data: p as any })
  else await payload.create({ collection: 'du-pages', data: p as any })
  console.log(`${found.docs[0] ? 'updated' : 'created'} /${p.slug}`)
}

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

// Careers & Placements on the home page (Sydney's half photo, half panel), after "Information for".
// Added if missing; the earlier wording is brought up to date. Admins' own edits are left alone.
{
  const hp: any = (await payload.find({ collection: 'du-pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })).docs[0]
  if (hp) {
    const cpc = {
      blockType: 'duCta',
      kicker: 'The Office of Dean Students’ Welfare',
      heading: 'Careers & Placements',
      text: "The Central Placement Cell (CPC) connects University of Delhi talent with leading employers through campus placements, internships, career workshops and flagship fairs like Avasar.",
      button: { label: 'Explore opportunities', url: 'https://placement.du.ac.in/' },
      sec: { anchor: 'placements' },
    }
    const layout = hp.layout || []
    const cur = layout.find((b: any) => b.blockType === 'duCta' && /placements/i.test(b.heading || ''))
    let note = ''
    if (!cur) {
      const i = layout.findIndex((b: any) => b.blockType === 'duAud')
      layout.splice(i < 0 ? layout.length : i + 1, 0, cpc)
      note = 'added'
    } else if (/Office of DSW|^Central Placement Cell$|^Office of the Dean of Students/.test(cur.kicker || '') || /Opportunities & Recruiters/.test(cur.button?.label || '')) {
      cur.kicker = cpc.kicker
      cur.text = cpc.text
      cur.button = { ...(cur.button || {}), label: cpc.button.label }
      note = 'wording updated'
    }
    if (note) {
      await payload.update({ collection: 'du-pages', id: hp.id, data: { layout } as any })
      console.log(`home: Careers & Placements ${note}`)
    } else console.log('home: Careers & Placements already there')
  }
}

// Brand images (Dec 2026 logos): the files in public/media-du/ come with the repo, so only the size details
// stored with each upload need to match them. Changes nothing when they already do.
{
  const fs = await import('fs')
  const path = await import('path')
  const { default: sharp } = await import('sharp')
  for (const filename of ['logo.png', 'emblem.png']) {
    const file = path.join(process.cwd(), 'public/media-du', filename)
    const doc: any = (await payload.find({ collection: 'du-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })).docs[0]
    if (!doc || !fs.existsSync(file)) continue
    const meta = await sharp(file).metadata()
    const want = { width: meta.width, height: meta.height, filesize: fs.statSync(file).size }
    if (doc.width === want.width && doc.height === want.height && doc.filesize === want.filesize) continue
    await payload.update({ collection: 'du-media', id: doc.id, data: want as any })
    console.log(`brand: ${filename} now ${want.width}x${want.height}`)
  }
}
process.exit(0)
