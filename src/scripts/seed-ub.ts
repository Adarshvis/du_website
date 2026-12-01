/**
 * Template 3 (Buffalo-style) demo content: placeholder images (original SVG artwork), the Template 3
 * header / footer globals and demo pages that show every block. Idempotent: pages are upserted by
 * slug, media by filename, globals overwritten. Generic copy only ("University Name").
 *
 * Pages use slugs that already exist in Template 1, so through the content bridge they only change
 * what Template 3 shows — they never add pages to the other templates.
 *
 * Usage: pnpm seed:ub
 */
process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload } from 'payload'
import { heading, linkNode, paragraph, rich, textNode } from '../lib/bridge/rich'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log(...a)

/* ================================================================== placeholder images */
// generated sources go to a temp dir; Payload copies the uploads into public/media-ub/
const IMG_DIR = path.join(os.tmpdir(), 'ub-seed-images')
fs.mkdirSync(IMG_DIR, { recursive: true })
const PAL = [
  ['#002f56', '#005bbb', '#2f9fd0'],
  ['#005bbb', '#2f9fd0', '#ffd86c'],
  ['#1b3a5c', '#00a69c', '#ffd86c'],
  ['#2b2f6b', '#005bbb', '#e56a54'],
  ['#0b4a3f', '#427d10', '#ffd86c'],
  ['#3a2f56', '#2f9fd0', '#e56a54'],
]
type Motif = 'campus' | 'people' | 'lab' | 'portrait' | 'map' | 'sky'
function svg(w: number, h: number, motif: Motif, p: number) {
  const [a, b, c] = PAL[p % PAL.length]
  const r = (x: number) => Math.round(x * 10) / 10
  let art = ''
  if (motif === 'campus' || motif === 'sky') {
    const n = 7
    for (let i = 0; i < n; i++) {
      const bw = w / n
      const bh = h * (0.22 + ((i * 37 + p * 11) % 30) / 100)
      art += `<rect x="${r(i * bw + bw * 0.08)}" y="${r(h - bh)}" width="${r(bw * 0.84)}" height="${r(bh)}" fill="#fff" opacity="${0.1 + (i % 3) * 0.05}"/>`
      for (let k = 0; k < 4; k++) art += `<rect x="${r(i * bw + bw * 0.25)}" y="${r(h - bh + bh * 0.15 + k * bh * 0.18)}" width="${r(bw * 0.5)}" height="${r(bh * 0.06)}" fill="${c}" opacity=".35"/>`
    }
    art += `<circle cx="${r(w * 0.78)}" cy="${r(h * 0.25)}" r="${r(h * 0.12)}" fill="${c}" opacity=".55"/>`
    if (motif === 'sky') art += `<path d="M0 ${r(h * 0.55)} Q ${r(w * 0.3)} ${r(h * 0.42)} ${r(w * 0.6)} ${r(h * 0.52)} T ${w} ${r(h * 0.47)} V ${h} H 0Z" fill="#fff" opacity=".12"/>`
  } else if (motif === 'people') {
    for (let i = 0; i < 4; i++) {
      const x = w * (0.18 + i * 0.22)
      const s = h * (0.13 + (i % 2) * 0.03)
      art += `<circle cx="${r(x)}" cy="${r(h * 0.45)}" r="${r(s)}" fill="#fff" opacity=".28"/><path d="M${r(x - s * 1.8)} ${h} Q ${r(x)} ${r(h * 0.5)} ${r(x + s * 1.8)} ${h}Z" fill="#fff" opacity=".22"/>`
    }
    art += `<circle cx="${r(w * 0.1)}" cy="${r(h * 0.15)}" r="${r(h * 0.08)}" fill="${c}" opacity=".6"/>`
  } else if (motif === 'lab') {
    art += `<path d="M${r(w * 0.4)} ${r(h * 0.15)} h${r(w * 0.2)} M${r(w * 0.44)} ${r(h * 0.15)} v${r(h * 0.25)} l-${r(w * 0.16)} ${r(h * 0.45)} h${r(w * 0.44)} l-${r(w * 0.16)} -${r(h * 0.45)} v-${r(h * 0.25)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${r(h * 0.02)}"/>`
    art += `<path d="M${r(w * 0.33)} ${r(h * 0.72)} h${r(w * 0.34)} l${r(w * 0.04)} ${r(h * 0.13)} h-${r(w * 0.42)}Z" fill="${c}" opacity=".7"/>`
    for (let i = 0; i < 9; i++) art += `<circle cx="${r(w * (0.08 + i * 0.11))}" cy="${r(h * (0.2 + ((i * 29) % 60) / 100))}" r="${r(h * 0.015 + (i % 3) * 3)}" fill="#fff" opacity=".25"/>`
  } else if (motif === 'portrait') {
    art += `<circle cx="${r(w / 2)}" cy="${r(h * 0.4)}" r="${r(w * 0.2)}" fill="#fff" opacity=".55"/><path d="M${r(w * 0.12)} ${h} Q ${r(w / 2)} ${r(h * 0.5)} ${r(w * 0.88)} ${h}Z" fill="#fff" opacity=".45"/>`
  } else if (motif === 'map') {
    art += `<rect width="${w}" height="${h}" fill="#cfe3f5"/><path d="M${r(w * 0.25)} ${r(h * 0.2)} L${r(w * 0.7)} ${r(h * 0.15)} L${r(w * 0.8)} ${r(h * 0.55)} L${r(w * 0.55)} ${r(h * 0.8)} L${r(w * 0.3)} ${r(h * 0.65)}Z" fill="#005bbb"/><circle cx="${r(w * 0.45)}" cy="${r(h * 0.45)}" r="${r(h * 0.035)}" fill="#e56a54"/><text x="${r(w * 0.47)}" y="${r(h * 0.43)}" font-family="Arial" font-weight="700" font-size="${r(h * 0.07)}" fill="#fff">Campus</text>`
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${art}</svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${art}</svg>`
}

const mediaIds = new Map<string, number | string>()
async function img(name: string, w: number, h: number, motif: Motif, p: number, alt: string) {
  const filename = `ub-${name}.svg`
  if (mediaIds.has(filename)) return mediaIds.get(filename)!
  const file = path.join(IMG_DIR, filename)
  fs.writeFileSync(file, svg(w, h, motif, p))
  const found = await payload.find({ collection: 'ub-media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  // overwriteExistingFiles: public/media-ub/ is tracked in git, so on a fresh database the file is
  // already on disk. Without this Payload renames the upload (ub-face-1.svg -> ub-face-13.svg), later
  // lookups by name hit the wrong row, and the seed fails with "filename must be unique". The SVGs
  // are deterministic, so overwriting rewrites identical bytes.
  const doc: any =
    found.docs[0] ||
    (await payload.create({ collection: 'ub-media', data: { alt }, filePath: file, depth: 0, overwriteExistingFiles: true }))
  mediaIds.set(filename, doc.id)
  return doc.id
}
const hero = (i: number, motif: Motif = 'campus') => img(`hero-${i}`, 1920, 1080, motif, i, '')
const square = (i: number, motif: Motif = 'people') => img(`sq-${i}`, 800, 800, motif, i, '')
const wide = (i: number, motif: Motif = 'campus') => img(`wide-${i}`, 1200, 800, motif, i, '')
const face = (i: number) => img(`face-${i}`, 600, 600, 'portrait', i, 'Placeholder portrait')

/* ================================================================== content helpers */
const B = (blockType: string, fields: Record<string, unknown>) => ({ blockType, ...fields })
const L = (label: string, url: string, extra: Record<string, unknown> = {}) => ({ label, url, newTab: false, ...extra })
const paras = (...ps: string[]) => rich(ps.map((p) => paragraph([textNode(p)])))
const lorem = 'Our faculty, students and partners work together on questions that matter, from local neighborhoods to global systems. This text is placeholder copy for the Template 3 demo.'
const cols = (title: string, links: { label: string; url: string }[]) => ({ title, links })

const ABOUT_NAV = { title: 'About Us', url: '/about-usf', links: [L('Quick Facts', '/about-usf'), L('Our Leadership', '/about-usf/leadership'), L('Visit Us', '/admissions/visit'), L('Mission and Vision', '/about-usf/mission-vision')], related: [L('History', '/about-usf/history-traditions'), L('Accreditation', '/about-usf/accreditation')] }
const ACAD_NAV = { title: 'Academics', url: '/academics', links: [L('Schools and Colleges', '/academics/colleges'), L('Degree Programs', '/academics/undergraduate-graduate-studies')], related: [L('Libraries', '/academics/libraries'), L('Academic Calendar', '/academics/courses-calendar')] }

const SCHOOLS = ['Architecture and Planning', 'Arts and Sciences', 'Business', 'Education', 'Engineering and Applied Sciences', 'Law', 'Medicine', 'Nursing', 'Public Health', 'Social Work']
const PROGRAMS = ['Accounting', 'Aerospace Engineering', 'Anthropology', 'Architecture', 'Art History', 'Biochemistry', 'Biomedical Engineering', 'Business Administration', 'Chemistry', 'Civil Engineering', 'Computer Science', 'Dance', 'Economics', 'Electrical Engineering', 'English', 'Environmental Studies', 'Film Studies', 'Finance', 'Geography', 'History', 'International Trade', 'Linguistics', 'Mathematics', 'Mechanical Engineering', 'Music', 'Nursing', 'Philosophy', 'Physics', 'Political Science', 'Psychology', 'Public Health', 'Sociology', 'Statistics', 'Theatre', 'Urban Planning']
const GRAD = ['Applied Economics', 'Bioinformatics', 'Data Science', 'Education Leadership', 'Law (JD)', 'Medicine (MD)', 'Public Administration', 'Social Work (MSW)', 'Structural Engineering']
const progLinks = (names: string[]) => names.map((x) => L(x, '/academics/undergraduate-graduate-studies'))
const future = (days: number) => new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + days)).toISOString()

/* ================================================================== pages */
async function pages() {
  const EVENTS = [
    { title: 'Visiting Artist Speaker Series', date: future(3), time: '6:30 PM – 9:00 PM', place: 'Center for the Arts' },
    { title: 'Film Screening and Conversation', date: future(8), time: '3:30 PM – 6:30 PM', place: 'Center for the Arts' },
    { title: 'Student Composers Concert', date: future(8), time: '7:30 PM', place: 'Concert Hall' },
    { title: 'Research Showcase', date: future(14), time: '10:00 AM – 2:00 PM', place: 'Student Union' },
  ].map((e) => ({ ...e, url: '/calendar' }))

  const list: { slug: string; title: string; meta: string; crumbs?: { label: string; url?: string }[]; layout: any[] }[] = [
    {
      slug: 'home',
      title: 'Home',
      meta: 'University Name — a research university (Template 3 demo).',
      layout: [
        B('ubHeroSlider', {
          height: 'full',
          srTitle: 'University Name',
          slides: [
            { image: await hero(1, 'lab'), heading: 'Creative solutions to the world’s most pressing challenges', link: L('Research', '/research') },
            { image: await hero(2, 'people'), heading: 'A commitment to communities here and around the globe', link: L('Community', '/about-usf/community') },
            { image: await hero(3, 'sky'), heading: 'Big ideas start on a campus built for discovery', link: L('Campus life', '/campus-life') },
            { image: await hero(4, 'campus'), heading: 'Find the path that is yours alone', link: L('Academics', '/academics') },
          ],
        }),
        B('ubIntro', {
          heading: 'We have your major',
          prompts: ['Aerospace engineering?', 'International trade?', 'Medicinal chemistry?', 'Dance?'].map((text) => ({ text })),
          text: 'Whatever your passion, you’ll find your path here. We offer 400+ academic programs, and we’re always creating more.',
          emphasis: '400+ academic programs',
          buttons: [L('Explore majors', '/academics/undergraduate-graduate-studies', { style: 'blue' }), L('Browse schools and colleges', '/academics/colleges', { style: 'blue' })],
        }),
        B('ubNewsCards', { source: 'latest', limit: 3 }),
        B('ubSectionBar', { heading: 'See how our research improves lives', style: 'centered', link: L('our research', '/research') }),
        B('ubEvents', { limit: 4, featureFirst: true, more: L('See more events', '/calendar'), items: EVENTS }),
        B('ubQuotes', {
          heading: 'Faces & Voices',
          items: [
            { image: await face(1), quote: 'This place is different from anywhere I have worked before. Everyone is committed to making the world a better place.', name: 'Professor A. Example', role: 'School of Architecture and Planning' },
            { image: await face(2), quote: 'I came for the program and stayed for the people. My mentors pushed me to try things I never thought I could.', name: 'B. Example', role: 'Class of 2026' },
            { image: await face(3), quote: 'Our lab partners with neighborhoods across the region. The research starts with the questions people actually ask.', name: 'Dr C. Example', role: 'Public Health' },
            { image: await face(4), quote: 'The community here feels like a small town inside a big university.', name: 'D. Example', role: 'Graduate student' },
          ],
        }),
        B('ubStats', {
          bg: 'net',
          items: [
            { prefix: 'Top', value: '40', label: 'among public universities' },
            { value: '1', suffix: 'st', label: 'in the region to join a national research association' },
            { prefix: '#', value: '1', label: 'public university in the state for research activity' },
            { prefix: '#', value: '22', label: 'for AI readiness' },
            { value: '12:1', label: 'student/faculty ratio' },
          ],
          cta: L('Learn more about us', '/about-usf'),
        }),
        B('ubCtaBand', {
          heading: 'Come see what it means to be part of our community',
          image: await hero(5, 'campus'),
          buttons: [L('Plan your visit', '/admissions/visit'), L('Contact us', '/about-usf'), L('Apply now', '/admissions')],
        }),
      ],
    },
    {
      slug: 'about-usf',
      title: 'Quick Facts',
      meta: 'Quick facts about University Name.',
      layout: [
        B('ubPageHeader', { heading: 'Quick Facts About Our University', lead: 'A flagship public research university, consistently recognized as one of the most exceptional and affordable universities.', image: await hero(6, 'sky'), highlight: 'University' }),
        B('ubStats', {
          heading: 'From every vantage point, we rank high',
          bg: 'photo',
          image: await hero(7, 'sky'),
          items: [
            { prefix: '#', value: '1', label: 'Public university in the state', source: 'University Rankings' },
            { value: '1', suffix: ' of 12', label: 'Universities reinventing education for the AI era' },
            { prefix: 'Top', value: '40', label: 'Among public universities', source: 'National Report' },
            { prefix: '#', value: '22', label: 'For hosting international students' },
            { prefix: '#', value: '9', label: 'In the region for entrepreneurship' },
          ],
        }),
        B('ubStats', {
          heading: 'Our university is its own city…',
          bg: 'navy',
          items: [
            { value: '3', label: 'Campuses' },
            { value: '18', label: 'residence halls & apartment complexes' },
            { value: '1,172', label: 'acres' },
            { value: '197', label: 'buildings' },
            { value: '7', label: 'libraries' },
          ],
          cta: L('Learn more about our campuses', '/locations'),
        }),
        B('ubTabs', {
          heading: 'These are the people who make it hum',
          style: 'panel',
          items: [
            { label: 'Students', body: rich([heading('21,188 undergraduates', 'h3'), paragraph([textNode('10,464 graduate students. 17% international, from 106 countries. 31% of undergraduates are the first in their family to go to college.')])]) },
            { label: 'Faculty', body: rich([heading('2,400+ faculty', 'h3'), paragraph([textNode('Including members of national academies, award-winning teachers and researchers who bring their work into the classroom.')])]) },
          ],
        }),
        B('ubIconGrid', {
          heading: 'And this is what we do for fun',
          bg: 'blue',
          items: [
            { icon: 'trophy', value: '16', label: 'Division I athletic programs' },
            { icon: 'people', value: '500+', label: 'student clubs' },
            { icon: 'globe', value: '60-acre', label: 'recreational lake' },
            { icon: 'heart', value: '5', label: 'fitness centers' },
            { icon: 'star', value: '9', label: 'theaters / performance venues' },
            { icon: 'map', value: '65-acre', label: 'living woods' },
          ],
          cta: L('Learn more about campus life', '/campus-life'),
        }),
      ],
    },
    {
      slug: 'academics',
      title: 'Academics',
      meta: 'Academics at University Name.',
      layout: [
        B('ubCaptionHero', {
          slides: [
            { image: await hero(8, 'campus'), heading: 'Top 10 reasons to get your degree here', text: 'From wide-ranging programs to world-renowned faculty to our inclusive culture, an education here checks every box.' },
            { image: await hero(9, 'lab'), heading: 'Research from day one', text: 'Undergraduates join labs, studios and field teams in their first year.' },
            { image: await hero(10, 'people'), heading: 'Learn anywhere', text: 'Hundreds of programs across the world provide access to a truly global education.' },
          ],
        }),
        B('ubPageHeader', { heading: 'The Academic Experience', lead: 'A college education is more than a degree — it’s a journey of personal transformation. We’re with you every step of the way.' }),
        B('ubButtonRow', { buttons: [L('Schools & Colleges', '/academics/colleges', { style: 'green' }), L('Degree Programs', '/academics/undergraduate-graduate-studies', { style: 'green' })] }),
        B('ubSectionBar', { heading: 'Take your learning to the next level', style: 'bar', text: 'We offer a multitude of resources to power your academic success. Below are just a few.' }),
        B('ubCardRow', {
          columns: '6',
          style: 'cards',
          items: [
            { image: await square(1, 'lab'), title: 'Libraries & Special Collections', text: 'An astounding array of resources and rare collections.', url: '/academics/libraries' },
            { image: await square(2, 'people'), title: 'Study Abroad', text: 'Hundreds of programs across the world.', url: '/academics' },
            { image: await square(3, 'people'), title: 'Academic Clubs', text: 'With hundreds of clubs, there’s a group to match any interest.', url: '/campus-life' },
            { image: await square(4, 'lab'), title: 'The Innovation Lab', text: 'Helping students turn ideas into ventures.', url: '/research' },
            { image: await square(5, 'people'), title: 'Career Design Center', text: 'Personally tailored services for every path.', url: '/campus-life/internships-student-employment' },
            { image: await square(6, 'campus'), title: 'Writing Center', text: 'Expert help to make any writing project its best.', url: '/academics/academic-resources' },
          ],
        }),
        B('ubIconGrid', {
          heading: 'Points of Pride',
          bg: 'blue',
          carousel: true,
          items: [
            { icon: 'globe', value: 'Study Abroad x 700', text: 'More than 700 programs in 60 countries.' },
            { icon: 'people', value: 'Personal Attention', text: 'Small seminars and dedicated advisors.' },
            { icon: 'map', value: 'Top 40', text: 'Among public universities nationally.' },
            { icon: 'cap', value: 'World-Class Faculty', text: 'Scholars and practitioners who lead their fields.' },
            { icon: 'bulb', value: 'Major Choices', text: '400+ programs to choose from.' },
            { icon: 'book', value: 'Honors College', text: 'A small-college experience inside a big university.' },
          ],
        }),
      ],
    },
    {
      slug: 'about-usf/leadership',
      title: 'Our Leadership',
      meta: 'University leadership.',
      crumbs: [{ label: 'About Us', url: '/about-usf' }, { label: 'Our Leadership' }],
      layout: [
        B('ubColumns', {
          nav: ABOUT_NAV,
          main: [
            B('ubPageHeader', { heading: 'Our Leadership', lead: 'Our administration establishes policies and sets the priorities for the university — academically, professionally and financially.' }),
            B('ubPeople', {
              groups: [
                {
                  heading: 'Executive Team',
                  people: [
                    { image: await face(5), name: 'A. Example', role: 'President', links: [L('Visit the Office of the President', '/about-usf/leadership')] },
                    { image: await face(6), name: 'B. Example', role: 'Provost and Executive Vice President for Academic Affairs', links: [L('Visit the Office of the Provost', '/about-usf/leadership')] },
                    { image: await face(7), name: 'C. Example', role: 'Executive Vice President for Finance and Administration', links: [L('Visit Administrative Services', '/about-usf/administrative-units')] },
                  ],
                },
                {
                  heading: 'Deans',
                  people: await Promise.all(
                    SCHOOLS.slice(0, 5).map(async (s, i) => ({ image: await face(8 + i), name: `${String.fromCharCode(68 + i)}. Example`, role: `School of ${s}`, links: [L(`Visit the School of ${s}`, '/academics/colleges')] })),
                  ),
                },
              ],
            }),
          ],
          aside: [B('ubRichText', { heading: 'Leadership searches', body: paras('Led by the president and provost, our leaders chart the course for the university’s future.') })],
        }),
      ],
    },
    {
      slug: 'academics/colleges',
      title: 'Our Schools and Colleges',
      meta: 'Schools and colleges.',
      crumbs: [{ label: 'Academics', url: '/academics' }, { label: 'Schools and Colleges' }],
      layout: [
        B('ubColumns', {
          nav: ACAD_NAV,
          main: [
            B('ubPageHeader', { heading: 'Our Schools and Colleges', lead: 'A flagship of the state university system and one of its largest and most comprehensive institutions.' }),
            B('ubLinkColumns', { columns: '2', links: SCHOOLS.map((s) => L(`School of ${s}`, '/academics/colleges')) }),
            B('ubCardRow', {
              style: 'banner',
              items: await Promise.all(
                SCHOOLS.slice(0, 5).map(async (s, i) => ({
                  title: `School of ${s}`,
                  image: await wide(i + 1, i % 2 ? 'lab' : 'people'),
                  buttons: [L('School Website', '/academics/colleges', { style: 'green' }), L('Departments', '/academics/colleges', { style: 'outline' }), L('Programs', '/academics/undergraduate-graduate-studies', { style: 'outline' })],
                })),
              ),
            }),
          ],
          aside: [],
        }),
      ],
    },
    {
      slug: 'academics/undergraduate-graduate-studies',
      title: 'Degree Programs',
      meta: 'Undergraduate and graduate degree programs.',
      crumbs: [{ label: 'Academics', url: '/academics' }, { label: 'Degree Programs' }],
      layout: [
        B('ubColumns', {
          nav: ACAD_NAV,
          main: [
            B('ubPageHeader', { heading: 'Degree Programs', lead: 'We offer a wide range of programs, including 150+ undergraduate degrees and 350+ graduate and professional programs.', share: true }),
            B('ubAzList', { tabs: [{ label: 'Undergraduate Programs', links: progLinks(PROGRAMS) }, { label: 'Graduate Programs', links: progLinks(GRAD) }] }),
          ],
          aside: [],
        }),
      ],
    },
    {
      slug: 'campus-life',
      title: 'Campus Life',
      meta: 'Life on campus.',
      crumbs: [{ label: 'Campus Life' }],
      layout: [
        B('ubColumns', {
          nav: {},
          main: [
            B('ubNotice', { tone: 'blue', body: paras('Campus life doesn’t just take place in the classroom. We have comfortable campus living, 500+ student clubs, Division I athletics, concerts, speakers and tons of school spirit.') }),
            B('ubFeatureStack', {
              rows: [
                { image: await wide(6, 'people'), heading: 'What to Do', text: paras('Performances, lecture series, gallery openings and events bring the community together — whatever the time of year.'), links: [L('Events calendar', '/calendar'), L('Concert halls', '/campus-life/arts-culture'), L('Speakers series', '/campus-life/activities-programs')] },
                { image: await wide(7, 'people'), heading: 'Go Team!', text: paras('Sixteen Division I athletic programs compete in the conference. Come cheer.'), links: [L('Athletics', '/campus-life/athletics-fitness'), L('Buy tickets', '/campus-life/athletics-fitness')] },
                { image: await wide(8, 'campus'), heading: 'Where to Live, What to Eat', text: paras('More than a dozen residence halls and five apartment communities put you at the heart of university life.'), links: [L('Campus living', '/campus-life/housing-dining'), L('Dining halls', '/campus-life/housing-dining')] },
                { image: await wide(9, 'sky'), heading: 'Be Well, Live Well', text: paras('Intramurals, club sports, outdoor recreation and health services for the whole community.'), links: [L('Recreation', '/campus-life/athletics-fitness'), L('Health services', '/campus-life/health-safety')] },
              ],
            }),
          ],
          aside: [B('ubEvents', { heading: 'Calendar Highlight', limit: 2, featureFirst: false, items: EVENTS.slice(0, 2) }), B('ubFigure', { image: await wide(10, 'sky'), caption: 'A year in pictures', url: '/campus-life' })],
        }),
      ],
    },
    {
      slug: 'admissions/visit',
      title: 'Visiting Us',
      meta: 'Plan a visit to campus.',
      layout: [
        B('ubCaptionHero', {
          slides: [
            { image: await hero(11, 'campus'), heading: 'Top 10 places to see on campus', text: 'From historic reading rooms to high-tech research spaces, there’s something for everyone.' },
            { image: await hero(12, 'sky'), heading: 'Explore the region', text: 'Parks, museums, neighborhoods and food to discover.' },
          ],
        }),
        B('ubPageHeader', { heading: 'Visiting Us', lead: 'Start your journey here. Find directions and campus maps, figure out what to do, and get the information you need to plan your visit.' }),
        B('ubButtonRow', { buttons: [L('Plan a Campus Visit', '/admissions/visit'), L('Take a Virtual Tour', '/admissions/visit'), L('Interactive Campus Map', '/locations')] }),
        B('ubSectionBar', { heading: 'Planning Your Visit', style: 'plain' }),
        B('ubCardRow', {
          columns: '4',
          items: [
            { image: await square(7, 'campus'), title: 'Getting Around', text: 'Maps, parking and transportation', url: '/parking/permits/permit-types' },
            { image: await square(8, 'people'), title: 'Dining on Campus', text: 'Locations, food trucks and menus', url: '/campus-life/housing-dining' },
            { image: await square(9, 'sky'), title: 'The Region', text: 'Things to do and places to see', url: '/locations' },
            { image: await square(10, 'campus'), title: 'Accommodations', text: 'Explore stays around town', url: '/locations' },
          ],
        }),
        B('ubSectionBar', { heading: 'Directions to Campus', style: 'plain' }),
        B('ubTabs', {
          style: 'strip',
          items: [
            { label: 'To the City', image: await wide(11, 'sky'), body: rich([heading('By air, train or bus', 'h3'), paragraph([textNode(lorem)])]) },
            { label: 'To North Campus', image: await wide(12, 'campus'), body: paras(lorem) },
            { label: 'To South Campus', image: await wide(13, 'campus'), body: paras(lorem) },
          ],
        }),
        B('ubAccordion', {
          items: [
            { title: 'By Air', body: paras('The international airport is 15 minutes from North Campus. Taxis and ride shares are available at arrivals.') },
            { title: 'By Train', body: paras('Two stations serve the city; the downtown station connects to the campus shuttle.') },
            { title: 'By Bus', body: rich([paragraph([textNode('Regional routes stop at the student union. '), linkNode({ label: 'See schedules', url: '/parking/permits/permit-types' })])]) },
          ],
        }),
        B('ubFileList', { heading: 'Printable Maps (PDF)', files: [{ label: 'Regional map of our three campuses', url: '/locations', size: '352 KB' }, { label: 'North Campus parking and transportation', url: '/parking/permits/permit-types', size: '10.3 MB' }] }),
      ],
    },
  ]

  for (const p of list) {
    const data: any = { title: p.title, slug: p.slug, metaDescription: p.meta, breadcrumbs: p.crumbs || [], layout: p.layout }
    const found = await payload.find({ collection: 'ub-pages', where: { slug: { equals: p.slug } }, limit: 1, depth: 0 })
    if (found.docs[0]) await payload.update({ collection: 'ub-pages', id: found.docs[0].id, data, depth: 0 })
    else await payload.create({ collection: 'ub-pages', data, depth: 0 })
    log('  page', p.slug)
  }
}

/* ================================================================== globals */
async function globals() {
  const nav = [
    {
      label: 'About Us',
      url: '/about-usf',
      headline: 'A world-class university with worldwide impact',
      image: await square(11, 'campus'),
      intro: 'A flagship public research university and one of the most affordable, highly ranked universities in the country.',
      groups: [cols('Our University', [L('Quick Facts', '/about-usf'), L('Our Leadership', '/about-usf/leadership'), L('Mission and Vision', '/about-usf/mission-vision')]), cols('Where We Are', [L('Our Campuses', '/locations'), L('Visit Us', '/admissions/visit')])],
      more: [L('History', '/about-usf/history-traditions'), L('Accreditation', '/about-usf/accreditation')],
    },
    {
      label: 'Academics',
      url: '/academics',
      headline: 'Exceptional opportunities for extraordinary people (like you)',
      image: await square(12, 'lab'),
      intro: 'More choices. More challenges. More life-changing experiences — 400+ programs, renowned faculty and an environment that prepares you for anything.',
      groups: [cols('Choose Your Path', [L('Schools and Colleges', '/academics/colleges'), L('Degree Programs', '/academics/undergraduate-graduate-studies')]), cols('Real-World Experience', [L('Internships', '/campus-life/internships-student-employment'), L('Undergraduate Research', '/research-innovation/undergraduate-research')])],
      more: [L('Libraries', '/academics/libraries'), L('Class Schedule', '/academics/courses-calendar')],
    },
    {
      label: 'Research',
      url: '/research',
      headline: 'Join our community of tenacious problem solvers',
      image: await square(13, 'lab'),
      intro: 'Explore our culture of discovery and innovation.',
      groups: [cols('Who We Are', [L('Research and Innovation', '/research-innovation'), L('Impact of Our Research', '/research/impact')])],
      more: [],
    },
    {
      label: 'Campus Life',
      url: '/campus-life',
      headline: 'You belong here!',
      image: await square(14, 'people'),
      intro: 'Comfortable campus living, 500+ clubs, Division I athletics and a calendar full of events.',
      groups: [cols('Jump Right In', [L('Activities', '/campus-life/activities-programs'), L('Housing and Dining', '/campus-life/housing-dining'), L('Arts and Culture', '/campus-life/arts-culture')])],
      more: [L('Events Calendar', '/calendar')],
    },
    {
      label: 'Admissions',
      url: '/admissions',
      headline: 'Your journey begins here',
      image: await square(15, 'people'),
      intro: '',
      groups: [cols('Apply', [L('Undergraduate Admissions', '/admissions/freshmen'), L('Transfer', '/admissions/transfer'), L('International', '/admissions/international'), L('Graduate Admissions', '/admissions/graduate')]), cols('Get Ahead', [L('Visit Us', '/admissions/visit'), L('Financial Aid', '/financial-aid')])],
      more: [],
    },
  ]
  await payload.updateGlobal({
    slug: 'ub-header',
    data: {
      siteName: 'University Name',
      tagline: 'A Public Research University',
      nav,
      infoFor: { label: 'Info for', links: [L('Future Students', '/admissions'), L('Current Students', '/about-usf/students'), L('Faculty and Staff', '/about-usf/faculty-staff'), L('Alumni', '/about-usf/alumni'), L('Visitors', '/admissions/visit'), L('Community', '/about-usf/community')] },
      ctas: [L('Apply', '/admissions'), L('Give', '/about-usf/alumni')],
      search: { actionUrl: '/search', param: 'q' },
    } as any,
    depth: 0,
  })
  log('  global ub-header')
  await payload.updateGlobal({
    slug: 'ub-footer',
    data: {
      columns: [
        { groups: [{ heading: 'Schools and Colleges', url: '/academics/colleges', links: SCHOOLS.map((s) => L(s, '/academics/colleges')) }] },
        { groups: [{ heading: 'Find People and Departments', url: '', links: [L('Directory', '/about-usf/administrative-units'), L('A to Z Index', '/about-usf/about-this-site')] }, { heading: 'Join Our Team', url: '', links: [L('Careers', '/hr')] }, { heading: 'For Media', url: '/world', links: [] }] },
      ],
      social: {
        heading: 'Social Media',
        links: ['facebook', 'instagram', 'linkedin', 'tiktok', 'x', 'youtube'].map((network) => ({ network, url: `https://www.${network === 'x' ? 'x' : network}.com/` })),
      },
      map: { heading: 'Maps and Directions', image: await img('map', 900, 620, 'map', 0, 'Map of the region'), url: '/locations' },
      extra: { heading: 'Mobile App', links: [L('App Store', '/about-usf/about-this-site'), L('Google Play', '/about-usf/about-this-site')] },
      address: '123 University Avenue, City, ST 00000',
      phone: '555-010-2000',
      contact: L('Contact Us', '/about-usf'),
      copyright: 'University Name',
      legal: [L('Privacy', '/regulations-policies'), L('Accessibility', '/about-usf/about-this-site')],
    } as any,
    depth: 0,
  })
  log('  global ub-footer')
}

log('Seeding Template 3 (Buffalo-style)…')
await globals()
await pages()
log(`Done: ${mediaIds.size} placeholder images in ub-media. Switch Site Settings → Site template to "Template 3" to view.`)
process.exit(0)
