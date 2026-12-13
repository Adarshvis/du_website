/**
 * proto-ox chrome defaults (components/shared/header.html + footer.html), used only while the
 * ox-header / ox-footer globals are still unconfigured so the site never looks broken.
 * Shapes match the globals exactly (src/globals/OxHeader.ts / OxFooter.ts).
 */
const l = (label: string, url: string) => ({ label, url })

export const DEFAULT_UTILITY = [l('Admissions', '/courses'), l('News', '/news'), l('Research', '/research')]

export const DEFAULT_QUICK = [l('Undergraduate courses', '/courses'), l('Graduate courses', '/courses')]

export const DEFAULT_MENU = [
  {
    label: 'Study',
    url: '/courses',
    subItems: [
      {
        ...l('Undergraduate study', '/courses'),
        sublinks: [
          l('Course finder', '/courses'),
          l('How to apply', '/courses/course'),
          l('Colleges and halls', '/content-page'),
          l('Student life', '/content-page'),
          l('Access and outreach', '/content-page'),
        ],
      },
      { ...l('Graduate study', '/courses'), sublinks: [] },
      { ...l('Short and online courses', '/courses'), sublinks: [] },
      { ...l('Fees and funding', '/content-page'), sublinks: [] },
      { ...l('Open days and visits', '/events'), sublinks: [] },
      { ...l('International applicants', '/content-page'), sublinks: [] },
    ],
  },
  {
    label: 'Research',
    url: '/research',
    subItems: [
      l('Research themes', '/research'),
      l('Divisions and departments', '/department'),
      l('Find an expert', '/people/profile'),
      l('Working with industry', '/content-page'),
      l('Public engagement', '/content-page'),
    ],
  },
  {
    label: 'News and events',
    url: '/news',
    subItems: [l('Latest news', '/news'), l('Expert comment', '/news/article'), l('Events', '/events'), l('Image gallery', '/gallery'), l('Media contacts', '/contact')],
  },
  {
    label: 'About the University',
    url: '/about',
    subItems: [
      l('History', '/content-page'),
      l('Facts and figures', '/content-page'),
      l('Governance', '/content-page'),
      l('A–Z of the University', '/a-z'),
      l('Visit and contact us', '/contact'),
    ],
  },
  {
    label: 'Current students',
    url: '/content-page',
    subItems: [l('Term dates', '/content-page'), l('Wellbeing and support', '/content-page'), l('Exams and assessment', '/content-page'), l('Careers service', '/content-page')],
  },
  {
    label: 'Staff',
    url: '/staff',
    subItems: [l('Staff intranet', '/staff'), l('IT services', '/staff'), l('Emergency contacts', '/staff'), l('Working here', '/careers')],
  },
  { label: 'Jobs and careers', url: '/careers', subItems: [] },
]

export const DEFAULT_PROMO = {
  enabled: true,
  heading: 'Campaign headline',
  text: "Together we can turn today's biggest questions into tomorrow's breakthroughs. Lorem ipsum dolor sit amet.",
  linkLabel: 'Explore the campaign',
  linkUrl: '/content-page',
}

export const DEFAULT_FOOTER_COLUMNS = [
  {
    heading: 'Information about',
    links: [
      l('The University', '/about'),
      l('Strategic plan', '/content-page'),
      l('Our research', '/research'),
      l('Fees and funding', '/content-page'),
      l('Libraries', '/content-page'),
      l('Museums and collections', '/gallery'),
      l('Open days', '/events'),
      l('Glossary and A–Z', '/a-z'),
      l('Equality policy', '/content-page'),
      l('Freedom of speech statement', '/content-page'),
      l('Data protection', '/content-page'),
    ],
  },
  {
    heading: 'Information for',
    links: [
      l('Prospective undergraduates', '/courses'),
      l('Prospective graduate students', '/courses'),
      l('Short course learners', '/courses'),
      l('Current students', '/content-page'),
      l('Current staff', '/staff'),
      l('Visitors', '/contact'),
      l('Media', '/news'),
      l('Alumni', '/content-page'),
      l('Teachers', '/content-page'),
      l('Business and partners', '/department'),
    ],
  },
  {
    heading: 'Quick links',
    links: [
      l('Any questions?', '/contact'),
      l('Support & Helpdesk', '/support'),
      l('Support FAQ', '/support/faq'),
      l('Jobs and vacancies', '/careers'),
      l('Term dates', '/content-page'),
      l('Map', '/contact'),
      l('Access guide', '/content-page'),
      l('Staff email', '/content-page'),
      l('Giving', '/content-page'),
      l('Contact us', '/contact'),
      l('Legal', '/content-page'),
      l('Privacy policy', '/content-page'),
      l('Accessibility statement', '/content-page'),
    ],
  },
]

export const DEFAULT_SOCIAL = [
  { platform: 'youtube', label: 'YouTube', url: '#' },
  { platform: 'x', label: 'X', url: '#' },
  { platform: 'facebook', label: 'Facebook', url: '#' },
  { platform: 'tiktok', label: 'TikTok', url: '#' },
  { platform: 'linkedin', label: 'LinkedIn', url: '#' },
  { platform: 'instagram', label: 'Instagram', url: '#' },
  { platform: 'podcast', label: 'Podcasts', url: '#' },
  { platform: 'rss', label: 'RSS news feed', url: '#' },
]

export const DEFAULT_LEGAL: { label: string; url: string }[] = []
