'use client'
/**
 * /news and /events: Syllabi-style ruled table, top search & session tabs, and right-hand refine
 * sidebar (no CSV export). Reads published notices attached by the page route (block.list).
 */
import React, { useEffect, useMemo, useState } from 'react'
import { str, type Any } from './lib'
import { categoryLabel } from '@/lib/du-notices'
import { handleDirectorySearchSubmit, matchesSearch } from '@/lib/du-match'
import { isExternalHref } from '@/lib/url'

type NoticeRow = {
  title: string
  url: string
  category: string
  postedOn: string
  ts: number
  date: string
  year: string
  status: 'Current session' | 'Archive'
  isNew: boolean
  isPdf: boolean
}

const PAGE_SIZE = 25

const posted = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
        .format(d)
        .replace('Sept', 'Sep')
}

export function DuNoticeListBlock({ block }: { block: Any; uid: string }) {
  const events = block?.scope === 'events'
  const noun = events ? 'events' : 'notices'
  const rawList: Any[] = Array.isArray(block?.list) ? block.list : []
  const title = str(block?.title) || (events ? 'Events' : 'Notices & Updates')

  const rows: NoticeRow[] = useMemo(
    () =>
      rawList
        .filter((it) => str(it?.title))
        .map((it) => {
          const date = posted(it.postedOn)
          const parsed = new Date(it.postedOn)
          return {
            title: str(it.title),
            url: str(it.url),
            category: categoryLabel(it.category) || '—',
            postedOn: str(it.postedOn),
            ts: Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime(),
            date,
            year: date.slice(-4) || '—',
            status: it.archived ? 'Archive' : 'Current session',
            isNew: Boolean(it.isNew),
            isPdf: Boolean(it.isPdf),
          }
        }),
    [rawList],
  )

  const [qLive, setQLive] = useState('')
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'all' | 'Current session' | 'Archive'>('all')
  const [selCat, setSelCat] = useState<Set<string>>(() => new Set())
  const [selYear, setSelYear] = useState<Set<string>>(() => new Set())
  const [openFacets, setOpenFacets] = useState<Record<string, boolean>>({})
  const [sortCol, setSortCol] = useState<'new' | 'az'>('new')
  const [sortDir, setSortDir] = useState<1 | -1>(1)
  const [shown, setShown] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qLive)
      setShown(PAGE_SIZE)
    }, 120)
    return () => clearTimeout(t)
  }, [qLive])

  // Honour initial ?category=notifications (e.g. from home tab "All notifications")
  useEffect(() => {
    if (events) return
    const sp = new URLSearchParams(window.location.search)
    const rawCat = sp.get('category')
    if (!rawCat) return
    const label = categoryLabel(rawCat) || rawCat
    if (rows.some((r) => r.category.toLowerCase() === label.toLowerCase())) {
      const matched = rows.find((r) => r.category.toLowerCase() === label.toLowerCase())!.category
      setSelCat(new Set([matched]))
    }
  }, [events, rows])

  const allCats = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of rows) {
      if (r.category && r.category !== '—') counts.set(r.category, (counts.get(r.category) || 0) + 1)
    }
    return [...counts.keys()].sort((a, b) => a.localeCompare(b))
  }, [rows])

  const allYears = useMemo(() => {
    const set = new Set<string>()
    for (const r of rows) if (/^\d{4}$/.test(r.year)) set.add(r.year)
    return [...set].sort((a, b) => b.localeCompare(a))
  }, [rows])

  const filtered = useMemo(() => {
    const out = rows.filter((r) => {
      if (tab !== 'all' && r.status !== tab) return false
      if (!events && selCat.size && !selCat.has(r.category)) return false
      if (selYear.size && !selYear.has(r.year)) return false
      if (q && !matchesSearch(`${r.title} ${r.category} ${r.date}`, q)) return false
      return true
    })
    out.sort((a, b) => {
      if (sortCol === 'az') return sortDir * a.title.localeCompare(b.title)
      return sortDir * (b.ts - a.ts) || a.title.localeCompare(b.title)
    })
    return out
  }, [rows, tab, events, selCat, selYear, q, sortCol, sortDir])

  const countFor = (which: 'cat' | 'year', val: string): number => {
    let n = 0
    for (const r of rows) {
      if (tab !== 'all' && r.status !== tab) continue
      if (q && !matchesSearch(`${r.title} ${r.category} ${r.date}`, q)) continue
      if (which !== 'cat' && !events && selCat.size && !selCat.has(r.category)) continue
      if (which !== 'year' && selYear.size && !selYear.has(r.year)) continue
      if (which === 'cat' ? r.category === val : r.year === val) n++
    }
    return n
  }

  const toggleSort = (col: 'new' | 'az') => {
    if (sortCol === col) setSortDir((d) => (d === 1 ? -1 : 1))
    else {
      setSortCol(col)
      setSortDir(1)
    }
  }

  const ariaSort = (col: 'new' | 'az'): 'ascending' | 'descending' | 'none' => {
    if (sortCol !== col) return 'none'
    return col === 'new' ? (sortDir === 1 ? 'descending' : 'ascending') : sortDir === 1 ? 'ascending' : 'descending'
  }

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, v: string) => {
    setter((prev) => {
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
    setShown(PAGE_SIZE)
  }

  const chips: Array<{ kind: 'cat' | 'year'; value: string }> = [
    ...[...selCat].map((value) => ({ kind: 'cat' as const, value })),
    ...[...selYear].map((value) => ({ kind: 'year' as const, value })),
  ]

  const currentCount = useMemo(() => rows.filter((r) => r.status === 'Current session').length, [rows])
  const archiveCount = useMemo(() => rows.filter((r) => r.status === 'Archive').length, [rows])

  return (
    <div className={'st' + (filtersOpen ? ' is-f' : '')} id="st-notices">
      <section className="st-hero">
        <div className="wrap">
          <h1>{title}</h1>
          <div className="st-ltabs" role="group" aria-label={`Filter ${noun} by session`}>
            {(
              [
                ['all', 'All', rows.length],
                ['Current session', 'Current session', currentCount],
                ['Archive', 'Archive', archiveCount],
              ] as const
            ).map(([val, label, count]) => (
              <button
                key={val}
                type="button"
                className="st-ltab"
                aria-pressed={tab === val}
                onClick={() => {
                  setTab(val)
                  setShown(PAGE_SIZE)
                }}
              >
                {label}
                <i>{count}</i>
              </button>
            ))}
          </div>
          <form className="st-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="st-nq">
              Search {noun}
            </label>
            <input
              id="st-nq"
              type="search"
              placeholder={events ? 'E.g. conference, workshop, seminar, training' : 'E.g. admissions, exam, convocation, NEP'}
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
          <p className="st-refine">Refine {filtered.length} results:</p>
          <aside className="st-side" id="st-nside" aria-label="Filters">
            {!events && allCats.length ? (
              <div className="st-f">
                <h2>Category</h2>
                <div className="st-opts">
                  {allCats.slice(0, openFacets.cat ? allCats.length : 6).map((v) => {
                    const c = countFor('cat', v)
                    return (
                      <label key={v} className={'st-opt' + (c ? '' : ' is-zero')}>
                        <input type="checkbox" checked={selCat.has(v)} onChange={() => toggleSet(setSelCat, v)} />
                        <span title={v}>{v}</span>
                        <small>{c}</small>
                      </label>
                    )
                  })}
                </div>
                {allCats.length > 6 ? (
                  <button
                    type="button"
                    className="st-more"
                    onClick={() => setOpenFacets((o) => ({ ...o, cat: !o.cat }))}
                  >
                    {openFacets.cat ? 'Show less' : `Show all (${allCats.length})`}
                  </button>
                ) : null}
              </div>
            ) : null}

            {allYears.length ? (
              <div className="st-f">
                <h2>Year</h2>
                <div className="st-opts">
                  {allYears.slice(0, openFacets.year ? allYears.length : 6).map((v) => {
                    const c = countFor('year', v)
                    return (
                      <label key={v} className={'st-opt' + (c ? '' : ' is-zero')}>
                        <input type="checkbox" checked={selYear.has(v)} onChange={() => toggleSet(setSelYear, v)} />
                        <span>{v}</span>
                        <small>{c}</small>
                      </label>
                    )
                  })}
                </div>
                {allYears.length > 6 ? (
                  <button
                    type="button"
                    className="st-more"
                    onClick={() => setOpenFacets((o) => ({ ...o, year: !o.year }))}
                  >
                    {openFacets.year ? 'Show less' : `Show all (${allYears.length})`}
                  </button>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>

        <div className="st-main">
          <div className="st-bar">
            <h2 className="st-cap">
              {(tab === 'all' ? (events ? 'All events' : 'All notices') : tab) + ` (${filtered.length})`}
            </h2>
            <button
              type="button"
              className="st-ftoggle"
              aria-expanded={filtersOpen}
              aria-controls="st-nside"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              Filters{chips.length ? ` (${chips.length})` : ''}
            </button>
            <span className="st-count" aria-live="polite">
              Showing {Math.min(shown, filtered.length)} of {filtered.length} {noun}
            </span>
          </div>

          <div className="st-chips">
            {chips.map(({ kind, value }) => (
              <button
                key={kind + value}
                type="button"
                className="st-chip"
                aria-label={`Remove ${value}`}
                onClick={() => toggleSet(kind === 'cat' ? setSelCat : setSelYear, value)}
              >
                {value} ×
              </button>
            ))}
            {chips.length > 1 ? (
              <button
                type="button"
                className="st-chip clear"
                onClick={() => {
                  setSelCat(new Set())
                  setSelYear(new Set())
                  setShown(PAGE_SIZE)
                }}
              >
                Clear all
              </button>
            ) : null}
          </div>

          <table className="st-table">
            <thead>
              <tr>
                <th aria-sort={ariaSort('az')}>
                  <button type="button" className="st-th" onClick={() => toggleSort('az')}>
                    Title
                  </button>
                </th>
                {!events ? <th>Category</th> : null}
                <th aria-sort={ariaSort('new')}>
                  <button type="button" className="st-th" onClick={() => toggleSort('new')}>
                    Posted on
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.slice(0, shown).map((r, i) => {
                  const ext = isExternalHref(r.url)
                  return (
                    <tr key={(r.url || r.title) + i}>
                      <td>
                        {r.url ? (
                          <a
                            href={r.url}
                            target={ext ? '_blank' : undefined}
                            rel={ext ? 'noopener noreferrer' : undefined}
                          >
                            {r.title}
                          </a>
                        ) : (
                          r.title
                        )}
                        {r.isNew ? <span className="st-tag new">NEW</span> : null}
                        {r.isPdf ? <span className="st-tag chg">PDF</span> : null}
                      </td>
                      {!events ? <td className="st-sub">{r.category}</td> : null}
                      <td className="st-dim">{r.date || '—'}</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={events ? 2 : 3} className="st-none">
                    No {noun} match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {shown < filtered.length ? (
            <button type="button" className="st-load" onClick={() => setShown((s) => s + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, filtered.length - shown)} more
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
