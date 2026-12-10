/**
 * Site Map (GIGW): every page reachable from the header menus, the directory pages and the footer, built
 * from the live du-header / du-footer data so it never falls out of date. The page route fetches the two
 * globals and passes them in (block.menus), so this file never imports the Payload client.
 * DuSitemapView (client) adds a filter box. Styles: `.sm*` in /du-assets/css/du.css.
 */
import React from 'react'
import { DuSitemapView, type SmSection } from './DuSitemapView'

type L = { label?: string; url?: string }
const clean = (l: any): L | null => (l && typeof l.label === 'string' && l.label.trim() && typeof l.url === 'string' && l.url.trim() ? { label: l.label.trim(), url: l.url.trim() } : null)
const uniq = (links: (L | null)[], seen: Set<string>) => links.filter((l): l is L => !!l && !seen.has(l.url!) && (seen.add(l.url!), true))

// Directory pages built from DU's own data (src/data/du); always listed, whatever the menus say
const DIRECTORIES: L[] = [
  { label: 'Programmes', url: '/programmes' },
  { label: 'Colleges', url: '/academics/colleges' },
  { label: 'Departments', url: '/departments' },
  { label: 'Centres & Institutes', url: '/centersinstitutes' },
  { label: 'Faculties', url: '/faculties' },
  { label: 'NEP: UGCF 2022 Syllabi', url: '/nep-ugcf-2022-syllabi' },
  { label: 'NEP: PGCF 2024 Syllabi', url: '/nep-pgcf-2024-syllabi' },
]

export function DuSitemapBlock({ block }: { block: any; uid: string }) {
  const header: any = block?.menus?.header
  const footer: any = block?.menus?.footer
  const seen = new Set<string>(['/'])
  const sections: SmSection[] = []

  sections.push({ title: 'Find your way', groups: [{ heading: '', links: uniq(DIRECTORIES, seen) }] })

  for (const item of header?.nav || []) {
    if (!item?.label || item.url) continue // "Home" and other direct links have no sub-pages
    const groups = (item.groups || []).map((g: any) => ({ heading: (g.heading || '').trim(), links: uniq((g.links || []).map(clean), seen) }))
    if (item.mega?.enabled) {
      const box = item.mega.box
      if (box?.links?.length) groups.push({ heading: (box.heading || '').trim(), links: uniq(box.links.map(clean), seen) })
      if (item.mega.also?.length) groups.push({ heading: 'Also', links: uniq(item.mega.also.map(clean), seen) })
    }
    const kept = groups.filter((g: any) => g.links.length)
    if (kept.length) sections.push({ title: item.label, groups: kept })
  }

  // "Important Links" directory panel (Colleges / Departments panels are covered by their directory pages)
  for (const d of header?.directories || []) {
    if (!/important/i.test(d?.buttonLabel || '')) continue
    const groups = (d.groups || []).map((g: any) => ({ heading: (g.heading || '').trim(), links: uniq((g.links || []).map(clean), seen) })).filter((g: any) => g.links.length)
    if (groups.length) sections.push({ title: d.buttonLabel, groups })
  }

  const fgroups = (footer?.columns || []).map((c: any) => ({ heading: (c.heading || '').trim(), links: uniq((c.links || []).map(clean), seen) })).filter((g: any) => g.links.length)
  if (fgroups.length) sections.push({ title: 'Policies, help & contact', groups: fgroups })

  return <DuSitemapView title={block?.title || 'Site Map'} sections={sections} />
}
