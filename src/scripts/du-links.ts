/**
 * Shared link normalizer for Template 5 (du) seed scripts.
 *
 * Keeps external DU portals (admission.uod.ac.in, glimpses.du.ac.in, centenary.du.ac.in,
 * fsr.du.ac.in, alumni.du.ac.in, ioe.du.ac.in, rajbhasha.du.ac.in, hindi.du.ac.in, college sites,
 * social URLs, PDFs) as external URLs, while mapping internal www.du.ac.in?page=… links to
 * local CMS routes under /<slug> seeded by src/scripts/seed-du-pages.ts.
 */
const PAGE_MAP: Record<string, string> = {
  'about-du': '/about-du',
  'about-du-2': '/about-du',
  'vision-and-mission': '/about-du/mission-vision',
  'vcs-messages-videos': '/about-du/vc-message',
  'du-naac': '/about-du/du-naac',
  'du-nirf': '/du-nirf',
  'du-ranking': '/du-ranking',
  'du-e-journals-2': '/du-e-journals',
  syllabi: '/courses-syllabi',
  'nep-ugcf-2022-syllabi': '/nep-ugcf-2022-syllabi',
  'nep-pgcf-2024-syllabi': '/nep-pgcf-2024-syllabi',
  'academic-bank-of-credits-abc': '/academic-bank-of-credits-abc',
  'colleges-2': '/academics/colleges',
  'colleges-at-du': '/academics/colleges',
  'departments-2': '/departments',
  faculties: '/faculties',
  'academic-calendar': '/calendar',
  'du-calendar': '/calendar',
  'under-graduate': '/academics/undergraduate-graduate-studies',
  'post-graduate': '/post-graduate',
  administration: '/administration',
  committees: '/committees',
  'research-profile': '/research-profile',
  'major-areas-of-research': '/major-areas-of-research',
  'research-opportunities': '/research-opportunities',
  'work-with-du': '/careers',
  'central-placement': '/central-placement',
  news: '/news',
  events: '/events',
  'notice-board-view-all': '/news',
  'privacy-policy': '/privacy-policies',
  disclaimer: '/disclaimer',
  'site-map': '/a-z',
  'study-at-du': '/study-at-du',
  'examination-results': '/examination-results',
  'computer-centre': '/computer-centre',
  ducc: '/ducc',
  'students-grievance-redressal': '/students-grievance-redressal',
  'student-grievance-redressal': '/students-grievance-redressal',
}

export function duHref(raw?: string | null): string {
  const s = (raw || '').trim()
  if (!s || s === '#') return '#'
  if (s.startsWith('/')) return s
  if (/^https?:\/\/(?:www\.)?du\.ac\.in\/#?$/i.test(s)) return '/'
  if (/^https?:\/\/(?:www\.)?du\.ac\.in\/index\.php\/?$/i.test(s)) return '/'
  if (/^https?:\/\/(?:www\.)?du\.ac\.in\/www\.ipcollege\.ac\.in\/?$/i.test(s)) return 'https://ipcollege.ac.in/'

  // PDFs and uploaded files remain direct download URLs
  if (/\.pdf(?:[?#]|$)/i.test(s) || /^https?:\/\/(?:www\.)?du\.ac\.in\/(?:du\/)?uploads\//i.test(s)) {
    return s
  }

  // Legacy CMS news articles -> local news listing (shared news collection holds announcements)
  if (/^https?:\/\/(?:www\.)?du\.ac\.in\/index\.php\?[^#]*mact=News/i.test(s)) {
    return '/news'
  }

  // Legacy ?page=... URLs -> local clean CMS routes
  const m = s.match(/^https?:\/\/(?:www\.)?du\.ac\.in\/index\.php\?[^#]*\bpage=([^&#]*)/i)
  if (m) {
    const rawPage = decodeURIComponent(m[1] || '').trim().toLowerCase()
    if (!rawPage) return '/student-activities'
    if (PAGE_MAP[rawPage]) return PAGE_MAP[rawPage]
    const clean = rawPage.replace(/\.+$/, '').replace(/[^a-z0-9./_-]+/g, '-')
    return `/${clean || 'about-du'}`
  }

  return s
}

/** Convert an array of { label, href } links using duHref. */
export const mapLinks = (links: { label?: string; href?: string }[]) =>
  links
    .filter((l) => l.label && l.label.trim())
    .map((l) => ({ label: l.label!.trim(), url: duHref(l.href), newTab: false }))
