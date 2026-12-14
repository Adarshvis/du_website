'use client'
/**
 * Jobs & Opportunities explorer (/careers): styled 1:1 with DuSyllabi (`.st*` in /du-assets/css/du.css).
 * Shows R&P recruitments, Result Notifications, Departmental, College, Adhoc & Archived notices
 * inside a unified hero with underline category tabs, pill search, left sidebar facets, and ruled table.
 */
import React, { useEffect, useMemo, useState } from 'react'
import CAREERS from '@/data/du/careers.json'
import { handleDirectorySearchSubmit } from '@/lib/du-match'

type LinkItem = { label: string; url: string }
type AdvRow = {
  title: string
  published?: string
  lastDate?: string
  detailsText?: string
  detailsLinks?: LinkItem[]
  statusText?: string
  statusLinks?: LinkItem[]
  resultText?: string
  resultLinks?: LinkItem[]
}
type NoticeEntry = {
  title: string
  date?: string
  url?: string
  links?: LinkItem[]
  sub?: NoticeEntry[]
}
type ArchivePayload = {
  departments: NoticeEntry[]
  colleges: NoticeEntry[]
  adhocNotices: NoticeEntry[]
  adhocPanels: NoticeEntry[]
  upto2021: NoticeEntry[]
}

const PRIMARY = CAREERS as {
  resultNotifications: NoticeEntry[]
  currentAdvertisements: AdvRow[]
  archivedAdvertisements: AdvRow[]
  specialNotices: NoticeEntry[]
  counts: {
    departments: number
    colleges: number
    adhocNotices: number
    adhocPanels: number
    upto2021: number
  }
}

type Cat =
  | 'R&P'
  | 'Results'
  | 'Departments'
  | 'Colleges'
  | 'Adhoc Notices'
  | 'Adhoc Panels'
  | 'Archive'

const CATS: Cat[] = [
  'R&P',
  'Results',
  'Departments',
  'Colleges',
  'Adhoc Notices',
  'Adhoc Panels',
  'Archive',
]

type JobDoc = {
  id: string
  t: string
  cat: Cat
  unit: string
  status: string
  year: string
  date: string
  url: string
  badge?: 'open' | 'result'
  extras: { label: string; url: string; kind?: string }[]
}

const PAGE = 30
const MON: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
}
const MON_LBL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const norm = (s: string) => s.toLowerCase().replace(/[.]/g, '')

function toIso(raw?: string, url?: string, title?: string): string {
  const s = (raw || '').trim()
  // "02.12.2026"
  let m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s)
  if (m) return `${m[3]}-${m[2]}-${m[1]}`
  // "Dec 4, 2026"
  m = /^([A-Za-z]{3})\s+(\d{1,2}),\s+(\d{4})$/.exec(s)
  if (m && MON[m[1].toLowerCase()]) return `${m[3]}-${MON[m[1].toLowerCase()]}-${m[2].padStart(2, '0')}`
  // DDMMYYYY in URL filename e.g. /16102026-Result...
  m = /\/(\d{2})(\d{2})(20\d{2})[_-]/.exec(url || '')
  if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return `${m[3]}-${m[2]}-${m[1]}`
  // dt. DD.MM.YYYY in title
  m = /(?:dt\.?|dated)\s*(\d{2})\.(\d{2})\.(\d{4})/i.exec(title || '')
  if (m) return `${m[3]}-${m[2]}-${m[1]}`
  return ''
}

function fmtDate(iso: string): string {
  if (!iso || iso.length < 10) return '—'
  const mi = Number(iso.slice(5, 7)) - 1
  if (mi < 0 || mi > 11) return '—'
  return `${MON_LBL[mi]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`
}

function extractAdvtNo(title: string): string {
  const m = /\b(?:Advt\.?\s*No\.?|Advertisement\s*No\.?)\s*([A-Za-z0-9./&-]+(?:\/\d{4})?)/i.exec(title)
  return m ? m[1] : ''
}

function extractUnit(title: string, fallback = ''): string {
  const adv = extractAdvtNo(title)
  if (adv && /R&P|Estab/i.test(adv)) return adv
  const parts = title.split(/\s+-\s+|\s+:-\s+/)
  if (parts.length > 1) {
    const tail = parts[parts.length - 1]
      .replace(/\s*\(Last date.*$/i, '')
      .replace(/\s*\(Extension.*$/i, '')
      .trim()
    if (tail && tail.length <= 58 && !/^advt/i.test(tail)) return tail
  }
  const m = /\b((?:Department|Faculty|Centre|School|Institute)\s+(?:of|for)\s+[A-Za-z &,'()-]{3,42})/i.exec(title)
  if (m) return m[1].replace(/[.,;:\s]+$/, '')
  return fallback || adv || 'University of Delhi'
}

function buildPrimaryDocs(): JobDoc[] {
  const out: JobDoc[] = []
  let idx = 0

  for (const r of PRIMARY.resultNotifications) {
    const iso = toIso('', r.url || r.sub?.[0]?.url, r.title)
    const extras = (r.sub || [])
      .filter((s) => s.url)
      .map((s) => ({ label: s.title, url: s.url!, kind: 'Result PDF' }))
    out.push({
      id: `res-${idx++}`,
      t: r.title,
      cat: 'Results',
      unit: extractUnit(r.title, 'Recruitment Cell'),
      status: 'Result declared',
      year: iso ? iso.slice(0, 4) : '2026',
      date: iso || '2026-10-16',
      url: r.url || extras[0]?.url || '',
      badge: 'result',
      extras: r.url ? extras : extras.slice(1),
    })
  }

  for (const r of [...PRIMARY.currentAdvertisements, ...PRIMARY.archivedAdvertisements]) {
    const iso = toIso(r.published, '', r.title)
    const mainUrl =
      r.detailsLinks?.find((l) => /^view/i.test(l.label))?.url ||
      r.detailsLinks?.[0]?.url ||
      r.statusLinks?.[0]?.url ||
      r.resultLinks?.[0]?.url ||
      ''
    const extras: { label: string; url: string; kind?: string }[] = []
    for (const l of r.detailsLinks || []) {
      if (l.url !== mainUrl || !/^view/i.test(l.label)) {
        extras.push({ label: l.label, url: l.url, kind: /application/i.test(l.label) ? 'Portal' : 'Details' })
      }
    }
    for (const l of r.statusLinks || []) {
      extras.push({ label: l.label, url: l.url, kind: 'Update' })
    }
    for (const l of r.resultLinks || []) {
      extras.push({ label: l.label, url: l.url, kind: 'Result' })
    }
    const lapsed = /lapsed/i.test(r.statusText || '')
    const hasResult = Boolean(r.resultLinks?.length)
    const extMatch = /ext(?:ension|ended).*?(\d{2}\.\d{2}\.\d{4})/i.exec(r.statusText || '')
    const deadlineIso = toIso(extMatch?.[1] || r.lastDate)
    const isOpen = !lapsed && !hasResult && deadlineIso >= '2026-12-01'
    const status = hasResult
      ? 'Result declared'
      : lapsed
        ? 'Lapsed'
        : extMatch
          ? `Ext. ${extMatch[1]}`
          : r.lastDate
            ? `Due ${r.lastDate}`
            : r.statusText || 'Active'

    out.push({
      id: `rp-${idx++}`,
      t: r.title,
      cat: 'R&P',
      unit: extractAdvtNo(r.title) || extractUnit(r.title, 'Recruitment'),
      status,
      year: iso ? iso.slice(0, 4) : '',
      date: iso,
      url: mainUrl,
      badge: isOpen ? 'open' : hasResult ? 'result' : undefined,
      extras,
    })
  }

  for (const r of PRIMARY.specialNotices) {
    const iso = toIso(r.date, r.url, r.title)
    out.push({
      id: `sp-${idx++}`,
      t: r.title,
      cat: 'Archive',
      unit: extractUnit(r.title),
      status: 'Notice',
      year: iso ? iso.slice(0, 4) : '2022',
      date: iso,
      url: r.url || '',
      extras: [],
    })
  }

  return out
}

function buildArchiveDocs(arch: ArchivePayload): JobDoc[] {
  const out: JobDoc[] = []
  const pushList = (list: NoticeEntry[], cat: Cat, defaultStatus: string) => {
    list.forEach((item, i) => {
      const iso = toIso(item.date, item.url, item.title)
      out.push({
        id: `${cat}-${i}`,
        t: item.title,
        cat,
        unit: extractUnit(item.title),
        status: defaultStatus,
        year: iso ? iso.slice(0, 4) : cat === 'Archive' ? '2021' : '',
        date: iso,
        url: item.url || item.links?.[0]?.url || '',
        extras: (item.links || []).slice(1).map((l) => ({ label: l.label, url: l.url, kind: 'Link' })),
      })
    })
  }
  pushList(arch.departments, 'Departments', 'Department')
  pushList(arch.colleges, 'Colleges', 'College')
  pushList(arch.adhocNotices, 'Adhoc Notices', 'Adhoc')
  pushList(arch.adhocPanels, 'Adhoc Panels', 'Panel')
  pushList(arch.upto2021, 'Archive', 'Archive')
  return out
}

type K = 'cat' | 'st' | 'yr' | 'unit'
const FACET_DEFS: [K, string, (d: JobDoc) => string][] = [
  ['st', 'Status', (d) => d.status],
  ['yr', 'Year', (d) => d.year],
  ['unit', 'Unit / Department', (d) => d.unit],
]
type Sel = Record<K, Set<string>>
const emptySel = (): Sel => ({ cat: new Set(), st: new Set(), yr: new Set(), unit: new Set() })

export function DuCareersBlock() {
  const primaryDocs = useMemo(() => buildPrimaryDocs(), [])
  const [archiveDocs, setArchiveDocs] = useState<JobDoc[] | null>(null)
  const [archiveErr, setArchiveErr] = useState(false)

  const [q, setQ] = useState('')
  const [qLive, setQLive] = useState('')
  const [sort, setSort] = useState<'new' | 'az' | 'unit'>('new')
  const [sel, setSel] = useState<Sel>(emptySel)
  const [shown, setShown] = useState(PAGE)
  const [openF, setOpenF] = useState<Record<string, boolean>>({})
  const [fq, setFq] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [openUps, setOpenUps] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true
    fetch('/du-assets/data/careers-archive.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json: ArchivePayload) => {
        if (active) setArchiveDocs(buildArchiveDocs(json))
      })
      .catch(() => {
        if (active) setArchiveErr(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qLive.trim())
      setShown(PAGE)
    }, 150)
    return () => clearTimeout(t)
  }, [qLive])

  const allDocs = useMemo(
    () => (archiveDocs ? [...primaryDocs, ...archiveDocs] : primaryDocs),
    [primaryDocs, archiveDocs],
  )

  const matchQ = (d: JobDoc) => {
    if (!q) return true
    const ws = norm(q).split(/\s+/).filter(Boolean)
    const hay = norm(`${d.t} ${d.unit} ${d.cat} ${d.status} ${d.year}`)
    return ws.every((w) => hay.includes(w))
  }

  const pass = (d: JobDoc, skip?: K) =>
    matchQ(d) &&
    (skip === 'cat' || !sel.cat.size || sel.cat.has(d.cat)) &&
    (skip === 'st' || !sel.st.size || sel.st.has(d.status)) &&
    (skip === 'yr' || !sel.yr.size || sel.yr.has(d.year)) &&
    (skip === 'unit' || !sel.unit.size || sel.unit.has(d.unit))

  const update = (fn: (s: Sel) => void) => {
    setSel((o) => {
      const n: Sel = {
        cat: new Set(o.cat),
        st: new Set(o.st),
        yr: new Set(o.yr),
        unit: new Set(o.unit),
      }
      fn(n)
      return n
    })
    setShown(PAGE)
  }

  const list = useMemo(() => {
    const filtered = allDocs.filter((d) => pass(d))
    return filtered.sort((a, b) => {
      if (sort === 'az') return a.t.localeCompare(b.t)
      if (sort === 'unit') return a.unit.localeCompare(b.unit) || (b.date || '0').localeCompare(a.date || '0')
      const dc = (b.date || '0').localeCompare(a.date || '0')
      if (dc !== 0) return dc
      return a.id.localeCompare(b.id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDocs, q, sort, sel])

  const tabCount = (cat?: Cat): number => {
    if (!archiveDocs && !q && !sel.st.size && !sel.yr.size && !sel.unit.size) {
      if (!cat) {
        return (
          primaryDocs.length +
          PRIMARY.counts.departments +
          PRIMARY.counts.colleges +
          PRIMARY.counts.adhocNotices +
          PRIMARY.counts.adhocPanels +
          PRIMARY.counts.upto2021
        )
      }
      if (cat === 'Departments') return PRIMARY.counts.departments
      if (cat === 'Colleges') return PRIMARY.counts.colleges
      if (cat === 'Adhoc Notices') return PRIMARY.counts.adhocNotices
      if (cat === 'Adhoc Panels') return PRIMARY.counts.adhocPanels
      if (cat === 'Archive') return PRIMARY.counts.upto2021 + PRIMARY.specialNotices.length
    }
    return allDocs.filter((d) => pass(d, 'cat') && (!cat || d.cat === cat)).length
  }

  const ariaSort = (k: 'new' | 'az' | 'unit') =>
    (k === sort ? (sort === 'new' ? 'descending' : 'ascending') : 'none') as 'descending' | 'ascending' | 'none'

  const chips = (['st', 'yr', 'unit'] as K[]).flatMap((k) =>
    [...sel[k]].map((v) => [k, v] as [K, string]),
  )

  const facets = FACET_DEFS.map(([k, h, get]) => {
    const c = new Map<string, number>()
    allDocs.filter((d) => pass(d, k)).forEach((d) => {
      const v = get(d)
      if (v) c.set(v, (c.get(v) || 0) + 1)
    })
    let vals = [...new Set([...c.keys(), ...sel[k]])].filter(Boolean)
    if (!vals.length) return null

    if (k === 'yr') {
      vals.sort((a, b) => b.localeCompare(a))
      return (
        <div className="st-f k-sem" key={k}>
          <h2>
            <label htmlFor="car-yr">{h}</label>
          </h2>
          <select
            id="car-yr"
            className="st-sel"
            value={[...sel.yr][0] || ''}
            onChange={(e) =>
              update((s) => {
                s.yr.clear()
                if (e.target.value) s.yr.add(e.target.value)
              })
            }
          >
            <option value="">All years</option>
            {vals.map((v) => (
              <option key={v} value={v}>
                {v} ({c.get(v) || 0})
              </option>
            ))}
          </select>
        </div>
      )
    }

    vals.sort((a, b) => (c.get(b) || 0) - (c.get(a) || 0) || a.localeCompare(b))
    if (k === 'unit' && fq) vals = vals.filter((v) => norm(v).includes(norm(fq)))
    const lim = openF[k] || (k === 'unit' && fq) || k !== 'unit' ? Math.min(vals.length, 40) : 6
    const shownVals = openF[k] ? vals : vals.slice(0, lim)

    return (
      <div className={'st-f k-' + k} key={k}>
        <h2>{h}</h2>
        {k === 'unit' ? (
          <input
            type="search"
            placeholder="Find dept / college / advt"
            aria-label="Find department, college or advertisement"
            value={fq}
            onChange={(e) => setFq(e.target.value)}
          />
        ) : null}
        <div className="st-opts">
          {shownVals.map((v) => (
            <label key={v} className={'st-opt' + (c.get(v) ? '' : ' is-zero')}>
              <input
                type="checkbox"
                value={v}
                checked={sel[k].has(v)}
                onChange={(e) =>
                  update((s) => {
                    if (e.target.checked) s[k].add(v)
                    else s[k].delete(v)
                  })
                }
              />
              <span title={v}>{v}</span>
              <small>{c.get(v) || 0}</small>
            </label>
          ))}
        </div>
        {vals.length > shownVals.length ? (
          <button
            type="button"
            className="st-more"
            onClick={() => setOpenF((o) => ({ ...o, [k]: !o[k] }))}
          >
            Show all ({vals.length})
          </button>
        ) : openF[k] && vals.length > 6 && !fq ? (
          <button
            type="button"
            className="st-more"
            onClick={() => setOpenF((o) => ({ ...o, [k]: !o[k] }))}
          >
            Show less
          </button>
        ) : null}
      </div>
    )
  })

  const activeCatLabel = sel.cat.size === 1 ? [...sel.cat][0] : 'All recruitment notices'

  return (
    <div className={'st' + (filtersOpen ? ' is-f' : '')} id="st">
      <section className="st-hero">
        <div className="wrap">
          <h1>Jobs &amp; Opportunities</h1>
          <div className="st-ltabs" role="group" aria-label="Recruitment category">
            {([['', 'All'], ...CATS.map((c) => [c, c])] as [string, string][]).map(([v, t]) => (
              <button
                key={v || 'all'}
                type="button"
                className="st-ltab"
                aria-pressed={v ? sel.cat.has(v as Cat) && sel.cat.size === 1 : !sel.cat.size}
                onClick={() =>
                  update((s) => {
                    s.cat.clear()
                    if (v) s.cat.add(v as Cat)
                  })
                }
              >
                {t}
                <i>{tabCount(v ? (v as Cat) : undefined)}</i>
              </button>
            ))}
          </div>
          <form className="st-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="car-q">
              Search recruitment notices
            </label>
            <input
              id="car-q"
              type="search"
              placeholder="E.g. Assistant Professor, R&P/328, Geology, Non-Teaching"
              autoComplete="off"
              value={qLive}
              onChange={(e) => setQLive(e.target.value)}
            />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5L21 21" />
              </svg>
            </button>
          </form>
        </div>
      </section>

      <div className="wrap st-grid">
        <div className="st-sidecol">
          <p className="st-refine">Refine {list.length} results:</p>
          <aside className="st-side" id="st-side" aria-label="Filters">
            {facets}
          </aside>
          <nav className="st-naac" aria-label="Online recruitment portals">
            <h2>Application Portals</h2>
            <a href="https://rec.uod.ac.in/" target="_blank" rel="noopener noreferrer">
              Faculty Recruitment (rec.uod.ac.in)
            </a>
            <a href="https://dunt.uod.ac.in/" target="_blank" rel="noopener noreferrer">
              Non-Teaching Portal (dunt.uod.ac.in)
            </a>
          </nav>
        </div>

        <div className="st-main">
          <div className="st-bar">
            <h2 className="st-cap">
              {activeCatLabel} ({list.length})
            </h2>
            <button
              type="button"
              className="st-ftoggle"
              aria-expanded={filtersOpen}
              aria-controls="st-side"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              Filters
            </button>
            <span className="st-count" aria-live="polite">
              {!archiveDocs && !archiveErr
                ? `Loaded ${list.length} core entries · fetching archive...`
                : `Showing ${Math.min(shown, list.length)} of ${list.length} notices`}
            </span>
          </div>

          <div className="st-chips">
            {chips.map(([k, v]) => (
              <button
                key={k + v}
                type="button"
                className="st-chip"
                aria-label={'Remove ' + v}
                onClick={() =>
                  update((s) => {
                    s[k].delete(v)
                  })
                }
              >
                {v} ×
              </button>
            ))}
            {chips.length > 1 ? (
              <button
                type="button"
                className="st-chip clear"
                onClick={() =>
                  update((s) => {
                    s.st.clear()
                    s.yr.clear()
                    s.unit.clear()
                  })
                }
              >
                Clear all
              </button>
            ) : null}
          </div>

          <table className="st-table">
            <thead>
              <tr>
                <th aria-sort={ariaSort('az')}>
                  <button type="button" className="st-th" onClick={() => setSort('az')}>
                    Advertisement / Notice
                  </button>
                </th>
                <th aria-sort={ariaSort('unit')}>
                  <button type="button" className="st-th" onClick={() => setSort('unit')}>
                    Unit / Advt.
                  </button>
                </th>
                <th>Category</th>
                <th>Status / Deadline</th>
                <th aria-sort={ariaSort('new')}>
                  <button type="button" className="st-th" onClick={() => setSort('new')}>
                    Published
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.length ? (
                list.slice(0, shown).map((d) => {
                  const upOpen = openUps.has(d.id)
                  return (
                    <React.Fragment key={d.id}>
                      <tr>
                        <td>
                          {d.url ? (
                            <a href={d.url} target="_blank" rel="noopener noreferrer">
                              {d.t}
                            </a>
                          ) : (
                            d.t
                          )}
                          {d.badge === 'open' ? <span className="st-tag new">OPEN</span> : null}
                          {d.badge === 'result' ? <span className="st-tag chg">RESULT</span> : null}
                          {d.extras.length ? (
                            <button
                              type="button"
                              className="st-ups"
                              aria-expanded={upOpen}
                              onClick={() =>
                                setOpenUps((s) => {
                                  const n = new Set(s)
                                  if (n.has(d.id)) n.delete(d.id)
                                  else n.add(d.id)
                                  return n
                                })
                              }
                            >
                              {upOpen ? '−' : '+'} {d.extras.length} link{d.extras.length === 1 ? '' : 's'}
                            </button>
                          ) : null}
                        </td>
                        <td className={'st-sub' + (!d.unit ? ' st-empty' : '')}>{d.unit || '—'}</td>
                        <td className="st-dim st-ty">{d.cat}</td>
                        <td className={'st-dim' + (!d.status ? ' st-empty' : '')}>{d.status || '—'}</td>
                        <td className={'st-dim' + (!d.date ? ' st-empty' : '')}>{fmtDate(d.date)}</td>
                      </tr>
                      {upOpen ? (
                        <tr className="st-uprow">
                          <td colSpan={5}>
                            <p>Related links &amp; notices:</p>
                            <ul>
                              {d.extras.map((u, ui) => (
                                <li key={ui}>
                                  <a href={u.url} target="_blank" rel="noopener noreferrer">
                                    {u.label}
                                  </a>
                                  <span>{u.kind || 'Link'}</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      ) : null}
                    </React.Fragment>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="st-none">
                    No notices match. Remove a filter or try fewer words.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {list.length > shown ? (
            <button type="button" className="st-load" onClick={() => setShown((n) => n + PAGE)}>
              Show more ({list.length - shown} remaining)
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
