// Points DU's Courses & Syllabi links (header menu, mobile menu, quick links) at the mock-up's single syllabi page,
// opened on the matching tab. Labels stay exactly as on du.ac.in; only the href changes.
const DU = 'https://www.du.ac.in/index.php?page='
export const SYLLABI_TABS = {
  'nep-ugcf-2022-syllabi': 'NEP: UGCF 2022',
  'nep-pgcf-2024-syllabi': 'NEP: PGCF 2024',
  'revised-syllabi-2019-2020': 'Revised 2019-20',
  'revised-cbcs-syllabi': 'Revised CBCS',
  'under-graduate': 'Under-Graduate',
  'post-graduate': 'Post-Graduate',
  'ph.d.': 'Ph.D.',
  'm.phil.': 'M.Phil.',
  'other-courses': 'Other Courses',
}
export function localSyllabi(html) {
  let out = html
  for (const [page, tab] of Object.entries(SYLLABI_TABS)) out = out.split(`href="${DU}${page}"`).join(`href="syllabi.html?lv=${encodeURIComponent(tab)}"`)
  out = out.split(`href="${DU}syllabi"`).join('href="syllabi.html?sort=new"') // DU's parent page = all tabs
  // "Programmes" goes first in the Courses & Syllabi menu (desktop + mobile); DU's own 9 items follow unchanged
  const first = '<ul><li><a href="syllabi.html?lv=NEP%3A%20UGCF%202022">'
  const prog = '<ul><li style="border-bottom:1px solid #e6deee;margin-bottom:.3rem;padding-bottom:.3rem"><a href="programmes.html">Programmes</a></li><li><a href="syllabi.html?lv=NEP%3A%20UGCF%202022">'
  if (!out.includes('href="programmes.html">Programmes</a></li><li><a href="syllabi.html?lv=')) out = out.split(first).join(prog)
  return out
}
