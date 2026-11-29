import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import configPromise from '../payload.config'
import { cleanHref } from '../lib/url'

const DELETE_USF_PAGE_IDS = [
  3, 4, 5, 7, 12, 14, 15, 16, 17, 18, 20, 21, 22, 25, 26, 28, 29, 30, 31, 32,
  35, 37, 38, 40, 41, 42, 43, 44, 45, 48, 49, 50, 51, 52, 53, 57, 58, 59, 60,
  61, 62, 63, 64, 65, 90,
]

const PHOTO_DIR = path.resolve(process.cwd(), 'docs/du-redesign/mockup/img/photos')

const UPLOAD_SPECS: Array<{ src: string; target: string; alt: string }> = [
  { src: 'hero-1.webp', target: 'du-campus-hero-1.webp', alt: 'University of Delhi North Campus heritage building' },
  { src: 'hero-2.webp', target: 'du-campus-hero-2.webp', alt: 'University of Delhi academic courtyard and students' },
  { src: 'hero-3.webp', target: 'du-campus-hero-3.webp', alt: 'University of Delhi research and campus life' },
  { src: 'hero-4.webp', target: 'du-campus-hero-4.webp', alt: 'University of Delhi campus skyline panorama' },
  { src: 'hero-5.webp', target: 'du-campus-hero-5.webp', alt: 'University of Delhi centenary architecture' },
  { src: 'spot-1.webp', target: 'du-campus-spot-1.webp', alt: 'Visit University of Delhi campus' },
  { src: 'spot-2.webp', target: 'du-campus-spot-2.webp', alt: 'University of Delhi South Campus grounds' },
  { src: 'gallery-1.webp', target: 'du-campus-gallery-1.webp', alt: 'North Campus Arts Faculty facade' },
  { src: 'gallery-2.webp', target: 'du-campus-gallery-2.webp', alt: 'Students walking across University of Delhi campus' },
  { src: 'gallery-3.webp', target: 'du-campus-gallery-3.webp', alt: 'South Campus gardens and academic blocks' },
  { src: 'pride-1.webp', target: 'du-campus-pride-1.webp', alt: 'University of Delhi convocation and student achievement' },
  { src: 'pride-2.webp', target: 'du-campus-pride-2.webp', alt: 'University of Delhi leadership and faculty' },
  { src: 'pride-3.webp', target: 'du-campus-pride-3.webp', alt: 'University of Delhi cultural and youth festival' },
  { src: 'service-1.webp', target: 'du-campus-service-1.webp', alt: 'University of Delhi research laboratories' },
  { src: 'service-2.webp', target: 'du-campus-service-2.webp', alt: 'University of Delhi central library and scholars' },
  { src: 'service-3.webp', target: 'du-campus-service-3.webp', alt: 'University of Delhi incubation and innovation centre' },
  { src: 'service-4.webp', target: 'du-campus-service-4.webp', alt: 'University of Delhi scientific research equipment' },
]

async function ensureDuMedia(payload: any): Promise<Record<string, number>> {
  const out: Record<string, number> = {}
  for (const spec of UPLOAD_SPECS) {
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: spec.target } },
      limit: 1,
      depth: 0,
    })
    const doc = existing.docs[0] as any
    if (doc && fs.existsSync(path.join(process.cwd(), 'public/media', doc.filename))) {
      out[spec.target] = doc.id
      continue
    }
    const srcPath = path.join(PHOTO_DIR, spec.src)
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing local photo asset: ${srcPath}`)
    }
    const fileData = fs.readFileSync(srcPath)
    const created = await payload.create({
      collection: 'media',
      data: { alt: spec.alt },
      file: {
        data: fileData,
        mimetype: 'image/webp',
        name: spec.target,
        size: fileData.length,
      },
    })
    out[spec.target] = created.id
    console.log(`Uploaded media [${created.id}] ${spec.target}`)
  }
  return out
}

const URL_REPLACEMENTS: Array<[RegExp, string]> = [
  [/https?:\/\/jobs\.usf\.edu\/?/gi, '/tenders-and-quotations'],
  [/https?:\/\/usf\.az1\.qualtrics\.com[^\s"'<]*/gi, '/administration'],
  [/mailto:help@usf\.edu/gi, 'mailto:infocentre@du.ac.in'],
  [/https?:\/\/(?:www\.)?usf\.edu\/about-usf\/contact-usf\.aspx[^\s"'<]*/gi, '/administration'],
  [/https?:\/\/(?:www\.)?usf\.edu\/about-usf\/points-of-pride\.aspx[^\s"'<]*/gi, '/du-ranking'],
  [/https?:\/\/(?:www\.)?usf\.edu\/about-usf\/(?:economic-impact|reporting-resources)\.aspx[^\s"'<]*/gi, '/about-du/annual-reports'],
  [/https?:\/\/(?:www\.)?usf\.edu\/campus-life\/graduation-preparation\.aspx[^\s"'<]*/gi, '/academics'],
  [/https?:\/\/(?:www\.)?usf\.edu\/undergradcatalog[^\s"'<]*/gi, '/courses-syllabi'],
  [/https?:\/\/catalog\.usf\.edu[^\s"'<]*/gi, '/courses-syllabi'],
  [/https?:\/\/(?:www\.)?usf\.edu\/research-innovation[^\s"'<]*/gi, '/research'],
  [/https?:\/\/(?:health|academicplanning|maps)\.usf\.edu[^\s"'<]*/gi, '/campuses'],
  [/https?:\/\/(?:www\.)?usf\.edu[^\s"'<]*/gi, '/about-du'],
  [/^\/?about-(?:usf|du)\/visit-usf$/i, '/admissions/visit'],
  [/^\/?about-usf\/leadership$/i, '/administration'],
  [/^\/?about-usf\/accreditation$/i, '/about-du/du-naac'],
  [/^\/?about-usf\/facts-statistics$/i, '/du-ranking'],
  [/^\/?about-usf\/student-consumer-information$/i, '/about-du/annual-reports'],
  [/^\/?about-usf\/history-traditions$/i, '/about-du'],
  [/^\/?about-usf\/mission-vision$/i, '/about-du/mission-vision'],
  [/^\/?about-usf\/annual-reports$/i, '/about-du/annual-reports'],
  [/^\/?about-usf(?:\/.*)?$/i, '/about-du'],
  [/^\/?locations\/tampa-campus$/i, '/north-campus'],
  [/^\/?locations\/stpetersburg-campus$/i, '/south-campus'],
  [/^\/?campaigns\/bold70$/i, '/about-du'],
  [/^\/?universtity-handbooks$/i, '/university-handbooks'],
]

function sanitizeUrl(raw: string): string {
  let u = raw.trim()
  if (!u) return u
  for (const [re, to] of URL_REPLACEMENTS) {
    if (re.test(u)) u = u.replace(re, to)
  }
  return cleanHref(u) || u
}

const TEXT_REPLACEMENTS: Array<[RegExp, string]> = [
  [
    /An AAU member with campuses across the Tampa Bay region,\s*the University of South Florida is dedicated to empowering students to maximize their potential for lifelong success\.?/gi,
    "Founded in 1922, the University of Delhi is India's premier institution of higher learning, committed to academic excellence, inclusion, and nation-building.",
  ],
  [
    /USF serves nearly 50,000 students at its campuses in Tampa and St\. Petersburg and has an annual economic impact of over \$9 billion to the state of Florida\.?/gi,
    'University of Delhi serves over 6.5 lakh students across North Campus, South Campus, and constituent colleges in Delhi.',
  ],
  [
    /University of South Florida ’s accreditation is reaffirmed every ten years by the Southern Association of Colleges and Schools, Commission on Colleges \(SACSCOC\)\.?/gi,
    'University of Delhi is accredited with A+ Grade by the National Assessment and Accreditation Council (NAAC) and recognized as an Institution of Eminence.',
  ],
  [
    /USF's 14 colleges offer 89 undergraduate and [\s\S]*?(?="|$)/gi,
    'The University of Delhi offers diverse undergraduate, postgraduate, and doctoral programmes across faculties, departments, and constituent colleges.',
  ],
  [/All the USF campus resources and amenities you need/gi, 'All University of Delhi campus resources and amenities you need'],
  [/Top 50 elite research universities, the University of South Florida is one of the fastest growing in federal/gi, "Among India's top public universities, the University of Delhi drives multidisciplinary research and"],
  [/Research and innovation at the University of South Florida leads to better healthcare, AI and cybersecurity[\s\S]*?stronger\./gi, 'Research and innovation at the University of Delhi advance science, humanities, sustainable technology, and societal impact across India.'],
  [/University of South Florida/gi, 'University of Delhi'],
  [/Work at USF/gi, 'Work with DU'],
  [/Visit USF/gi, 'Visit DU'],
  [/Contact USF/gi, 'Contact DU'],
  [/About USF/gi, 'About DU'],
  [/USF Home/gi, 'DU Home'],
  [/USF Health/gi, 'East Campus'],
  [/Tampa Campus/gi, 'North Campus'],
  [/St\. Petersburg Campus/gi, 'South Campus'],
  [/USF AT YOUR OWN PACE/gi, 'DU AT YOUR OWN PACE'],
  [/USF Research/gi, 'DU Research'],
  [/help@usf\.edu/gi, 'infocentre@du.ac.in'],
  [/usf\.edu/gi, 'du.ac.in'],
  [/https?:\/\/usf\.az1\.qualtrics\.com[^\s"'<]*/gi, '/administration'],
  [/\bUSF\b/g, 'DU'],
  [/Tampa Bay|Tampa|St\. Petersburg|Florida/gi, 'Delhi'],
  [/\bBulls\b/g, 'DU students'],
  [/bold70/gi, 'du-centenary'],
]

function sanitizeText(raw: string): string {
  let out = raw
  for (const [re, to] of TEXT_REPLACEMENTS) {
    out = out.replace(re, to)
  }
  return out
}

function deepSanitizeNode(
  val: any,
  missingMediaIds: Set<number>,
  fallbackHeroId: number,
  keyName = '',
): any {
  if (val === null || val === undefined) return val
  if (typeof val === 'number') {
    if (missingMediaIds.has(val) && (keyName === 'image' || keyName === 'poster')) {
      return fallbackHeroId
    }
    if (missingMediaIds.has(val) && (keyName === 'video' || keyName === 'mobileImage' || keyName === 'backgroundImage')) {
      return null
    }
    return val
  }
  if (typeof val === 'string') {
    if (keyName === 'url' || keyName.endsWith('Url')) {
      return sanitizeUrl(val)
    }
    return sanitizeText(val)
  }
  if (Array.isArray(val)) {
    return val.map((item) => deepSanitizeNode(item, missingMediaIds, fallbackHeroId, keyName))
  }
  if (typeof val === 'object') {
    const out: Record<string, any> = {}
    for (const [k, v] of Object.entries(val)) {
      if (k === 'id' || k === 'createdAt' || k === 'updatedAt') {
        out[k] = v
      } else {
        out[k] = deepSanitizeNode(v, missingMediaIds, fallbackHeroId, k)
      }
    }
    return out
  }
  return val
}

async function main() {
  const payload = await getPayload({ config: configPromise })

  // 1. Upload local crisp DU photos into Template 1 `media`
  const mediaIds = await ensureDuMedia(payload)
  const hero1 = mediaIds['du-campus-hero-1.webp']
  const hero2 = mediaIds['du-campus-hero-2.webp']
  const hero3 = mediaIds['du-campus-hero-3.webp']
  const hero4 = mediaIds['du-campus-hero-4.webp']
  const spot1 = mediaIds['du-campus-spot-1.webp']
  const spot2 = mediaIds['du-campus-spot-2.webp']
  const gal1 = mediaIds['du-campus-gallery-1.webp']
  const gal2 = mediaIds['du-campus-gallery-2.webp']
  const gal3 = mediaIds['du-campus-gallery-3.webp']
  const pride1 = mediaIds['du-campus-pride-1.webp']
  const pride2 = mediaIds['du-campus-pride-2.webp']
  const pride3 = mediaIds['du-campus-pride-3.webp']
  const svc1 = mediaIds['du-campus-service-1.webp']
  const svc2 = mediaIds['du-campus-service-2.webp']
  const svc3 = mediaIds['du-campus-service-3.webp']
  const svc4 = mediaIds['du-campus-service-4.webp']

  // Build missingMediaIds (missing on disk OR leftover USF-branded media files) index across `media`
  const allMedia = await payload.find({ collection: 'media', limit: 1500, depth: 0 })
  const missingMediaIds = new Set<number>()
  for (const m of allMedia.docs as any[]) {
    const fn = String(m.filename || '')
    const missing = !fn || !fs.existsSync(path.join(process.cwd(), 'public/media', fn))
    const usfBranded = /(?:^|[-_ ])usf(?:[-_ .]|$)|bulls|tampa|visit-usf/i.test(fn)
    if (missing || usfBranded) {
      missingMediaIds.add(m.id)
    }
  }
  console.log(`Missing media IDs on disk: ${missingMediaIds.size}`)

  // 2. Delete USF pages from Template 1 (`pages`), demo pages from `ox-pages` & `uq-pages`
  for (const id of DELETE_USF_PAGE_IDS) {
    try {
      const exists = await payload.findByID({ collection: 'pages', id, depth: 0 }).catch(() => null)
      if (exists) {
        await payload.delete({ collection: 'pages', id })
        console.log(`Deleted pages[${id}] ${(exists as any).slug}`)
      }
    } catch (e: any) {
      console.warn(`Warn deleting pages[${id}]:`, e?.message || e)
    }
  }

  for (const coll of ['ox-pages', 'uq-pages'] as const) {
    const res = await payload.find({ collection: coll, limit: 200, depth: 0 })
    for (const d of res.docs as any[]) {
      if (d.slug === 'not-found') continue
      await payload.delete({ collection: coll, id: d.id })
      console.log(`Deleted ${coll}[${d.id}] ${d.slug}`)
    }
  }

  // Remove empty stub docs (`layout: []`) from `du-pages` so they never shadow real DU content across templates
  const allDuForPrune = await payload.find({ collection: 'du-pages', limit: 400, depth: 0 })
  for (const d of allDuForPrune.docs as any[]) {
    if (d.slug === 'not-found') continue
    if (!Array.isArray(d.layout) || d.layout.length === 0) {
      await payload.delete({ collection: 'du-pages', id: d.id })
      console.log(`Deleted empty du-pages[${d.id}] ${d.slug}`)
    }
  }

  // 3. Sanitize all kept DU pages + repair `pages/home`
  const remaining = await payload.find({ collection: 'pages', limit: 300, depth: 0 })
  for (const rawDoc of remaining.docs as any[]) {
    const trimmedSlug = String(rawDoc.slug || '').trim()
    if (trimmedSlug === 'home') {
      const updatedLayout = (rawDoc.layout || []).map((b: any) => {
        if (b.blockType === 'heroBanner') {
          return {
            ...b,
            badge: '104 Years of Excellence',
            headline: null,
            subheadline: 'A century of learning, inclusion and nation building.',
            mediaType: 'carousel',
            heroHeight: 'large',
            video: null,
            poster: hero1,
            videoDescription: 'University of Delhi North Campus heritage courtyard and students.',
            primaryButtonText: 'Explore DU',
            primaryButtonUrl: '/about-du',
            secondaryButtonText: 'Admissions',
            secondaryButtonUrl: 'https://admission.uod.ac.in/',
            slides: [
              {
                image: hero1,
                alt: 'University of Delhi North Campus heritage building',
                position: 'center',
                heading: '104 Years of Excellence',
                text: 'A century of learning, inclusion and nation building.',
                linkLabel: 'About DU',
                linkUrl: '/about-du',
              },
              {
                image: hero2,
                alt: 'University of Delhi courtyard and students',
                position: 'center',
                heading: 'Shaping Minds & Ideas',
                text: 'Vibrant academic programmes across faculties, departments, and constituent colleges.',
                linkLabel: 'Explore Academics',
                linkUrl: '/academics',
              },
              {
                image: hero3,
                alt: 'University of Delhi research and campus life',
                position: 'center',
                heading: 'Research & Innovation',
                text: 'Advancing discovery, culture, and social impact across North and South Campuses.',
                linkLabel: 'Research at DU',
                linkUrl: '/research',
              },
            ],
          }
        }
        if (b.blockType === 'audienceGateway') {
          return {
            ...b,
            agButtonBg: '#F5C84C',
            agButtonText: '#1F0A29',
            agButtonHoverBg: '#FFD966',
            agButtonHoverText: '#1F0A29',
            agSelectBg: '#FFFFFF',
            agSelectText: '#1F0A29',
            agSelectBorder: '#F5C84C',
          }
        }
        if (b.blockType === 'trendingHighlights') {
          const imgs = [spot1, gal1, spot2]
          return {
            ...b,
            cards: (b.cards || []).map((c: any, idx: number) => ({
              ...c,
              image: imgs[idx % imgs.length],
              linkUrl: idx === 2 ? '/campuses' : sanitizeUrl(String(c.linkUrl || '')),
            })),
          }
        }
        if (b.blockType === 'builtForFuture') {
          return {
            ...b,
            image: hero2,
          }
        }
        if (b.blockType === 'liveLife') {
          const imgs = [pride1, pride2, pride3, gal2]
          return {
            ...b,
            backgroundImage: null,
            cards: (b.cards || []).map((c: any, idx: number) => ({
              ...deepSanitizeNode(c, missingMediaIds, hero1),
              image: imgs[idx % imgs.length],
            })),
          }
        }
        if (b.blockType === 'oneUsf') {
          const imgs = [gal1, gal2, gal3, spot1]
          return {
            ...b,
            images: (b.images || []).map((it: any, idx: number) => ({
              ...it,
              image: imgs[idx % imgs.length],
            })),
          }
        }
        if (b.blockType === 'featuredNews') {
          const imgs = [svc1, svc2, svc3, svc4]
          return {
            ...b,
            heading: b.heading || 'Research & Innovations',
            viewAllText: b.viewAllText || 'Explore Research',
            viewAllUrl: b.viewAllUrl || '/research',
            cards: (b.cards || []).map((c: any, idx: number) => ({
              ...deepSanitizeNode(c, missingMediaIds, hero1),
              image: imgs[idx % imgs.length],
            })),
          }
        }
        if (b.blockType === 'momentStartsNow') {
          return {
            ...b,
            image: hero4,
            socialLinks: [
              { label: 'Instagram', url: 'https://www.instagram.com/univofdelhi/', newTab: true },
              { label: 'YouTube', url: 'https://www.youtube.com/@UnivofDelhi', newTab: true },
              { label: 'Facebook', url: 'https://www.facebook.com/UniversityofDelhi/', newTab: true },
              { label: 'LinkedIn', url: 'https://www.linkedin.com/company/univ-of-delhi/', newTab: true },
              { label: 'X', url: 'https://x.com/Delhiuniversit', newTab: true },
            ],
          }
        }
        return deepSanitizeNode(b, missingMediaIds, hero1)
      })

      await payload.update({
        collection: 'pages',
        id: rawDoc.id,
        data: { layout: updatedLayout },
      })
      console.log(`Updated pages[${rawDoc.id}] home with DU assets & clean hero/cards/social`)
      continue
    }

    const sanitizedTitle = sanitizeText(String(rawDoc.title || '').trim())
    const sanitizedMeta = rawDoc.metaDescription ? sanitizeText(String(rawDoc.metaDescription)) : rawDoc.metaDescription
    const sanitizedBc = deepSanitizeNode(rawDoc.breadcrumbs || [], missingMediaIds, hero1)
    const sanitizedLayout = deepSanitizeNode(rawDoc.layout || [], missingMediaIds, hero1)

    await payload.update({
      collection: 'pages',
      id: rawDoc.id,
      data: {
        slug: trimmedSlug,
        title: sanitizedTitle,
        metaDescription: sanitizedMeta,
        breadcrumbs: sanitizedBc,
        layout: sanitizedLayout,
      },
    })
  }
  console.log(`Sanitized all ${remaining.docs.length} kept DU pages.`)

  // 4. Ensure top-level `/amenities` page exists so clicking Amenities nav never 404s
  const amenitiesExisting = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'amenities' } },
    limit: 1,
    depth: 0,
  })
  if (!amenitiesExisting.docs.length) {
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Campus Amenities & Facilities | University of Delhi',
        slug: 'amenities',
        metaDescription: 'Explore University of Delhi centres, Computer Centre, Central Placement Cell, Conference Centre, Hostels, Sports, and student amenities.',
        breadcrumbs: [
          { label: 'DU Home', url: '/' },
          { label: 'Amenities', url: null },
        ],
        layout: [
          {
            blockType: 'interiorHero',
            variant: 'sectionHero',
            title: 'Campus Amenities & Centres',
            tagline: 'Essential student and faculty facilities across University of Delhi campuses.',
            image: hero2,
            overlay: true,
          },
          {
            blockType: 'infoSection',
            heading: 'University Facilities & Service Centres',
            description: 'Connect with dedicated university centres supporting placements, computing, conferences, hostels, health services, and student welfare.',
            links: [
              { label: 'Central Placement Cell', url: '/central-placement', newTab: false },
              { label: 'Computer Centre', url: '/Computer-Centre', newTab: false },
              { label: 'Conference Centre', url: '/Conference-Centre', newTab: false },
              { label: 'Centre for Professional Development in Higher Education', url: '/Centre-for-Professional-Development-in-Higher-Education', newTab: false },
              { label: "Delhi University Women's Association (DUWA)", url: "/Delhi-University-Women's-Association-(DUWA)", newTab: false },
              { label: 'Directorate of Hindi Medium Implementation', url: '/Directorate-of-Hindi-Medium-Implementation', newTab: false },
              { label: 'University Hostels & Health Services', url: '/about-du', newTab: false },
            ],
          },
        ],
      },
    })
    console.log('Created DU overview page: amenities')
  }

  // 4b. Ensure `/research` overview page exists in `pages` so all 5 templates show full DU research links
  const researchExisting = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'research' } },
    limit: 1,
    depth: 0,
  })
  if (!researchExisting.docs.length) {
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Research & Innovation | University of Delhi',
        slug: 'research',
        metaDescription: 'Explore University of Delhi Research Council, Innovation Projects, Patents, Research Ordinances, Ethics Committees, and Shodhganga repository.',
        breadcrumbs: [
          { label: 'DU Home', url: '/' },
          { label: 'Research', url: null },
        ],
        layout: [
          {
            blockType: 'interiorHero',
            variant: 'sectionHero',
            title: 'Research & Innovation',
            tagline: 'Multidisciplinary discovery, innovation councils, doctoral research, and global collaborations across the University of Delhi.',
            image: hero3,
            overlay: true,
          },
          {
            blockType: 'infoSection',
            heading: 'Research Ecosystem & Repositories',
            description: 'Access University of Delhi research guidelines, intellectual property facilitation, thesis repositories, and funding initiatives.',
            links: [
              { label: 'Research Profile', url: '/research-profile', newTab: false },
              { label: 'Research & Innovation', url: '/research-innovation', newTab: false },
              { label: 'Research Ordinances and Gazette Notification', url: '/research-ordinances-and-gazette-notification', newTab: false },
              { label: 'Institutional Human Ethics Committee', url: '/institutional-human-ethics-committee', newTab: false },
              { label: 'Prevention of Plagiarism & Shodhganga Thesis Repository', url: '/thesis-repository', newTab: false },
              { label: 'Annual Reports', url: '/about-du/annual-reports', newTab: false },
            ],
          },
        ],
      },
    })
    console.log('Created DU overview page: research')
  }

  // 5. Clean Template 1 `header` global
  const header = (await payload.findGlobal({ slug: 'header', depth: 0 })) as any
  const cleanNav = (header.mainNavItems || []).map((item: any) => {
    const label = String(item.label || '').trim()
    let url = sanitizeUrl(String(item.url || ''))
    if (label === 'Alumni') url = 'https://alumni.du.ac.in/'
    if (label === 'Tenders') url = '/tenders-and-quotations'
    if (label.startsWith('News')) url = '/news'
    return {
      ...item,
      label: label === 'News & Event' ? 'News & Events' : label,
      url,
      subItems: (item.subItems || []).map((sub: any) => ({
        ...sub,
        label: String(sub.label || '').trim(),
        url: sanitizeUrl(String(sub.url || '')),
      })),
    }
  })

  await payload.updateGlobal({
    slug: 'header',
    data: {
      universityName: 'University of Delhi',
      searchActionUrl: '/search',
      searchQueryParam: 'q',
      searchPlaceholder: 'Search DU...',
      quickLinks: (header.quickLinks || []).map((l: any) => ({
        ...l,
        label: String(l.label || '').trim(),
        url: sanitizeUrl(String(l.url || '')),
      })),
      ctaButtons: (header.ctaButtons || []).map((b: any) => ({
        ...b,
        label: String(b.label || '').trim(),
        url: sanitizeUrl(String(b.url || '')),
      })),
      mainNavItems: cleanNav,
    },
  })
  console.log('Cleaned header global (search=/search, trimmed nav/URLs).')

  // 6. Clean Template 1 `footer` global
  const footer = (await payload.findGlobal({ slug: 'footer', depth: 0 })) as any
  const validLogoId = footer.logo && !missingMediaIds.has(Number(footer.logo)) ? footer.logo : header.customLogo
  await payload.updateGlobal({
    slug: 'footer',
    data: {
      universityName: 'University of Delhi',
      phone: '+91-11-27006900',
      logo: validLogoId || undefined,
      socialLinks: (footer.socialLinks || []).map((l: any) => ({
        ...l,
        url: l.platform === 'youtube' ? 'https://www.youtube.com/@UnivofDelhi' : sanitizeUrl(String(l.url || '')),
      })),
      legalLinks: (footer.legalLinks || []).map((l: any) => ({
        ...l,
        label: String(l.label || '').trim(),
        url: sanitizeUrl(String(l.url || '')),
      })),
      navLinks: (footer.navLinks || []).map((l: any) => ({
        ...l,
        label: String(l.label || '').trim(),
        url: sanitizeUrl(String(l.url || '')),
      })),
    },
  })
  console.log('Cleaned footer global (+91-11-27006900, valid logo, YouTube URL, handbook URL).')

  // 7. Update `site-settings`: replace neon green `#6bff8e` with DU Purple/Gold theme & set Template 1 for verification
  const settings = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as any
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteTemplate: 'usf',
      theme: {
        ...(settings.theme || {}),
        font: 'default',
        primary: 'custom',
        primaryCustom: '#54206D',
        secondary: 'custom',
        secondaryCustom: '#351044',
        accent: 'custom',
        accentCustom: '#F5C84C',
        accentAlt: 'custom',
        accentAltCustom: '#71358C',
      },
    },
  })
  console.log('Updated site-settings.theme (#54206D / #351044 / #F5C84C) and set siteTemplate=usf.')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
