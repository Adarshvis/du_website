/**
 * Template 5 (du) full site search: searches CMS pages (via searchPages), Template 5 Notices
 * (`du-notices`, falling back to legacy `news` / `events` when empty), and DU's static directories
 * (programmes, syllabi, colleges, departments, centres, faculties).
 *
 * Honours `scope === 'courses'` ("Programmes" filter) by restricting results to programmes,
 * syllabi, and academic directories/pages.
 */
import { cache } from 'react'
import { getSafePayload, searchPages } from './payload'
import { categoryLabel, NOTICE_CATEGORIES } from './du-notices'
import { matchesSearch } from './du-match'
import type { DuSearchHit } from '@/components/du/DuBuiltIn'
import PROGRAMMES from '@/data/du/programmes.json'
import COLLEGES from '@/data/du/colleges.json'
import DEPARTMENTS from '@/data/du/departments.json'
import CENTRES from '@/data/du/centres.json'
import FACULTIES from '@/data/du/faculties.json'
import SYLLABI from '@/data/du/syllabi.json'

const matchesQuery = (haystack: string, rawQuery: string) => Boolean(rawQuery.trim()) && matchesSearch(haystack, rawQuery)

const fmtNoticeDate = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
}

function searchProgrammes(q: string, limit = 40): DuSearchHit[] {
  const entries = (PROGRAMMES as { entries: any[] }).entries || []
  const hits: DuSearchHit[] = []
  for (const e of entries) {
    const hay = `${e.name || ''} ${e.subject || ''} ${e.deg || ''} ${e.level || ''} ${e.faculty || ''} ${e.route || ''}`
    if (!matchesQuery(hay, q)) continue
    hits.push({
      title: e.name,
      url: `/programmes/${e.id}`,
      meta: [e.level, e.route, e.duration].filter(Boolean).join(' · '),
      summary: e.faculty ? `Faculty of ${e.faculty}` : undefined,
    })
    if (hits.length >= limit) break
  }
  return hits
}

const SYL_ROUTE: Record<string, string> = {
  'NEP: UGCF 2022': '/nep-ugcf-2022-syllabi',
  'NEP: PGCF 2024': '/nep-pgcf-2024-syllabi',
  'Revised 2019-20': '/revised-syllabi-2019-2020',
  'Revised CBCS': '/revised-cbcs-syllabi',
  'Under-Graduate': '/academics/undergraduate-graduate-studies',
  'Post-Graduate': '/post-graduate',
  'Ph.D.': '/ph.d',
  'M.Phil.': '/m.phil',
  'Other Courses': '/other-courses',
}

function searchSyllabi(q: string, limit = 30): DuSearchHit[] {
  const docs = (SYLLABI as { docs: any[][] }).docs || []
  const hits: DuSearchHit[] = []
  for (const row of docs) {
    const [title, level, faculty, subject, , category, date, url] = row
    const hay = `${title || ''} ${subject || ''} ${level || ''} ${faculty || ''} ${category || ''}`
    if (!matchesQuery(hay, q)) continue
    const baseRoute = SYL_ROUTE[level] || '/courses-syllabi'
    hits.push({
      title: String(title || subject || 'Syllabus'),
      url: url || `${baseRoute}?q=${encodeURIComponent(String(subject || title || q))}`,
      meta: [level, subject, category].filter(Boolean).join(' · '),
      summary: [faculty ? `Faculty of ${faculty}` : '', date || ''].filter(Boolean).join(' · ') || undefined,
    })
    if (hits.length >= limit) break
  }
  return hits
}

function searchDirectories(q: string, limit = 40): DuSearchHit[] {
  const hits: DuSearchHit[] = []
  const colleges = (COLLEGES as { colleges: any[] }).colleges || []
  for (const c of colleges) {
    const name = String(c[1] || '')
    const progs = Array.isArray(c[8]) ? c[8].map((p: any) => p[0]).join(' ') : ''
    if (!matchesQuery(`${name} ${progs}`, q)) continue
    hits.push({
      title: name,
      url: `/academics/colleges?q=${encodeURIComponent(name)}`,
      meta: 'College',
      summary: Array.isArray(c[8]) && c[8].length ? `${c[8].length} UG programmes` : undefined,
    })
    if (hits.length >= limit) return hits
  }

  const depts = (DEPARTMENTS as { departments: any[] }).departments || []
  for (const d of depts) {
    const name = String(d[1] || '')
    const fac = String(d[2] || '')
    const page = String(d[6] || '')
    const progs = Array.isArray(d[7]) ? d[7].map((p: any) => p[3] || p[0]).join(' ') : ''
    if (!matchesQuery(`${name} ${fac} ${progs}`, q)) continue
    hits.push({
      title: `Department of ${name}`,
      url: page || `/departments?q=${encodeURIComponent(name)}`,
      meta: fac ? `Department · Faculty of ${fac}` : 'Department',
      summary: Array.isArray(d[7]) && d[7].length ? `${d[7].length} PG / Ph.D. programmes` : undefined,
    })
    if (hits.length >= limit) return hits
  }

  const centres = (CENTRES as { centres: any[] }).centres || []
  for (const c of centres) {
    const progs = Array.isArray(c.programmes) ? c.programmes.map((p: any) => p[3] || p[0]).join(' ') : ''
    if (!matchesQuery(`${c.name || ''} ${progs}`, q)) continue
    hits.push({
      title: c.name,
      url: c.page || `/centersinstitutes?q=${encodeURIComponent(c.name)}`,
      meta: 'Centre / Institute',
    })
    if (hits.length >= limit) return hits
  }

  const faculties = (FACULTIES as { faculties: any[] }).faculties || []
  for (const f of faculties) {
    if (!matchesQuery(f.name || '', q)) continue
    hits.push({
      title: f.name,
      url: `/faculties#${f.id}`,
      meta: 'Faculty',
    })
    if (hits.length >= limit) return hits
  }

  return hits
}

export type DuSearchResult = {
  programmes: DuSearchHit[]
  directories: DuSearchHit[]
  syllabi: DuSearchHit[]
  pages: DuSearchHit[]
  news: DuSearchHit[]
  events: DuSearchHit[]
}

const ACADEMIC_PAGE_RE = /programmes|syllabi|ugcf|pgcf|cbcs|colleges|departments|faculties|centersinstitutes|undergraduate|post-graduate|ph\.d|m\.phil|admission|study-at-du|calendar/i

export const duSearch = cache(async (rawQ: string, scope?: string): Promise<DuSearchResult> => {
  const q = rawQ.trim()
  const empty: DuSearchResult = { programmes: [], directories: [], syllabi: [], pages: [], news: [], events: [] }
  if (!q) return empty

  const coursesOnly = scope === 'courses'
  const programmes = searchProgrammes(q)
  const syllabi = searchSyllabi(q)
  const directories = coursesOnly ? [] : searchDirectories(q)

  const payload = await getSafePayload()
  if (!payload) {
    return { ...empty, programmes, directories, syllabi }
  }

  try {
    const [rawPages, noticeCount] = await Promise.all([
      searchPages(q, 'du'),
      coursesOnly ? Promise.resolve({ totalDocs: 0 }) : payload.count({ collection: 'du-notices', where: { _status: { equals: 'published' } } }).catch(() => ({ totalDocs: 0 })),
    ])

    const pages: DuSearchHit[] = rawPages
      .filter((p: any) => !coursesOnly || ACADEMIC_PAGE_RE.test(`${p.slug || ''} ${p.title || ''}`))
      .map((p: any) => ({
        title: p.title || p.slug,
        url: p.slug === 'home' ? '/' : `/${p.slug}`,
        summary: p.metaDescription || undefined,
      }))

    if (!coursesOnly) {
      const builtIn: Array<DuSearchHit & { searchText: string }> = [
        {
          title: 'Website Credits',
          url: '/website-credits',
          summary: 'Managed by DUCC, Powered by Samarth, Designed & Developed by Design Team (SamarthX eGov).',
          searchText:
            'Website Credits DUCC Delhi University Computer Centre Samarth SamarthX eGov Design Team Jagdish Kumar Utkarsh Bajpai IIC University of Delhi',
        },
      ]
      for (const b of builtIn) {
        if (matchesSearch(b.searchText, q) && !pages.some((p) => p.url === b.url)) {
          pages.push({ title: b.title, url: b.url, summary: b.summary })
        }
      }
    }

    let news: DuSearchHit[] = []
    let events: DuSearchHit[] = []

    if (!coursesOnly) {
      if (noticeCount.totalDocs > 0) {
        const matchedCats = NOTICE_CATEGORIES.filter((c) => matchesQuery(`${c.label} ${c.value}`, q)).map((c) => c.value)
        const noticeOr: any[] = [{ title: { like: q } }]
        if (matchedCats.length) noticeOr.push({ category: { in: matchedCats } })
        const res = await payload
          .find({
            collection: 'du-notices',
            where: { and: [{ _status: { equals: 'published' } }, { or: noticeOr }] },
            sort: '-postedOn',
            limit: 80,
            depth: 1,
          })
          .catch(() => ({ docs: [] as any[] }))
        for (const d of res.docs as any[]) {
          const fileUrl = d?.file && typeof d.file === 'object' ? String(d.file.url || '') : ''
          const url = String(d?.url || '').trim() || fileUrl || (d.category === 'events' ? '/events' : '/news')
          const hit: DuSearchHit = {
            title: String(d.title || ''),
            url,
            meta: [categoryLabel(d.category) || 'Notice', fmtNoticeDate(d.postedOn)].filter(Boolean).join(' · '),
          }
          if (d.category === 'events') events.push(hit)
          else news.push(hit)
        }
      } else {
        const [newsRes, eventsRes] = await Promise.all([
          payload.find({
            collection: 'news',
            where: { and: [{ status: { equals: 'published' } }, { or: [{ title: { like: q } }, { excerpt: { like: q } }, { category: { like: q } }] }] },
            sort: '-publishedAt',
            limit: 60,
            depth: 0,
          }),
          payload.find({
            collection: 'events',
            where: { or: [{ title: { like: q } }, { description: { like: q } }, { location: { like: q } }] },
            sort: 'startDate',
            limit: 60,
            depth: 0,
          }),
        ])
        news = newsRes.docs.map((n: any) => ({
          title: n.title,
          url: n.externalUrl || `/news/${n.slug}`,
          meta: n.category || 'News',
          summary: n.excerpt || undefined,
        }))
        events = eventsRes.docs.map((ev: any) => ({
          title: ev.title,
          url: ev.externalUrl || `/events/${ev.slug}`,
          meta: ev.location || 'Event',
          summary: ev.description || undefined,
        }))
      }
    }

    return { programmes, directories, syllabi, pages, news, events }
  } catch {
    return { ...empty, programmes, directories, syllabi }
  }
})
