/**
 * Template 3 (ub) home page, laid out section by section like https://www.buffalo.edu/ with
 * University of Delhi content and DU photographs:
 *   hero slider → "We have your programme" intro → 3 story cards → research line → events →
 *   Faces & Voices → stats band → closing photo band (the footer comes from the ub-footer global).
 * Idempotent (upserts the `home` page in ub-pages). Usage: npm run seed:ub-home
 */
process.env.PAYLOAD_PUSH = 'false'
import { getPayload } from 'payload'
import { makeUbMedia } from './ub-du-media'

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
const photo = makeUbMedia(payload)
const L = (label: string, url: string, newTab = false) => ({ label, url, newTab })
const day = (d: number, m: number) => new Date(Date.UTC(2026, m - 1, d, 12)).toISOString()

const layout: any[] = [
  // 1. full-screen hero slider
  {
    blockType: 'ubHeroSlider',
    height: 'full',
    srTitle: 'University of Delhi',
    slides: [
      { image: await photo('hero-3.webp', 'Students on the University of Delhi campus'), heading: 'Creative solutions to the nation’s most pressing challenges', link: L('Research at DU', '/research-profile') },
      { image: await photo('hero-1.webp', 'The illuminated Viceregal Lodge at the University of Delhi'), heading: 'A hundred years of learning and leadership', link: L('About DU', '/about-du') },
      { image: await photo('hero-2.webp', 'Students studying in a University of Delhi library'), heading: 'Your place at Delhi begins here', link: L('Admissions', '/admissions') },
      { image: await photo('hero-4.webp', 'The University of Delhi campus'), heading: 'An Institution of Eminence, accredited NAAC A++', link: L('NAAC', '/about-du/du-naac') },
      { image: await photo('hero-5.webp', 'The University of Delhi campus'), heading: 'Ninety colleges. One university.', link: L('Find a college', '/academics/colleges') },
    ],
  },
  // 2. "We have your major" → highlighted prompts + text + two buttons
  {
    blockType: 'ubIntro',
    heading: 'We have your programme',
    prompts: [{ text: 'Economics?' }, { text: 'Hindi literature?' }, { text: 'Botany?' }, { text: 'Computer science?' }],
    text: 'Whatever your passion, you’ll find your path at India’s premier public university. Delhi is home to 500+ ACADEMIC PROGRAMMES across 16 faculties and more than 90 colleges. And we’re always creating more.',
    emphasis: '500+ ACADEMIC PROGRAMMES',
    buttons: [
      { ...L('Explore programmes', '/courses-syllabi'), style: 'blue' },
      { ...L('Browse colleges and faculties', '/academics/colleges'), style: 'blue' },
    ],
  },
  // 3. three story cards (photo + blue headline panel) + the research line under them
  {
    blockType: 'ubNewsCards',
    source: 'manual',
    items: [
      { image: await photo('act-recent-2.webp', 'Cyber Satarkta awareness programme'), title: 'Cyber Satarkta: students lead a campus-wide digital safety drive', url: '/news' },
      { image: await photo('spot-2.webp', 'NCC cadets on parade at the University of Delhi'), title: 'Straight from the parade ground: NCC cadets bring home honours', url: '/news' },
      { image: await photo('mosaic-3.webp', 'The DU Centenary Run'), title: 'Thousands run together to celebrate the University’s centenary', url: '/events' },
    ],
    more: L('See how our research improves lives', '/research-profile'),
  },
  // 4. events: framed featured event + date list
  {
    blockType: 'ubEvents',
    featureFirst: true,
    more: L('See more events', '/events'),
    items: [
      { title: 'Centenary Lecture: Knowledge, Nation and the University', url: '/events', date: day(30, 11), time: '3:30 PM – 6:30 PM', place: 'Conference Centre, North Campus' },
      { title: 'Antardhvani: the annual cultural festival', url: '/events', date: day(30, 11), time: '7:30 PM', place: 'Sports Complex, North Campus' },
      { title: 'International Conference on Sustainable Cities', url: '/events', date: day(1, 12), time: '9:30 AM – 5:00 PM', place: 'Delhi School of Economics' },
      { title: 'Inter-college debate finals', url: '/events', date: day(4, 12), time: '2:00 PM', place: 'Faculty of Arts' },
    ],
  },
  // 5. Faces & Voices
  {
    blockType: 'ubQuotes',
    heading: 'Faces & Voices',
    items: [
      { image: await photo('pride-1.webp', 'A University of Delhi student'), quote: 'At DU, everything is hands on. By the time I graduated I had run a society, published research and organised a festival.', name: 'Ananya', role: 'BA ’19' },
      { image: await photo('aud-2.webp', 'University of Delhi students'), quote: 'My college gave me a home in a new city, and the University gave me a stage.', name: 'Rohan', role: 'BCom ’21' },
      { image: await photo('aud-6.webp', 'University of Delhi alumni'), quote: 'The library, the lectures and the debates on the lawns are where I learned how to think.', name: 'Meera', role: 'MA ’15' },
      { image: await photo('service-2.webp', 'A University of Delhi student'), quote: 'Research at Delhi starts early. I worked in a lab from my second year.', name: 'Kabir', role: 'BSc ’22' },
      { image: await photo('pride-2.webp', 'A University of Delhi student'), quote: 'The friends I made in college are still the people I call first.', name: 'Sana', role: 'BA ’18' },
    ],
  },
  // 6. stats band (blue network pattern)
  {
    blockType: 'ubStats',
    bg: 'net',
    items: [
      { prefix: 'Top', value: '15', label: 'universities in India (NIRF)' },
      { value: '1922', label: 'founded: a century of learning' },
      { value: 'A++', label: 'NAAC accreditation' },
      { value: '90', suffix: '+', label: 'colleges across Delhi' },
      { value: '16', label: 'faculties' },
    ],
    cta: L('Learn more about DU', '/about-du'),
  },
  // 7. closing photo band with three buttons
  {
    blockType: 'ubCtaBand',
    heading: 'Come see what it means to be a DUite',
    image: await photo('mosaic-1.webp', 'Aerial view of the University of Delhi campus'),
    buttons: [
      { ...L('Plan your visit', '/contact'), style: 'blue' },
      { ...L('Contact us', '/contact'), style: 'blue' },
      { ...L('Apply now', 'https://admission.uod.ac.in/', true), style: 'blue' },
    ],
  },
]

const data = { title: 'Home', slug: 'home', metaDescription: 'University of Delhi: admissions, academics, research, colleges and campus life.', layout } as any
const found = await payload.find({ collection: 'ub-pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })
if (found.docs[0]) await payload.update({ collection: 'ub-pages', id: found.docs[0].id as any, data })
else await payload.create({ collection: 'ub-pages', data })

// Template 3's own logo for the header flag (white DU emblem)
const logo = await photo('delhi_university_header_logo_white_transparent.png', 'University of Delhi')
if (logo) await payload.updateGlobal({ slug: 'ub-header', data: { logo } as any, depth: 0 })

console.log('ub-pages home seeded (buffalo.edu layout, DU content).')
process.exit(0)
