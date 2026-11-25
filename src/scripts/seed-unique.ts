/**
 * Template 4 ("Unique") demo content: placeholder images (the Template 2 placeholder artwork copied into
 * public/unique-assets/images, uploaded to `uq-media`) and one demo page per page type under /demo/…,
 * together using every Template 4 block, plus the editable 404 page.
 *
 * Demo pages live under /demo (demo home = /demo) so they NEVER replace a real page: the site's own home,
 * about, news … pages (in any template) keep showing through the content bridge. The uq-header /
 * uq-footer globals only get styling (dark header, sticky, colour stripe); their content stays empty
 * so the real header / footer of Template 2 → Template 1 fills them.
 *
 * Idempotent: pages are upserted by slug, media by filename, globals overwritten.
 * Unique pages are never shown by the other templates (the content bridge is one-way into Unique),
 * so seeding changes nothing on Templates 1–3.
 *
 * News / Events are SHARED collections (every template lists them). Demo items are only created when
 * they have none of their own yet (`--news` forces it); their slugs all start with "demo-" (news also
 * has the category "Demo") and `--clean` removes them again.
 *
 * Usage: pnpm seed:unique            pages, media, globals (+ demo news / events if there are none)
 *        pnpm seed:unique -- --news  also add the demo news / events when others exist
 *        pnpm seed:unique -- --clean remove the demo news / events (slugs starting with "demo-")
 */
process.env.PAYLOAD_PUSH = 'false'
import path from 'path'
import { getPayload } from 'payload'
import { heading, list, paragraph, rich, richFromText, textNode } from '../lib/bridge/rich'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)
const DEMO = 'Demo'

/* ================================================================== --clean */
if (process.argv.includes('--clean')) {
  for (const collection of ['news', 'events'] as const) {
    const res = await payload.delete({ collection, where: { slug: { like: 'demo-' } }, depth: 0 })
    log(`removed ${res.docs.length} demo ${collection}`)
  }
  process.exit(0)
}

/* ================================================================== media (copied placeholders) */
const IMAGES = path.resolve(process.cwd(), 'public/unique-assets/images')
const media = new Map<string, number | string>()
async function img(name: string, alt = '') {
  const filename = `${name}.svg`
  if (media.has(filename)) return media.get(filename)!
  const found = await payload.find({ collection: 'uq-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const doc: any = found.docs[0] || (await payload.create({ collection: 'uq-media', data: { alt }, filePath: path.join(IMAGES, filename), depth: 0 }))
  media.set(filename, doc.id)
  return doc.id
}

/* ================================================================== helpers */
const p = (text: string) => paragraph([textNode(text)])
const body = (...nodes: any[]) => rich(nodes)
const link = (label: string, url: string) => ({ label, url })
const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Donec ullamcorper nulla non metus auctor fringilla.'

/* ================================================================== demo news / events */
async function demoFeeds() {
  const [news, events] = await Promise.all([
    payload.count({ collection: 'news', where: { slug: { not_like: 'demo-' } } }),
    payload.count({ collection: 'events', where: { slug: { not_like: 'demo-' } } }),
  ])
  const force = process.argv.includes('--news')
  const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString()
  if (force || news.totalDocs === 0) {
    const stories = [
      ['Researchers map the river delta in record detail', 'New survey techniques reveal how sediment moves through the estuary.'],
      ['Students launch a campus food-sharing network', 'A student-led project now redistributes surplus food every week.'],
      ['New library wing opens to the public', 'Study spaces, a makerspace and extended opening hours.'],
      ['University joins international climate partnership', 'Twelve universities will share data on urban heat.'],
      ['Alumni award winners announced', 'Five graduates are recognised for service to their communities.'],
      ['Spring open days: booking now open', 'Meet staff and students, tour the campus and explore courses.'],
    ]
    for (const [i, [title, excerpt]] of stories.entries()) {
      const slug = `demo-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`
      const data: any = { title, slug, excerpt, category: DEMO, status: 'published', publishedAt: day(-i * 3), author: 'News Office', content: body(p(excerpt), p(LOREM), p(LOREM)) }
      const found = await payload.find({ collection: 'news', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      if (found.docs[0]) await payload.update({ collection: 'news', id: found.docs[0].id, data, depth: 0 })
      else await payload.create({ collection: 'news', data, depth: 0 })
    }
    log(`demo news: ${stories.length}`)
  } else log('news: existing items kept, no demo news added (use --news to add them)')
  if (force || events.totalDocs === 0) {
    const list = [
      ['Open day: undergraduate study', 'Main campus', '10:00–16:00'],
      ['Public lecture: cities after carbon', 'Great Hall', '18:00'],
      ['Research showcase', 'Science Park', '09:30–13:00'],
      ['Careers fair', 'Student Centre', '11:00–15:00'],
      ['Winter concert', 'Music Building', '19:30'],
    ]
    for (const [i, [title, location, timeString]] of list.entries()) {
      const slug = `demo-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`
      const data: any = { title, slug, location, timeString, category: 'Campus Life', startDate: day(5 + i * 6), description: `${title}. ${LOREM}` }
      const found = await payload.find({ collection: 'events', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      if (found.docs[0]) await payload.update({ collection: 'events', id: found.docs[0].id, data, depth: 0 })
      else await payload.create({ collection: 'events', data, depth: 0 })
    }
    log(`demo events: ${list.length}`)
  } else log('events: existing items kept, no demo events added (use --news to add them)')
}

/* ================================================================== pages */
async function pages() {
  const sec = (extra: Record<string, unknown> = {}) => ({ reveal: true, ...extra })
  const homeHero = await Promise.all([img('ph-16x9-1'), img('ph-16x9-2'), img('ph-16x9-3')])
  const cards = await Promise.all([img('ph-3x2-1'), img('ph-3x2-2'), img('ph-3x2-3'), img('ph-3x2-4')])
  const portraits = await Promise.all([img('ph-1x1-1'), img('ph-1x1-2'), img('ph-1x1-3')])
  const wide = await Promise.all([img('ph-2x1-1'), img('ph-2x1-2')])
  const tall = await img('ph-4x5-1')

  const nav = (current: string) => ({
    blockType: 'uqSidenav',
    sectionTitle: 'About us',
    sectionUrl: '/about',
    sticky: true,
    navItems: [
      { label: 'About us', url: '/about', isCurrent: current === 'about' },
      { label: 'Our people', url: '/people', isCurrent: current === 'people' },
      { label: 'A–Z of services', url: '/a-z', isCurrent: current === 'a-z' },
      { label: 'Campus life', url: '/campus-life', isCurrent: current === 'campus-life' },
      { label: 'Contact us', url: '/contact', isCurrent: current === 'contact' },
    ],
    showToc: current === 'about',
    tocTitle: 'On this page',
    tocItems: [link('Our story', '#our-story'), link('Facts and figures', '#facts'), link('Governance', '#governance'), link('Documents', '#documents')],
  })

  const PAGES: any[] = [
    /* ---------------------------------------------------------------- home */
    {
      slug: 'home',
      title: 'Home',
      metaDescription: 'University Name — study, research and campus life.',
      hideFeedback: true,
      layout: [
        {
          blockType: 'uqHeroSlider',
          height: 'tall',
          interval: 8,
          srTitle: 'University Name',
          slides: [
            { image: homeHero[0], focus: 'center', kicker: 'Undergraduate study', heading: 'Find the course that fits your future', text: 'More than 200 degrees, taught by people who lead their fields.', cta: link('Find a course', '/courses'), secondary: link('Visit us', '/campus-life') },
            { image: homeHero[1], focus: 'top', kicker: 'Research', heading: 'Ideas that change how we live', text: 'From climate to medicine: research with real-world impact.', cta: link('Explore research', '/research') },
            { image: homeHero[2], focus: 'center', kicker: 'Campus life', heading: 'A campus that feels like home', text: 'Clubs, sport, music and a city on your doorstep.', cta: link('Campus life', '/campus-life'), secondary: link('Accommodation', '/campus-life#housing') },
          ],
        },
        {
          blockType: 'uqStats',
          style: 'band',
          image: wide[0],
          head: { title: 'University Name at a glance' },
          items: [
            { value: '26,000', label: 'students from 150 countries' },
            { value: '94', suffix: '%', label: 'of graduates in work or further study', source: 'Graduate outcomes survey, 2025' },
            { prefix: 'No.', value: '1', label: 'for student satisfaction in the region' },
            { value: '£180', suffix: 'm', label: 'research income each year' },
          ],
          cta: link('Facts and figures', '/about#facts'),
          sec: sec({ flushTop: false }),
        },
        {
          blockType: 'uqCardGrid',
          source: 'manual',
          columns: '4',
          head: { title: 'Study with us', intro: 'Choose the route that suits you.', link: link('All courses', '/courses') },
          items: [
            { image: cards[0], title: 'Undergraduate', url: '/courses', text: 'Bachelor’s degrees and foundation years.' },
            { image: cards[1], title: 'Postgraduate', url: '/courses', text: 'Master’s, PhD and research degrees.' },
            { image: cards[2], title: 'International', url: '/courses', text: 'Entry requirements, visas and support.' },
            { image: cards[3], title: 'Online & part-time', url: '/courses', text: 'Flexible study around your life.' },
          ],
          sec: sec({ band: 'white' }),
        },
        {
          blockType: 'uqFeature',
          theme: 'dark',
          image: wide[1],
          title: 'Built for what comes next',
          body: body(p('Our new science quarter brings labs, studios and start-ups together in one place, open to students from every subject.')),
          links: [link('Science quarter', '/research'), link('Innovation hub', '/research'), link('Start-up support', '/research'), link('Partnerships', '/research')],
          cta: link('Discover the science quarter', '/research'),
          sec: sec(),
        },
        { blockType: 'uqNewsList', source: 'latest', limit: 4, showImages: true, head: { title: 'Latest news', link: link('All news', '/news') }, sec: sec({ band: 'white' }) },
        { blockType: 'uqEventList', source: 'upcoming', limit: 4, featureFirst: true, head: { title: 'Upcoming events', link: link('All events', '/events') }, sec: sec() },
        {
          blockType: 'uqQuotes',
          head: { title: 'Faces and voices' },
          items: [
            { image: portraits[0], quote: 'The lecturers knew my name from week one. That made all the difference.', name: 'Amira K.', role: 'BSc Biology, 2026' },
            { image: portraits[1], quote: 'I came for the course and stayed for the people. The city is part of the campus.', name: 'Daniel O.', role: 'MA History' },
            { image: portraits[2], quote: 'My placement year turned into a job offer before I graduated.', name: 'Priya S.', role: 'MEng Civil Engineering' },
          ],
          sec: sec({ band: 'sky' }),
        },
        {
          blockType: 'uqCtaBand',
          title: 'Come and see for yourself',
          text: 'Book an open day or take the virtual tour from home.',
          image: homeHero[2],
          button: link('Book an open day', '/events'),
          secondary: link('Virtual tour', '/campus-life'),
          sec: sec(),
        },
      ],
    },

    /* ---------------------------------------------------------------- inner page */
    {
      slug: 'about',
      title: 'About us',
      metaDescription: 'Who we are, what we do and how the university is run.',
      breadcrumbs: [{ label: 'About us' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'About us', intro: body(p('A public research university with a 150-year history and a global outlook.')), image: wide[0], caption: 'The main quadrangle in spring.' },
        {
          blockType: 'uqColumns',
          layout: 'sidebar',
          aside: [nav('about')],
          main: [
            { blockType: 'uqRichText', body: body(heading('Our story', 'h2'), p(LOREM), p(LOREM), list([[textNode('Teaching rated excellent')], [textNode('Research in 40 disciplines')], [textNode('Partners in 60 countries')]])), sec: sec({ anchor: 'our-story' }) },
            { blockType: 'uqFigure', image: wide[1], caption: 'Students in the new library wing.', captionStyle: 'bar' },
            { blockType: 'uqQuote', variant: 'inline', quote: 'A university should be a place where every question is welcome.', cite: 'Vice-Chancellor' },
            { blockType: 'uqStats', style: 'grid', items: [{ value: '1876', label: 'founded' }, { value: '8', label: 'faculties' }, { value: '3,400', label: 'staff' }, { value: '210,000', label: 'alumni' }], head: { title: 'Facts and figures' }, sec: sec({ anchor: 'facts' }) },
            {
              blockType: 'uqAccordion',
              variant: 'block',
              title: 'Governance',
              showExpandAll: true,
              items: [
                { heading: 'Council', openByDefault: true, content: body(p('Council is the governing body of the university. ' + LOREM)) },
                { heading: 'Senate', content: body(p('Senate oversees teaching and research. ' + LOREM)) },
                { heading: 'Executive board', content: body(p(LOREM)) },
              ],
              sec: sec({ anchor: 'governance' }),
            },
            {
              blockType: 'uqTable',
              caption: 'Student numbers by level, 2025/26',
              columns: [{ text: 'Level' }, { text: 'Full-time' }, { text: 'Part-time' }],
              rows: [
                { cells: [{ text: 'Undergraduate' }, { text: '17,200' }, { text: '1,100' }] },
                { cells: [{ text: 'Postgraduate taught' }, { text: '4,900' }, { text: '1,300' }] },
                { cells: [{ text: 'Postgraduate research' }, { text: '1,400' }, { text: '200' }] },
              ],
            },
            { blockType: 'uqDivider' },
            {
              blockType: 'uqFileList',
              head: { title: 'Documents' },
              files: [
                { label: 'Annual report 2025', url: '/unique-assets/images/ph-4x3-1.svg', size: 'SVG, sample file' },
                { label: 'Strategy 2030', url: '/unique-assets/images/ph-4x3-2.svg', size: 'SVG, sample file' },
                { label: 'Modern slavery statement', url: '/unique-assets/images/ph-4x3-3.svg', size: 'SVG, sample file' },
              ],
              sec: sec({ anchor: 'documents' }),
            },
            { blockType: 'uqNotice', variant: 'info', title: 'Freedom of information', text: 'You can ask for information the university holds. We reply within 20 working days.' },
          ],
          sec: sec({ band: 'white' }),
        },
      ],
    },

    /* ---------------------------------------------------------------- people */
    {
      slug: 'people',
      title: 'Our people',
      breadcrumbs: [{ label: 'About us', url: '/about' }, { label: 'Our people' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'Our people', intro: body(p('The leadership team and academic leads.')) },
        { blockType: 'uqProfile', name: 'Professor Jane Doe', nameLevel: 'h2', role: 'Vice-Chancellor', image: tall, contact: [{ icon: 'mail', text: 'vc@example.edu', url: 'mailto:vc@example.edu' }, { icon: 'phone', text: '+44 1234 567890' }], bio: body(p(LOREM)), sec: sec({ band: 'white' }) },
        {
          blockType: 'uqCardGrid',
          source: 'manual',
          variant: 'person',
          columns: '4',
          head: { title: 'Senior leadership' },
          items: [
            { image: portraits[0], title: 'Dr Samuel Reyes', role: 'Provost', url: '/people' },
            { image: portraits[1], title: 'Professor Mei Lin', role: 'Pro-Vice-Chancellor, Research', url: '/people' },
            { title: 'Hannah Okafor', role: 'Chief Operating Officer', url: '/people' },
            { title: 'Professor Tomás Silva', role: 'Pro-Vice-Chancellor, Education', url: '/people' },
          ],
          sec: sec(),
        },
      ],
    },

    /* ---------------------------------------------------------------- A–Z listing */
    {
      slug: 'a-z',
      title: 'A–Z of services',
      breadcrumbs: [{ label: 'About us', url: '/about' }, { label: 'A–Z of services' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'A–Z of services', intro: body(p('Every department, office and service in one list.')) },
        {
          blockType: 'uqAzIndex',
          sticky: true,
          filter: true,
          filterLabel: 'Filter services',
          links: [
            'Accommodation office', 'Admissions', 'Alumni relations', 'Careers service', 'Chaplaincy', 'Counselling', 'Disability support', 'Estates',
            'Finance office', 'Graduate school', 'Health centre', 'IT services', 'International office', 'Library', 'Museum', 'Music centre',
            'Nursery', 'Research office', 'Security', 'Sport centre', 'Students’ union', 'Timetabling', 'Volunteering', 'Wellbeing',
          ].map((label) => link(label, '/a-z')),
          sec: sec({ band: 'white' }),
        },
      ],
    },

    /* ---------------------------------------------------------------- media-rich landing */
    {
      slug: 'campus-life',
      title: 'Campus life',
      breadcrumbs: [{ label: 'Campus life' }],
      layout: [
        { blockType: 'uqSplitHero', title: 'Campus life', intro: body(p('Sport, culture, clubs and a supportive community.')), image: tall, buttons: [{ label: 'Accommodation', url: '#housing', style: 'primary' }, { label: 'Clubs and societies', url: '#clubs', style: 'secondary' }] },
        { blockType: 'uqKeyFacts', srTitle: 'Key facts', items: [{ label: 'Clubs', value: '300+' }, { label: 'Rooms', value: '6,500' }, { label: 'Sports', value: '55' }, { label: 'Green space', value: '40 ha' }] },
        { blockType: 'uqTiles', head: { title: 'Explore' }, items: [{ image: cards[0], title: 'Sport', url: '#clubs' }, { image: cards[1], title: 'Arts and music', url: '#clubs' }, { image: cards[2], title: 'Food and drink', url: '#clubs' }, { image: cards[3], title: 'Getting around', url: '#clubs' }], sec: sec({ band: 'white' }) },
        { blockType: 'uqGallery', head: { title: 'Around campus' }, items: [{ image: cards[0], caption: 'The lake in autumn' }, { image: cards[1], caption: 'Library reading room' }, { image: wide[0], caption: 'Main quad', wide: true }, { image: cards[2], caption: 'Sports centre' }, { image: cards[3], caption: 'Students’ union' }], sec: sec({ anchor: 'clubs' }) },
        { blockType: 'uqVideo', sourceType: 'embed', embedUrl: 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ', poster: wide[1], playLabel: 'Play the campus tour video', caption: 'A three-minute tour of the main campus.', head: { title: 'Campus tour' }, sec: sec({ band: 'white' }) },
        { blockType: 'uqTextSplit', title: 'Where you’ll live', body: body(p('All first-year students are guaranteed a room. ' + LOREM)), buttons: [{ label: 'Accommodation guide', url: '/campus-life#housing', style: 'primary' }], sec: sec({ anchor: 'housing' }) },
        { blockType: 'uqCarousel', source: 'news', limit: 6, head: { title: 'Stories from campus' }, sec: sec({ band: 'white' }) },
        { blockType: 'uqLinkList', title: 'Useful links', style: 'rules', items: [link('Term dates', '/a-z'), link('Campus map', '/a-z'), link('Travel and parking', '/a-z')] },
        { blockType: 'uqSearchBand', title: 'Looking for something specific?', action: '/search', formLabel: 'Site search', idPrefix: 'life', inputName: 'q', inputLabel: 'Search the website', placeholder: 'Search', buttonLabel: 'Search', radios: [] },
      ],
    },

    /* ---------------------------------------------------------------- news listing */
    {
      slug: 'news',
      title: 'News',
      breadcrumbs: [{ label: 'News' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'News', intro: body(p('Stories from across the university.')) },
        { blockType: 'uqNewsList', source: 'latest', showImages: true, filters: { enabled: true, keywordParam: 'q' }, pager: { enabled: true, pageSize: 5 }, sec: sec({ band: 'white', anchor: 'news-all' }) },
      ],
    },

    /* ---------------------------------------------------------------- events listing */
    {
      slug: 'events',
      title: 'Events',
      breadcrumbs: [{ label: 'Events' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'Events', intro: body(p('Lectures, open days, concerts and more.')) },
        { blockType: 'uqEventList', source: 'upcoming', featureFirst: true, filters: { enabled: true }, pager: { enabled: true, pageSize: 6 }, sec: sec({ band: 'white', anchor: 'events-all' }) },
      ],
    },

    /* ---------------------------------------------------------------- contact */
    {
      slug: 'contact',
      title: 'Contact us',
      breadcrumbs: [{ label: 'Contact us' }],
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'Contact us', intro: body(p('We usually reply within two working days.')) },
        {
          blockType: 'uqContactCards',
          variant: 'contact',
          columns: '3',
          items: [
            { icon: 'phone', title: 'Phone', value: '+44 1234 567890', valueUrl: 'tel:+441234567890', text: 'Monday to Friday, 9:00–17:00' },
            { icon: 'mail', title: 'Email', value: 'enquiries@example.edu', valueUrl: 'mailto:enquiries@example.edu' },
            { icon: 'map-pin', title: 'Address', value: 'University Name\n1 University Road\nCity AB1 2CD', address: true },
          ],
          sec: sec({ band: 'white' }),
        },
        {
          blockType: 'uqContactForm',
          panel: true,
          panelTitle: 'Send us a message',
          idPrefix: 'contact',
          action: '/contact',
          method: 'post',
          fields: [
            { name: 'topic', label: 'What is your enquiry about?', fieldType: 'select', required: true, emptyOption: 'Please choose', options: [{ label: 'Studying here', value: 'study' }, { label: 'Research', value: 'research' }, { label: 'Something else', value: 'other' }] },
            { name: 'name', label: 'Full name', fieldType: 'text', required: true, halfWidth: true, autocomplete: 'name' },
            { name: 'email', label: 'Email address', fieldType: 'email', required: true, halfWidth: true, autocomplete: 'email' },
            { name: 'message', label: 'Your message', fieldType: 'textarea', required: true, rows: 6 },
          ],
          submitLabel: 'Send message',
          sec: sec(),
        },
      ],
    },

    /* ---------------------------------------------------------------- 404 (editable; used by every unknown URL) */
    {
      slug: 'not-found',
      title: 'Page not found',
      hideFeedback: true,
      layout: [
        {
          blockType: 'uqPageHero',
          variant: 'stacked',
          title: 'Sorry, we can’t find that page',
          intro: body(p('The page may have moved or no longer exists, or the address may have been typed incorrectly. Try searching, or use one of the links below.')),
          errorCode: '404',
          errorLabel: 'Error',
          searchForm: { enabled: true, action: '/search', param: 'q', label: 'Search the website', placeholder: 'Search this website', buttonLabel: 'Search' },
          sec: sec({ reveal: false }),
        },
        { blockType: 'uqLinkGrid', title: 'Popular pages', links: [link('Home page', '/'), link('News', '/news'), link('Events', '/events'), link('A–Z of services', '/a-z'), link('Contact us', '/contact')], sec: sec({ reveal: false }) },
      ],
    },

    /* ---------------------------------------------------------------- search */
    {
      slug: 'search',
      title: 'Search',
      hideFeedback: true,
      layout: [
        { blockType: 'uqPageHero', variant: 'default', title: 'Search' },
        { blockType: 'uqSearchResults', param: 'q', sec: sec({ band: 'white' }) },
      ],
    },
  ]

  // Demo pages move under /demo; their links to each other follow (shared routes such as /news stay).
  const DEMO_PAGES = new Set(PAGES.map((pg) => pg.slug).filter((sl) => sl !== 'not-found'))
  const demoSlug = (sl: string) => (sl === 'home' ? 'demo' : `demo/${sl}`)
  const relink = (v: any): any => {
    if (Array.isArray(v)) return v.map(relink)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, relink(x)]))
    if (typeof v !== 'string') return v
    const m = v.match(/^\/([a-z-]*)(#.*)?$/)
    if (!m) return v
    const target = m[1] || 'home'
    return DEMO_PAGES.has(target) && !['news', 'events', 'search'].includes(target) ? `/${demoSlug(target)}${m[2] || ''}` : v
  }
  for (const page of PAGES) {
    const isDemo = DEMO_PAGES.has(page.slug)
    const slug = isDemo ? demoSlug(page.slug) : page.slug
    const data = {
      hideFeedback: false,
      ...(isDemo ? relink(page) : page),
      slug,
      ...(isDemo ? { title: page.slug === 'home' ? 'Demo: home' : page.title, breadcrumbs: [{ label: 'Demo', url: '/demo' }, ...(page.breadcrumbs || []).map(relink)].filter((b) => slug !== 'demo' || b.label !== 'Demo') } : {}),
    }
    const found = await payload.find({ collection: 'uq-pages', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    if (found.docs[0]) await payload.update({ collection: 'uq-pages', id: found.docs[0].id, data, depth: 0 })
    else await payload.create({ collection: 'uq-pages', data, depth: 0 })
    log(`page: /${slug}`)
  }
}

/* ================================================================== globals */
async function globals() {
  // Styling only: empty content fields are filled from the site's real header / footer (content bridge).
  await payload.updateGlobal({
    slug: 'uq-header',
    data: {
      branding: { siteName: 'University Name' },
      styling: { theme: 'dark', sticky: true },
      utilityLinks: [],
      ctas: [],
      infoFor: { label: 'Info for', links: [] },
      alert: { enabled: false, label: '', text: '', date: '', linkLabel: '', linkUrl: '' },
      searchPanel: { enabled: true, heading: '', quickLinks: [] },
      megaMenu: { enabled: true, items: [], promo: { enabled: false } },
    } as any,
    depth: 0,
  })
  await payload.updateGlobal({
    slug: 'uq-footer',
    data: {
      styling: { theme: 'light', stripe: true },
      branding: { logoAlt: '' },
      columns: [],
      contact: { address: '', phone: '', linkLabel: 'Contact us', linkUrl: '/contact' },
      social: { links: [] },
      bottomBar: { copyrightText: 'University Name', showDynamicYear: true, legalLinks: [] },
    } as any,
    depth: 0,
  })
  await payload.updateGlobal({ slug: 'uq-theme-settings', data: { feedback: { enabled: true } } as any, depth: 0 })
  log('globals: uq-header, uq-footer, uq-theme-settings')
}

await demoFeeds()
await pages()
await globals()
log('Template 4 demo content ready. Select it in Site Settings → Site template.')
process.exit(0)
