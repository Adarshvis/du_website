'use client'
/**
 * Built-in Jobs & Opportunities page (/careers):
 * Recruitment hub featuring latest result notifications, current & lapsed R&P advertisement tables,
 * and searchable/paginated Departmental, College, Adhoc, and Archive recruitment notices.
 */
import React, { useEffect, useMemo, useState } from 'react'
import CAREERS from '@/data/du/careers.json'
import { Icon } from './DuIcons'
import { ExtIcon } from './ExtIcon'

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

type TabKey = 'rp' | 'departments' | 'colleges' | 'adhoc' | 'archive'
type RpFilter = 'current' | 'previous'
type AdhocFilter = 'notices' | 'panels' | 'special'

const DATA = CAREERS as {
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

const PAGE_STEP = 25

function LinkOrText({ text, links }: { text?: string; links?: LinkItem[] }) {
  if (links && links.length) {
    return (
      <div className="car-cell-links">
        {links.map((l, i) => (
          <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="car-pill-link">
            <span>{l.label}</span>
            <ExtIcon />
          </a>
        ))}
      </div>
    )
  }
  return text ? <span className="car-muted-txt">{text}</span> : <span className="car-dash">—</span>
}

function StatusCell({ text, links }: { text?: string; links?: LinkItem[] }) {
  const hasLinks = Boolean(links && links.length)
  const lapsed = /lapsed and is no longer active/i.test(text || '')
  if (!hasLinks && !text) return <span className="car-dash">—</span>
  return (
    <div className="car-status">
      {lapsed ? <span className="car-tag car-tag--muted">Lapsed / Closed</span> : null}
      {hasLinks ? (
        <div className="car-cell-links">
          {links!.map((l, i) => (
            <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="car-pill-link">
              <span>{l.label}</span>
              <ExtIcon />
            </a>
          ))}
        </div>
      ) : !lapsed && text ? (
        <span className="car-muted-txt">{text}</span>
      ) : null}
    </div>
  )
}

export function DuCareersBlock() {
  const [tab, setTab] = useState<TabKey>('rp')
  const [rpScope, setRpScope] = useState<RpFilter>('current')
  const [adhocScope, setAdhocScope] = useState<AdhocFilter>('notices')
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(PAGE_STEP)
  const [archive, setArchive] = useState<ArchivePayload | null>(null)
  const [archiveFailed, setArchiveFailed] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/du-assets/data/careers-archive.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json: ArchivePayload) => {
        if (active) setArchive(json)
      })
      .catch(() => {
        if (active) setArchiveFailed(true)
      })
    return () => {
      active = false
    }
  }, [])

  const switchTab = (next: TabKey) => {
    setTab(next)
    setLimit(PAGE_STEP)
  }

  const needle = q.trim().toLowerCase()

  const filteredRp = useMemo(() => {
    const src = rpScope === 'current' ? DATA.currentAdvertisements : DATA.archivedAdvertisements
    if (!needle) return src
    return src.filter(
      (r) =>
        r.title.toLowerCase().includes(needle) ||
        (r.published || '').toLowerCase().includes(needle) ||
        (r.statusText || '').toLowerCase().includes(needle) ||
        (r.detailsLinks || []).some((l) => l.label.toLowerCase().includes(needle)) ||
        (r.resultLinks || []).some((l) => l.label.toLowerCase().includes(needle)),
    )
  }, [rpScope, needle])

  const activeList: NoticeEntry[] = useMemo(() => {
    let base: NoticeEntry[] = []
    if (tab === 'departments') base = archive?.departments || []
    else if (tab === 'colleges') base = archive?.colleges || []
    else if (tab === 'archive') base = archive?.upto2021 || []
    else if (tab === 'adhoc') {
      base =
        adhocScope === 'notices'
          ? archive?.adhocNotices || []
          : adhocScope === 'panels'
            ? archive?.adhocPanels || []
            : DATA.specialNotices
    }
    if (!needle) return base
    return base.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        (item.date || '').toLowerCase().includes(needle),
    )
  }, [tab, adhocScope, needle, archive])

  const needsArchive =
    tab === 'departments' ||
    tab === 'colleges' ||
    tab === 'archive' ||
    (tab === 'adhoc' && adhocScope !== 'special')
  const loadingArchive = needsArchive && !archive && !archiveFailed

  const shownList = activeList.slice(0, limit)
  const totalCount = tab === 'rp' ? filteredRp.length : activeList.length

  const tabs: [TabKey, string, number][] = [
    ['rp', 'R&P Advertisements', DATA.currentAdvertisements.length + DATA.archivedAdvertisements.length],
    ['departments', 'Departments', DATA.counts.departments],
    ['colleges', 'Colleges', DATA.counts.colleges],
    ['adhoc', 'Adhoc & Panels', DATA.counts.adhocNotices + DATA.counts.adhocPanels + DATA.specialNotices.length],
    ['archive', 'Archive (upto Feb 2021)', DATA.counts.upto2021],
  ]

  return (
    <div className="du-article-page car-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Important Links · Recruitment</p>
          <h1>Jobs &amp; Opportunities</h1>
          <p className="du-art-hero__lead">
            Centralised recruitment advertisements, result notifications, departmental and college posts, and ad-hoc panels at the University of Delhi.
          </p>
        </div>
      </section>

      <div className="wrap car">
        <div className="car-top">
          <div className="car-portals">
            <a className="car-portal" href="https://rec.uod.ac.in/" target="_blank" rel="noopener noreferrer">
              <div>
                <span className="car-portal__kicker">Teaching Positions</span>
                <strong>Faculty Recruitment Portal</strong>
              </div>
              <ExtIcon />
            </a>
            <a className="car-portal" href="https://dunt.uod.ac.in/" target="_blank" rel="noopener noreferrer">
              <div>
                <span className="car-portal__kicker">Administrative &amp; Technical</span>
                <strong>Non-Teaching Recruitment Portal</strong>
              </div>
              <ExtIcon />
            </a>
          </div>

          <details className="naac-acc car-results" open>
            <summary className="naac-acc__sum">
              <span className="naac-acc__title">Recent Result Notifications &amp; Corrigenda</span>
              <span className="naac-acc__count">{DATA.resultNotifications.length} announcements</span>
            </summary>
            <ul className="car-res-list">
              {DATA.resultNotifications.map((item, idx) => (
                <li key={idx}>
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      <span>{item.title}</span>
                      <ExtIcon />
                    </a>
                  ) : (
                    <div className="car-res-group">
                      <strong>{item.title}</strong>
                      {item.sub && item.sub.length ? (
                        <div className="car-res-sub">
                          {item.sub.map((s, si) =>
                            s.url ? (
                              <a key={si} href={s.url} target="_blank" rel="noopener noreferrer" className="car-pill-link">
                                <span>{s.title}</span>
                                <ExtIcon />
                              </a>
                            ) : (
                              <span key={si}>{s.title}</span>
                            ),
                          )}
                        </div>
                      ) : null}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </div>

        <div className="car-toolbar" aria-label="Filter recruitment notices">
          <div className="car-tabs" role="tablist" aria-label="Recruitment category">
            {tabs.map(([k, label, count]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                className="car-tab"
                onClick={() => switchTab(k)}
              >
                <span>{label}</span>
                <i>{count}</i>
              </button>
            ))}
          </div>

          <div className="car-searchrow">
            {tab === 'rp' ? (
              <div className="kul-tabs car-subtabs" role="group" aria-label="Advertisement status">
                <button
                  type="button"
                  aria-pressed={rpScope === 'current'}
                  onClick={() => setRpScope('current')}
                >
                  Current ({DATA.currentAdvertisements.length})
                </button>
                <button
                  type="button"
                  aria-pressed={rpScope === 'previous'}
                  onClick={() => setRpScope('previous')}
                >
                  Previous / Lapsed ({DATA.archivedAdvertisements.length})
                </button>
              </div>
            ) : null}

            {tab === 'adhoc' ? (
              <div className="kul-tabs car-subtabs" role="group" aria-label="Adhoc category">
                <button
                  type="button"
                  aria-pressed={adhocScope === 'notices'}
                  onClick={() => {
                    setAdhocScope('notices')
                    setLimit(PAGE_STEP)
                  }}
                >
                  Adhoc Notices ({DATA.counts.adhocNotices})
                </button>
                <button
                  type="button"
                  aria-pressed={adhocScope === 'panels'}
                  onClick={() => {
                    setAdhocScope('panels')
                    setLimit(PAGE_STEP)
                  }}
                >
                  Adhoc Panels ({DATA.counts.adhocPanels})
                </button>
                <button
                  type="button"
                  aria-pressed={adhocScope === 'special'}
                  onClick={() => {
                    setAdhocScope('special')
                    setLimit(PAGE_STEP)
                  }}
                >
                  Project &amp; Special ({DATA.specialNotices.length})
                </button>
              </div>
            ) : null}

            <div className="car-search">
              <Icon name="search" size={16} />
              <label className="sr" htmlFor="car-q">
                Search advertisements and notices
              </label>
              <input
                id="car-q"
                type="search"
                placeholder="Search by post, advertisement number, department, college..."
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setLimit(PAGE_STEP)
                }}
              />
              {q ? (
                <button type="button" className="car-clear" onClick={() => setQ('')} aria-label="Clear search">
                  Clear
                </button>
              ) : null}
            </div>

            <p className="car-count" aria-live="polite">
              {loadingArchive
                ? 'Loading notices...'
                : `Showing ${tab === 'rp' ? filteredRp.length : shownList.length} of ${totalCount} entries`}
            </p>
          </div>
        </div>

        {tab === 'rp' ? (
          filteredRp.length ? (
            <div className="dt-scroll car-table-wrap">
              <table className="dt-table car-table">
                <thead>
                  <tr>
                    <th scope="col">Recruitment Advertisement</th>
                    <th scope="col">Published</th>
                    <th scope="col">Last Date</th>
                    <th scope="col">Details &amp; Application</th>
                    <th scope="col">Status / Remarks</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRp.map((row, idx) => (
                    <tr key={idx}>
                      <td className="dt-title" data-label="Advertisement">
                        <span className="dt-title--plain">{row.title}</span>
                      </td>
                      <td data-label="Published" className="car-nowrap">
                        {row.published || '—'}
                      </td>
                      <td data-label="Last Date" className="car-nowrap">
                        {row.lastDate || '—'}
                      </td>
                      <td data-label="Details">
                        <LinkOrText text={row.detailsText} links={row.detailsLinks} />
                      </td>
                      <td data-label="Status">
                        <StatusCell text={row.statusText} links={row.statusLinks} />
                      </td>
                      <td data-label="Result">
                        <LinkOrText text={row.resultText} links={row.resultLinks} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="car-empty">No recruitment advertisements match “{q}”.</p>
          )
        ) : loadingArchive ? (
          <p className="car-empty">Loading recruitment notices…</p>
        ) : archiveFailed && needsArchive ? (
          <p className="car-empty">Unable to load archived notices. Please refresh the page.</p>
        ) : shownList.length ? (
          <>
            <ul className="car-list">
              {shownList.map((item, idx) => (
                <li key={idx} className="car-item">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="car-item__link">
                      <span className="car-item__title">{item.title}</span>
                      <span className="car-item__meta">
                        {item.date ? <time>{item.date}</time> : null}
                        <ExtIcon />
                      </span>
                    </a>
                  ) : (
                    <div className="car-item__link">
                      <span className="car-item__title">{item.title}</span>
                      {item.date ? <span className="car-item__meta"><time>{item.date}</time></span> : null}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {shownList.length < activeList.length ? (
              <div className="car-more">
                <button type="button" className="btn btn--outline" onClick={() => setLimit((n) => n + PAGE_STEP)}>
                  Show {Math.min(PAGE_STEP, activeList.length - shownList.length)} more ({activeList.length - shownList.length} remaining)
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <p className="car-empty">No notices match “{q}”.</p>
        )}
      </div>
    </div>
  )
}
