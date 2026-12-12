/**
 * Template 5 (du, "DU redesign") full seed: mirrors docs/du-redesign/mockup/index.html & data.json 1:1
 * in Payload globals (`du-header`, `du-footer`, `du-theme-settings`) and `du-pages/home`, uploading all
 * mockup photographs + brand PNGs (`logo.png`, `emblem.png`) idempotently into `du-media`.
 *
 * Internal `www.du.ac.in?page=…` URLs map via `duHref` to clean local routes seeded by `seed-du-pages.ts`;
 * external DU portals, PDFs, college websites, and social URLs keep their external targets.
 *
 * Usage: pnpm seed:du                 seed globals + home page
 *        pnpm seed:du -- --activate   also switch Site Settings → template to "du"
 *        pnpm seed:du -- --template X restore Site Settings → template to X (e.g. usf)
 */
process.env.PAYLOAD_PUSH = 'false'
import path from 'path'
import fs from 'fs'
import { getPayload } from 'payload'
import { duHref, mapLinks } from './du-links'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)

const L = (label: string, url: string, newTab = false) => ({ label, url, newTab })

const MOCKUP_DIR = path.resolve(process.cwd(), 'docs/du-redesign/mockup')
const IMG_DIR = path.join(MOCKUP_DIR, 'img')
const D: any = JSON.parse(fs.readFileSync(path.join(MOCKUP_DIR, 'data.json'), 'utf8'))
/** Ticker targets: local pages (seed-du-content copies the two news articles; data.json has NAAC / Refund swapped). */
const TICKER_URL: Record<string, string> = {
  '103rd Annual Convocation': '/news/103rd-annual-convocation',
  'Anti-Ragging': '/anti-ragging',
  'NAAC A++': '/about-du/du-naac',
  'Refund of Fee 2026-27': '/news/refund-of-fee-2026-27',
}

/* -------- restore template option -------- */
const tIdx = process.argv.indexOf('--template')
if (tIdx !== -1 && process.argv[tIdx + 1]) {
  await payload.updateGlobal({ slug: 'site-settings', data: { siteTemplate: process.argv[tIdx + 1] } as any })
  log(`Site Settings → template set to "${process.argv[tIdx + 1]}".`)
  process.exit(0)
}

/* -------- idempotent du-media upload helpers -------- */
const ALT: Record<string, string> = {
  'hero-1': '103rd Annual Convocation at the University of Delhi',
  'hero-2': 'International Conference on Advanced Materials for Energy and Textile Applications',
  'hero-3': 'Faculty of Technology inaugural graduating cohort on campus',
  'hero-4': 'Viksit Bharat Hindi Bhasha aur Sahitya programme at the University of Delhi',
  'hero-5': 'Cyber Satarkta 1.0 cybersecurity awareness programme at DU',
  'act-recent-1': '103rd Annual Convocation at the University of Delhi',
  'act-recent-2': 'Cyber Satarkta 1.0 awareness campaign',
  'act-recent-3': 'International Conference on Advanced Materials for Energy and Textile Applications',
  'act-recent-4': 'Yuva Sangam Phase 7 at the University of Delhi',
  'act-initiatives-1': 'University of Delhi Biodiversity Park',
  'act-initiatives-2': 'Endowment Fund of the University of Delhi',
  'act-initiatives-3': 'FIT INDIA Movement at the University of Delhi',
  'act-initiatives-4': 'Electropreneur Park incubation centre',
  'act-awards-1': 'World Archaeological Congress appointment honour',
  'act-awards-2': 'ILA-Kaula Best Librarian Award 2024',
  'act-awards-3': 'Helen Keller Award 2022 faculty recognition',
  'act-awards-4': 'National Award for Empowerment of Persons with Disabilities',
  'act-linkages-1': 'Hindi Translation Projects at the University of Delhi',
  'act-linkages-2': 'Memorandum of Understanding with foreign institutions',
  'act-linkages-3': 'International Offices welcoming foreign students and partner universities',
  'spot-1': 'DU Centenary commemorative celebration',
  'spot-2': 'University Highlights 2025 report cover scene',
  college: 'Vice Regal Lodge, University of Delhi',
  'gallery-1': 'Vice Regal Lodge, North Campus, University of Delhi',
  'gallery-2': 'Department of Zoology building, University of Delhi',
  'gallery-3': 'Historic corridor on the University of Delhi campus',
  'aud-1': 'Main gate at the University of Delhi',
  'aud-2': 'Students on the University of Delhi campus',
  'aud-3': "Foreign Students' Registry at the University of Delhi",
  'aud-4': 'Research library at the University of Delhi',
  'aud-5': 'Faculty reading hall at the University of Delhi',
  'aud-6': 'Alumni gather at the University of Delhi',
  'mosaic-1': 'Aerial campus view for DU short movie',
  'mosaic-2': 'Glimpses — University of Delhi photo gallery',
  'mosaic-3': 'DU Centenary celebrations in photographs',
  'pride-1': 'Students on campus at the University of Delhi',
  'pride-2': 'Central Science Library at the University of Delhi',
  'pride-3': 'Heritage colonnade at the University of Delhi',
  'service-1': 'Delhi University Computer Centre workstation',
  'service-2': 'Counselling Sessions student interaction',
  'service-3': 'HR and Training workshop at the University of Delhi',
  'service-4': 'Cyber security awareness session at DU',
}

const srcOf = (slot: string) => {
  const inPhotos = path.join(IMG_DIR, 'photos', `${slot}.webp`)
  const inRoot = path.join(IMG_DIR, `${slot}.webp`)
  return fs.existsSync(inPhotos) ? inPhotos : inRoot
}
// caches the in-flight promise, so parallel calls (Promise.all) for the same slot share one upload
// instead of racing to create the same filename twice
const mediaCache = new Map<string, Promise<number | string | undefined>>()
function img(slot: string): Promise<number | string | undefined> {
  if (!mediaCache.has(slot)) mediaCache.set(slot, imgOnce(slot))
  return mediaCache.get(slot)!
}
async function imgOnce(slot: string): Promise<number | string | undefined> {
  const file = srcOf(slot)
  if (!fs.existsSync(file)) {
    log(`  (image missing for slot "${slot}": ${file})`)
    return undefined
  }
  const filename = `${slot}.webp`
  const found = await payload.find({ collection: 'du-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const doc: any = found.docs[0] || (await payload.create({ collection: 'du-media', data: { alt: ALT[slot] || '' } as any, filePath: file }))
  return doc.id
}

async function upload(file: string, alt = ''): Promise<number | string | undefined> {
  const full = path.join(IMG_DIR, file)
  if (!fs.existsSync(full)) return undefined
  const filename = path.basename(file)
  const found = await payload.find({ collection: 'du-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const doc: any = found.docs[0] || (await payload.create({ collection: 'du-media', data: { alt } as any, filePath: full }))
  return doc.id
}

const logoId = await upload('logo.png', 'University of Delhi — दिल्ली विश्वविद्यालय')
const emblemId = await upload('emblem.png', 'University of Delhi crest')

/* -------- build helpers matching docs/du-redesign/mockup/build.mjs -------- */
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
const splitDate = (t: string) => {
  const m = t.match(new RegExp(`^(.*?)\\s*\\(((?:${MONTHS}) \\d{1,2}, \\d{4})\\)\\s*$`))
  return m ? { title: m[1], date: m[2] } : { title: t, date: '' }
}
const SHORT_MON: Record<string, string> = {
  Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
  Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
}
const longDate = (d: string) => {
  const m = d.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/)
  return m ? `${m[2]} ${SHORT_MON[m[1]] || m[1]} ${m[3]}` : d
}
const byLabel = (arr: any[], re: RegExp) => arr.find((x) => re.test(x.label || '')) || { label: '', href: '#' }
const U = (re: RegExp) => byLabel(D.utility, re)

/* ============================================================ du-header */
const recog = [U(/Eminence/), U(/^NAAC/), U(/Grievance/)].map((x) => L(x.label, duHref(x.href)))
const quick = [U(/Samarth/), U(/कुलगीत/), U(/UoD Foundation/), U(/Udhmodya/)].map((x) => L(x.label, duHref(x.href)))

const directories = [
  {
    panelId: 'p-colleges',
    buttonLabel: 'Colleges',
    panelTitle: 'Colleges A–Z',
    columns: '4',
    groups: D.colleges.map((g: any) => ({ heading: g.heading, links: mapLinks(g.links) })),
  },
  {
    panelId: 'p-depts',
    buttonLabel: 'Departments',
    panelTitle: 'Departments by faculty',
    columns: '3',
    groups: D.departments.map((g: any) => ({ heading: g.heading, links: mapLinks(g.links) })),
  },
  {
    panelId: 'p-imp',
    buttonLabel: 'Important Links',
    panelTitle: 'Important links',
    columns: '3',
    groups: D.important.map((g: any) => ({
      heading: g.heading,
      links: g.links
        .filter((l: any) => l.label)
        .map((l: any) => ({ label: l.label.trim(), url: /Helpline no\./i.test(l.label) ? 'tel:7827170170' : duHref(l.href), newTab: false })),
    })),
  },
]

// Mega panels (29 Nov 2026): same content as the mock-up (docs/du-redesign/mockup/mega.json). Every link
// of a menu must be placed exactly once, so nothing DU publishes is dropped.
const MEGA: Record<string, any> = JSON.parse(fs.readFileSync(path.join(MOCKUP_DIR, 'mega.json'), 'utf8'))
const megaOf = async (m: any) => {
  const cfg = MEGA[m.label]
  if (!cfg) return null
  const pick = (labels: string[]) =>
    mapLinks(labels.map((lab) => {
      const l = m.links.find((x: any) => x.label === lab)
      if (!l) throw new Error(`mega "${m.label}": no link "${lab}"`)
      return l
    }))
  const used = [...cfg.groups.flatMap((g: any) => g[1]), ...(cfg.box?.[1] || []), ...(cfg.also || [])]
  const missing = m.links.map((l: any) => l.label).filter((l: string) => !used.includes(l))
  if (missing.length || new Set(used).size !== used.length) throw new Error(`mega "${m.label}": missing ${JSON.stringify(missing)} or duplicate labels`)
  return {
    groups: cfg.groups.map(([heading, labels]: [string, string[]]) => ({ heading, links: pick(labels) })),
    mega: {
      enabled: true,
      title: cfg.title,
      intro: cfg.intro,
      image: cfg.photo ? await img(cfg.photo) : undefined,
      imageAlt: cfg.alt || '',
      box: cfg.box ? { heading: cfg.box[0], links: pick(cfg.box[1]) } : { heading: '', links: [] },
      also: cfg.also ? pick(cfg.also) : [],
    },
  }
}
const nav = await Promise.all(
  D.menus
    .filter((m: any) => m.label)
    .map(async (m: any, i: number) => {
      const mg = m.links?.length ? await megaOf(m) : null
      return {
        label: m.label,
        url: m.links?.length ? '' : duHref(m.href),
        alignRight: i >= 7,
        groups: mg ? mg.groups : m.links?.length ? [{ heading: m.label, links: mapLinks(m.links) }] : [],
        mega: mg ? mg.mega : { enabled: false },
      }
    }),
)

await payload.updateGlobal({
  slug: 'du-header',
  data: {
    branding: { siteName: 'University of Delhi', logo: logoId, emblem: emblemId },
    utility: {
      recognitions: recog,
      recruit: recog[0],
      quickLinks: quick,
      quickLinksLabel: 'Quick links',
      homeLink: { label: 'Home', url: '/' },
      srAccess: { label: 'Screen reader access', url: '/screen-reader-access' },
      englishLabel: 'English',
      hindiLabel: 'हिंदी',
      hindiUrl: U(/हिंदी/).href || 'https://hindi.du.ac.in/',
    },
    directories,
    search: { placeholder: 'Search du.ac.in', action: '/search' },
    cta: L('Admissions 2026-27', D.cta?.href || 'https://admission.uod.ac.in/'),
    nav,
    highlights: {
      enabled: true,
      label: 'Highlights',
      items: D.ticker.map((t: any) => ({
        label: t.label,
        // local page where one exists; otherwise the specific news article (not the generic /news list)
        url: TICKER_URL[t.label] || (/mact=News/i.test(t.href) ? t.href : duHref(t.href)),
        urgent: /Refund/i.test(t.label),
      })),
    },
  } as any,
})
log('du-header seeded (12 menus, 3 directories, recognitions, quick links, ticker).')

/* ============================================================ du-footer */
const footerGroups = D.footer.groups
  .filter((x: any) => !/Copyright/i.test(x.heading))
  .map((x: any) => ({ heading: x.heading, links: mapLinks(x.links) }))

const policyLinks = [
  L('Privacy Policy', '/privacy-policies'),
  L('Disclaimer', '/disclaimer'),
  L('Site Map', '/a-z'),
  L('Accessibility Statement', '/accessibility-statement'),
  L('Help', '/help'),
  L('Feedback', '/feedback'),
  L('Terms of Use', '/terms-of-use'),
  L('Copyright Policy', '/copyright-policy'),
  L('Hyperlinking Policy', '/hyperlinking-policy'),
]

await payload.updateGlobal({
  slug: 'du-footer',
  data: {
    branding: {
      logo: logoId,
      logoAlt: 'University of Delhi',
      contacts: [
        { icon: 'map-pin', title: 'North Campus', text: 'Delhi – 110007' },
        { icon: 'map-pin', title: 'South Campus', text: 'Benito Juarez Marg, South Moti Bagh, New Delhi – 110021' },
      ],
      mapLink: { label: 'DU Map', url: 'https://maps.google.com/?q=University+of+Delhi' },
    },
    columns: [...footerGroups, { heading: 'Website policies', links: policyLinks }],
    social: {
      title: 'Connect with us',
      links: [
        { platform: 'facebook', label: 'DU on Facebook', url: D.social.facebook },
        { platform: 'x', label: 'DU on X', url: D.social.x },
        { platform: 'youtube', label: 'DU on YouTube', url: 'https://www.youtube.com/c/UnivofDelhi' },
        { platform: 'instagram', label: 'DU on Instagram', url: 'https://www.instagram.com/univofdelhi/' },
        { platform: 'linkedin', label: 'DU on LinkedIn', url: 'https://www.linkedin.com/company/univ-of-delhi/' },
      ],
    },
    bottomBar: {
      copyrightText: 'University of Delhi',
      showDynamicYear: true,
      poweredBy: { label: 'Samarth', url: 'https://du.samarth.ac.in' },
      maintainedBy: { label: 'DUCC', url: '/ducc' },
      securityNote: 'Security audited (OWASP Top 10)',
      hindiDomains: D.footer.all
        .filter((l: any) => /भारत/.test(l.label))
        .map((l: any) => L(l.label, l.href)),
      lastUpdated: 'Last updated: 24 November 2026',
    },
  } as any,
})
log('du-footer seeded (5 columns, Hindi IDNs, bottom bar).')

await payload.updateGlobal({
  slug: 'du-theme-settings',
  data: {
    typography: {
      headingFont: 'newsreader',
      bodyFont: 'dm-sans',
      sticky: 'compact',
      heroStyle: 'photo',
      highlightsBarStyle: 'white',
    },
  } as any,
})
log('du-theme-settings defaults set (photo/white/compact, Newsreader + DM Sans).')

/* ============================================================ home page (all 14 sections) */
const sec = (band: 'white' | 'tint' = 'white', anchor?: string) => ({ band, anchor })
const head = (title: string, opts: { subtitle?: string; linkStyle?: 'outline' | 'textlink'; link?: any; highlight?: string } = {}) => ({
  title,
  highlight: opts.highlight,
  subtitle: opts.subtitle,
  linkStyle: opts.linkStyle || 'outline',
  link: opts.link,
})

const NOTICE_TABS: [string, string][] = [
  ['notifications', 'Notifications'],
  ['latest', 'Latest News'],
  ['press', 'Press Releases'],
  ['spotlight', 'Spotlight'],
  ['lectures', 'Lecture Series'],
  ['inmedia', 'In Media'],
  ['exams', 'Examinations & Results'],
]

const ACT_TABS: [string, string, string[]][] = [
  ['recent', 'Recent Activities', ['act-recent-1', 'act-recent-2', 'act-recent-3', 'act-recent-4']],
  ['initiatives', 'New Initiatives', ['act-initiatives-1', 'act-initiatives-2', 'act-initiatives-3', 'act-initiatives-4']],
  ['awards', 'Awards', ['act-awards-1', 'act-awards-2', 'act-awards-3', 'act-awards-4']],
  ['linkages', 'Global Linkages', ['act-linkages-1', 'act-linkages-2', 'act-linkages-3']],
]

const ic = (re: RegExp) => D.icons.find((x: any) => re.test(x.label)) || { href: '#' }
const sy = (re: RegExp) => D.quick.syllabi.find((x: any) => re.test(x.label)) || { href: '#' }
const st = (re: RegExp) => D.quick.stats.find((x: any) => re.test(x.label)) || { href: '#' }
const gl = (re: RegExp) => D.gallery.links.find((x: any) => re.test(x.label)) || { href: '#' }
const ml = (menuRe: RegExp, linkRe: RegExp) => {
  const m = D.menus.find((x: any) => menuRe.test(x.label))
  return (m && m.links.find((l: any) => linkRe.test(l.label))) || { href: '#' }
}

const colleges = D.colleges
  .flatMap((g: any) => g.links)
  .filter((l: any) => l.label)
  .map((l: any) => ({ name: l.label.trim(), url: duHref(l.href) }))

const rajWord = (D.quick.rajbhasha.word.match(/आज का शब्द\s*-\s*(.+)/) || [])[1] || 'उत्पादकता - Productivity'
const [wHi, wEn] = rajWord.split(/\s*-\s*/)

const layout: any[] = [
  {
    blockType: 'duHero',
    srTitle: 'University of Delhi — दिल्ली विश्वविद्यालय',
    slides: [
      {
        image: await img('hero-1'),
        chip: '20 November 2026',
        chipTone: 'gold',
        title: '103rd Annual Convocation',
        summary: 'The 103rd Annual Convocation of the University of Delhi. Watch the ceremony and the Vice-Chancellor’s address.',
        button: L('Watch the convocation', D.hero[0]?.href || 'https://www.youtube.com/live/ePqeq-ldfRE'),
      },
      {
        image: await img('hero-2'),
        chip: '29 October 2026',
        chipTone: 'gold',
        title: 'International Conference on Advanced Materials for Energy and Textile Applications',
        summary: 'An international conference on advanced materials for energy and textile applications.',
        button: L('Watch the session', D.hero[1]?.href || 'https://www.youtube.com/live/2vM33MiMPbg'),
      },
      {
        image: await img('hero-3'),
        chip: 'Featured highlight',
        chipTone: 'ghost',
        title: 'Inaugural Graduating Cohort 2027',
        summary: 'The inaugural graduating cohort of the Faculty of Technology, 2027. Recruiters can register with the Training and Placement Cell.',
        button: L('Recruit with us', D.hero[2]?.href || 'https://tnpfot.du.ac.in/'),
      },
      {
        image: await img('hero-4'),
        chip: '8 September 2026',
        chipTone: 'gold',
        title: 'विकसित भारत : हिंदी भाषा और साहित्य',
        summary: 'A programme on Hindi language and literature.',
        button: L('Read more', duHref(D.hero[3]?.href)),
      },
      {
        image: await img('hero-5'),
        chip: '30 October 2026',
        chipTone: 'gold',
        title: '‘Cyber सतर्कता 1.0’ to Promote Cybersecurity Awareness and Digital Safety',
        summary: 'A campaign to promote cybersecurity awareness and digital safety.',
        button: L('Read more', duHref(D.hero[4]?.href)),
      },
    ],
    tasks: [
      { icon: 'layers', title: 'Programmes', sub: 'Every UG, PG and Ph.D. programme', url: '/programmes' },
      { icon: 'graduation', title: 'Admissions 2026‑27', sub: 'Programmes, eligibility and how to apply', url: duHref(ic(/Study at DU/).href) },
      { icon: 'clip', title: 'Examination & Results', sub: 'Date sheets, results and notices', url: duHref(ic(/Examination/).href) },
      { icon: 'briefcase', title: 'Work with DU', sub: 'Recruitment and vacancies', url: duHref(ic(/Work with DU/).href) },
      { icon: 'book', title: 'NEP: UGCF 2022 Syllabi', sub: 'Undergraduate curriculum framework', url: duHref(sy(/UGCF/).href) },
      { icon: 'books', title: 'NEP: PGCF 2024 Syllabi', sub: 'Postgraduate curriculum framework', url: duHref(sy(/PGCF/).href) },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duFind',
    kicker: 'Start your DU journey',
    heading: 'What can we help you find?',
    placeholder: 'e.g. B.Com (Hons), Hindu College, admissions',
    buttonLabel: 'Search',
    action: '/search',
    coursesLabel: 'Courses',
    websiteLabel: 'Whole website',
    popularLabel: 'Popular',
    chips: [
      L('Undergraduate', duHref(ml(/Courses/, /^Under-Graduate$/).href)),
      L('Postgraduate', duHref(ml(/Courses/, /^Post-Graduate$/).href)),
      L('Ph.D.', duHref(ml(/Courses/, /^Ph\.D\.$/).href)),
      L('Colleges', duHref(ml(/Academics/, /^Colleges$/).href)),
      L('Departments', duHref(ml(/Academics/, /^Departments$/).href)),
      L('Academic calendar', duHref(ml(/Academics/, /^Academic Calendar$/).href)),
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duNotices',
    head: head('Notices & updates', { linkStyle: 'outline', link: L('View all notices', '/news') }),
    tabs: NOTICE_TABS.map(([key, label]) => {
      const list = D.notices[key] || []
      return {
        label,
        notices: list.slice(0, 10).map((r: any) => ({
          day: String(r.day || ''),
          month: String(r.mon || ''),
          title: String(r.title || ''),
          url: duHref(r.href),
          isNew: r.mon === 'Nov' && Number(r.day) >= 17 && (!r.posted || /2026/.test(r.posted)),
          tag: r.pdf ? 'PDF' : r.posted && !/2026/.test(r.posted) ? r.posted.slice(-4) : undefined,
        })),
        viewAll: L(`All ${label.toLowerCase()} (${list.length})`, '/news'),
      }
    }),
    eventsTitle: 'Latest events',
    events: (D.notices.events || []).slice(0, 6).map((r: any) => ({
      day: String(r.day || ''),
      month: String(r.mon || ''),
      title: String(r.title || ''),
      url: duHref(r.href),
    })),
    eventsMore: L(`All events (${(D.notices.events || []).length})`, '/events'),
    sec: sec('tint', 'notices'),
  },
  {
    blockType: 'duFocus',
    head: head('DU in Focus', {
      subtitle: 'Activities, new initiatives, awards and global linkages from across the University.',
      linkStyle: 'outline',
      link: L('View all activities', '/news'),
    }),
    tabs: await Promise.all(
      ACT_TABS.map(async ([key, label, slots]) => {
        const list = D.activities[key] || []
        const [first, ...rest] = list
        return {
          label,
          feature: {
            image: await img(slots[0]),
            tag: 'Feature',
            date: first?.date ? longDate(first.date) : '',
            title: splitDate(first?.title || 'Untitled').title,
            url: duHref(first?.href),
          },
          items: await Promise.all(
            rest.map(async (c: any, idx: number) => ({
              image: await img(slots[idx + 1] || slots[0]),
              meta: c.date ? longDate(c.date) : '',
              title: splitDate(c.title || 'Untitled').title,
              url: duHref(c.href),
            })),
          ),
        }
      }),
    ),
    sec: sec('white'),
  },
  {
    blockType: 'duStats',
    kicker: 'DU at a glance',
    items: [
      { icon: 'calendar', value: '1922', label: 'Established' },
      { icon: 'layers', value: '16', label: 'Faculties', url: duHref(st(/Faculties/).href) },
      { icon: 'building', value: '86', label: 'Departments', url: duHref(st(/Departments/).href) },
      { icon: 'columns', value: '91', label: 'Colleges', url: duHref(st(/Colleges/).href) },
      { icon: 'users', value: '7', suffix: ' lakh+', label: 'Students' },
      { icon: 'award', value: 'A++', label: 'NAAC grade' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duSpot',
    head: head('Spotlight'),
    items: [
      {
        image: await img('spot-1'),
        tone: 'purple',
        heading: 'DU Centenary',
        url: ic(/Centenary/).href || 'https://centenary.du.ac.in/',
        text: 'A hundred years of the University of Delhi, 1922–2022: the celebrations, the commemorative coin and the stories of a century.',
      },
      {
        image: await img('spot-2'),
        tone: 'gold',
        heading: 'University Highlights 2025',
        url: gl(/^Highlights 2025/).href || 'https://www.du.ac.in/uploads/2026/03032026_University-Highlights.pdf',
        text: 'The year at DU in one report: academics, research, students, sport and the University’s achievements (PDF).',
      },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duCollege',
    image: await img('college'),
    kicker: 'Find a college',
    heading: `${colleges.length} colleges and institutions, one University`,
    placeholder: 'Type a college name, e.g. Hindu',
    buttonLabel: 'Find',
    caption: 'Vice Regal Lodge, University of Delhi',
    browseAll: L('Browse all colleges A–Z', duHref(st(/Colleges/).href)),
    colleges,
    sec: sec('white'),
  },
  {
    blockType: 'duExplore',
    head: head('Explore the University', { linkStyle: 'outline', link: L('More about DU', '/about-du') }),
    items: [
      { image: await img('gallery-1'), title: 'Colleges A–Z', text: 'Links to all 91 colleges of the University of Delhi.', url: duHref(st(/Colleges/).href) },
      { image: await img('gallery-2'), title: 'Departments by faculty', text: '86 departments across the University’s 16 faculties.', url: duHref(st(/Departments/).href) },
      { image: await img('gallery-3'), title: 'Public Self Disclosure', text: 'Statutory disclosures of the University.', url: duHref(D.quick.psd.href) },
    ],
    word: {
      enabled: true,
      label: L(D.quick.rajbhasha.label, D.quick.rajbhasha.href),
      kicker: 'आज का शब्द',
      hindi: wHi,
      english: wEn,
    },
    sec: sec('tint'),
  },
  {
    blockType: 'duCta',
    kicker: 'Want to know more about University of Delhi?',
    heading: 'Ready to start your exciting journey?',
    text: 'Check the registration process for the academic session 2026-27.',
    button: L('Go to the Admission Website', D.cta?.href || 'https://admission.uod.ac.in/'),
    image: await img('gallery-1'),
    sec: sec('white'),
  },
  {
    blockType: 'duAud',
    showMotif: true,
    head: head('Information for', { subtitle: 'Start from who you are.' }),
    items: [
      { image: await img('aud-1'), tone: 't1', title: 'Prospective students', sub: 'Admissions 2026-27', url: D.cta?.href || 'https://admission.uod.ac.in/' },
      { image: await img('aud-2'), tone: 't2', title: 'Students', sub: 'Opportunities and scholarships', url: '/opportunities-scholarships' },
      { image: await img('aud-3'), tone: 't3', title: 'International students', sub: "Foreign Students' Registry", url: 'http://fsr.du.ac.in/' },
      { image: await img('aud-4'), tone: 't3', title: 'Researchers', sub: 'Research opportunities', url: '/research-opportunities' },
      { image: await img('aud-5'), tone: 't1', title: 'Faculty', sub: 'Faculty members', url: '/faculty-of-arts-2' },
      { image: await img('aud-6'), tone: 't2', title: 'Alumni', sub: 'Alumni website', url: 'http://alumni.du.ac.in/' },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duCta',
    kicker: 'The Office of Dean Students’ Welfare',
    heading: 'Careers & Placements',
    text: "The Central Placement Cell (CPC) connects University of Delhi talent with leading employers through campus placements, internships, career workshops and flagship fairs like Avasar.",
    button: L('Explore opportunities', 'https://placement.du.ac.in/'),
    image: await img('aud-2'),
    sec: sec('tint'),
  },
  {
    blockType: 'duMosaic',
    head: head('DU in pictures and film', {
      subtitle: 'A century of the University of Delhi, its campus and its people.',
      linkStyle: 'outline',
      link: L('View Entire Gallery', gl(/View Entire Gallery/).href || 'http://glimpses.du.ac.in/'),
    }),
    feature: {
      image: await img('mosaic-1'),
      title: 'DU – Short Movie',
      sub: 'Watch the DU short movie: a century of the University of Delhi (YouTube)',
      url: duHref(ic(/Short Movie/).href),
      isVideo: true,
    },
    tiles: [
      { image: await img('mosaic-2'), title: 'Glimpses', sub: 'The University’s photo gallery', url: ic(/Glimpses/).href || 'https://glimpses.du.ac.in/' },
      { image: await img('mosaic-3'), title: 'DU Centenary', sub: 'A hundred years of the University, 1922–2022', url: ic(/Centenary/).href || 'https://centenary.du.ac.in/' },
    ],
    more: L('Highlights 2025 (PDF)', gl(/^Highlights 2025/).href || 'https://www.du.ac.in/uploads/2026/03032026_University-Highlights.pdf'),
    sec: sec('white'),
  },
  {
    blockType: 'duPride',
    photos: [{ image: await img('pride-1') }, { image: await img('pride-2') }, { image: await img('pride-3') }],
    heading: 'Points of pride',
    tiles: [
      { icon: 'award', tone: 'p1', text: 'Recognised as an Institution of Eminence by the Government of India.', button: L('Institution of Eminence', U(/Eminence/).href) },
      { icon: 'award', tone: 'p2', text: 'Accredited with the highest A++ grade by NAAC.', button: L('DU and NAAC', '/about-du/du-naac') },
      { icon: 'layers', tone: 'p3', text: 'The University’s data and standing in the National Institutional Ranking Framework.', button: L('DU and NIRF', '/du-nirf') },
      { icon: 'columns', tone: 'p4', text: 'How the University of Delhi places in national and international rankings.', button: L('DU rankings', '/du-ranking') },
    ],
    sec: sec('white'),
  },
  {
    blockType: 'duSvc',
    head: head('Services'),
    items: [
      { image: await img('service-1'), title: D.services[0]?.label || 'IT Services (DUCC)', url: duHref(D.services[0]?.href) },
      { image: await img('service-2'), title: D.services[1]?.label || 'Counselling Sessions', url: duHref(D.services[1]?.href) },
      { image: await img('service-3'), title: D.services[2]?.label || 'HR & Trainings', url: duHref(D.services[2]?.href) },
      { image: await img('service-4'), title: D.services[3]?.label || 'Cyber Security', url: duHref(D.services[3]?.href) },
    ],
    sec: sec('tint'),
  },
  {
    blockType: 'duSocial',
    head: head('DU@Social Media'),
    cols: [
      { icon: 'facebook', title: 'Facebook', desc: 'Posts load when this section scrolls into view.', links: [], foot: L('View posts on Facebook', D.social.facebook) },
      { icon: 'x', title: 'Posts from UnivofDelhi', desc: 'Posts load when this section scrolls into view.', links: [], foot: L('View posts on X', D.social.x) },
      { icon: 'youtube', title: 'YouTube', links: (D.social.youtube || []).map((v: any) => L(v.label, v.href)) },
      { icon: 'x', title: 'Posts from CyberDost', desc: 'Posts load when this section scrolls into view.', links: [], foot: L('View posts on X', D.social.cyberdost) },
    ],
    sec: sec('white'),
  },
]

const existing = await payload.find({ collection: 'du-pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })
if (existing.docs[0]) {
  await payload.update({ collection: 'du-pages', id: existing.docs[0].id as any, data: { title: 'Home', layout } as any })
  log('du-pages home updated (14 sections, 91 colleges, all mockup media).')
} else {
  await payload.create({
    collection: 'du-pages',
    data: { title: 'Home', slug: 'home', metaDescription: 'University of Delhi — admissions, academics, research, colleges, notices and events.', layout } as any,
  })
  log('du-pages home created (14 sections, 91 colleges, all mockup media).')
}

if (process.argv.includes('--activate')) {
  const s: any = await payload.findGlobal({ slug: 'site-settings' })
  log(`(previous Site Settings → template: "${s?.siteTemplate || 'usf'}")`)
  await payload.updateGlobal({ slug: 'site-settings', data: { siteTemplate: 'du' } as any })
  log('Site Settings → template set to "du".')
}

log('Done.')
process.exit(0)
