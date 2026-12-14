'use client'
/**
 * Template 5 data table: search, sidebar facet filters (columns flagged `filter`), live counter,
 * CSV export of the filtered rows and "Show more" paging. Markup styled by `.dt*` in du.css.
 */
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ExtIcon } from '@/components/du/ExtIcon'

export type SideNav = { heading: string; links: { label: string; url: string }[]; currentPath: string }

export type CellBadge = { label: string; tone?: 'new' | 'consortium' }
export type CellLink = { text: string; url: string }
export type Cell =
  | string
  | number
  | null
  | { text?: string; url?: string; img?: string; badges?: CellBadge[]; links?: CellLink[] }
type Col = { label: string; filter?: boolean; urlParam?: string }
export type QuickLink = { label: string; url: string; newTab?: boolean }
export type TableHeadMeta = {
  title?: string
  highlight?: string
  subtitle?: string
  linkStyle?: string
  link?: { label?: string; url?: string; newTab?: boolean }
}

const cellLinks = (c: Cell): CellLink[] =>
  c && typeof c === 'object' && Array.isArray(c.links) ? c.links.filter((l) => l && (l.url || l.text)) : []
const cellBadges = (c: Cell): CellBadge[] =>
  c && typeof c === 'object' && Array.isArray(c.badges) ? c.badges.filter((b) => b && b.label) : []

const text = (c: Cell) => {
  if (c == null) return ''
  if (typeof c !== 'object') return String(c)
  if (c.text) return c.text
  const links = cellLinks(c)
  return links.map((l) => l.text || l.url).join(' ')
}

const searchableText = (c: Cell) => {
  const base = text(c)
  const badges = cellBadges(c).map((b) => b.label).join(' ')
  return badges ? `${base} ${badges}` : base
}

const FACET_PREVIEW = 6

function Facet({ col, counts, picked, onToggle }: { col: string; counts: [string, number][]; picked: Set<string>; onToggle: (v: string) => void }) {
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const list = counts.filter(([v]) => !q || v.toLowerCase().includes(q.toLowerCase()))
  const shown = all || q ? list : list.slice(0, FACET_PREVIEW)
  return (
    <div className="st-f">
      <h2>{col}</h2>
      {counts.length > 10 ? (
        <input type="search" placeholder={`Search ${col.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search ${col}`} />
      ) : null}
      <div className="st-opts">
        {shown.map(([v, n]) => (
          <label key={v} className="st-opt">
            <input type="checkbox" checked={picked.has(v)} onChange={() => onToggle(v)} />
            <span title={v}>{v}</span>
            <small>{n}</small>
          </label>
        ))}
      </div>
      {!q && list.length > FACET_PREVIEW ? (
        <button type="button" className="st-more" onClick={() => setAll(!all)}>
          {all ? 'Show less' : `Show all (${list.length})`}
        </button>
      ) : null}
    </div>
  )
}

const slugOf = (v: string) => v.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function DuDataTable({
  columns,
  rows,
  searchable = true,
  exportable = false,
  pageSize = 25,
  pageStep,
  noun = 'entries',
  title = 'table',
  searchPlaceholder,
  exportLabel = 'Export CSV',
  emptyMessage,
  introNote,
  quickLinks,
  headMeta,
  urlFilters,
  sideNav,
  band,
}: {
  columns: Col[]
  rows: Cell[][]
  searchable?: boolean
  exportable?: boolean
  pageSize?: number
  pageStep?: number
  noun?: string
  title?: string
  searchPlaceholder?: string
  exportLabel?: string
  emptyMessage?: string
  introNote?: string
  quickLinks?: QuickLink[]
  headMeta?: TableHeadMeta
  urlFilters?: Record<string, string>
  sideNav?: SideNav
  band?: string
}) {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const [picked, setPicked] = useState<Record<number, Set<string>>>({})
  const [filtersOpen, setFiltersOpen] = useState(false) // phones: the filter panel folds behind a "Filters" button
  const facetCols = columns.map((c, i) => (c.filter ? i : -1)).filter((i) => i >= 0)

  // urlFilters maps a query parameter to a filter column, e.g. { category: 'Category' }: /news?category=press-releases
  // opens with "Press Releases" ticked (matched by its slug or its exact text)
  useEffect(() => {
    if (!urlFilters) return
    const sp = new URLSearchParams(window.location.search)
    const next: Record<number, Set<string>> = {}
    for (const [param, label] of Object.entries(urlFilters)) {
      const want = sp.get(param)
      const ci = columns.findIndex((c) => c.label === label && c.filter)
      if (!want || ci < 0) continue
      const values = new Set(rows.map((r) => text(r[ci]).trim()))
      const hit = [...values].find((v) => v === want || slugOf(v) === slugOf(want))
      if (hit) next[ci] = new Set([hit])
    }
    if (Object.keys(next).length) setPicked(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const facets = useMemo(
    () =>
      facetCols.map((ci) => {
        const m = new Map<string, number>()
        for (const r of rows) {
          const v = text(r[ci]).trim()
          if (v && v !== '—') m.set(v, (m.get(v) || 0) + 1)
        }
        const numeric = [...m.keys()].every((k) => /^\d{4}$/.test(k))
        const entries = [...m.entries()].sort(numeric ? (a, b) => b[0].localeCompare(a[0]) : (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        return [ci, entries] as const
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows],
  )

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return rows.filter((r) => {
      for (const [ci, set] of Object.entries(picked)) if (set.size && !set.has(text(r[Number(ci)]).trim())) return false
      return !needle || r.some((c) => searchableText(c).toLowerCase().includes(needle))
    })
  }, [rows, q, picked])

  const toggle = (ci: number, v: string) =>
    setPicked((p) => {
      const s = new Set(p[ci] || [])
      if (s.has(v)) s.delete(v)
      else s.add(v)
      return { ...p, [ci]: s }
    })

  const exportCsv = () => {
    const toAbs = (url: string) => {
      try {
        return typeof location !== 'undefined' ? new URL(url, location.href).href : url
      } catch {
        return url
      }
    }
    const formatCell = (c: Cell) => {
      const links = cellLinks(c)
      if (links.length) return links.map((l) => (l.text && l.text !== l.url ? `${l.text} (${toAbs(l.url)})` : toAbs(l.url))).join(' | ')
      const base = c && typeof c === 'object' && c.url ? `${text(c)} (${toAbs(c.url)})` : text(c)
      const badges = cellBadges(c).map((b) => b.label)
      return badges.length ? `${base} [${badges.join(', ')}]` : base
    }
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const lines = [columns.map((c) => esc(c.label)), ...filtered.map((r) => columns.map((_, i) => esc(formatCell(r[i]))))]
    const blob = new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'table'}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const renderCellLink = (label: string, rawUrl: string) => {
    const ext = /^https?:|\.pdf$/i.test(rawUrl)
    return (
      <a href={rawUrl} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {label || rawUrl}
        {ext ? <><ExtIcon /><span className="sr"> (opens in new tab)</span></> : null}
      </a>
    )
  }

  const renderBadges = (c: Cell) => {
    const badges = cellBadges(c)
    if (!badges.length) return null
    return (
      <span className="dt-badges">
        {badges.map((b, i) => (
          <span key={i} className={`dt-badge ${b.tone === 'new' ? 'dt-badge--new' : 'dt-badge--consortium'}`}>
            {b.label}
          </span>
        ))}
      </span>
    )
  }

  const isImg = columns.map((_, i) => rows.some((r) => r[i] && typeof r[i] === 'object' && Boolean((r[i] as any).img)))
  const titleCol = isImg.findIndex((v) => !v)
  const anyPicked = Object.values(picked).some((s) => s.size)
  const pickedCount = Object.values(picked).reduce((n, s) => n + s.size, 0)
  const visible = filtered.slice(0, limit)

  const hasLeftCol = facetCols.length > 0 || Boolean(sideNav?.links?.length)
  const norm = (u: string) => u.replace(/\/+$/, '') || '/'
  const step = pageStep && pageStep >= 5 ? pageStep : pageSize * 2

  const noteText = (introNote || headMeta?.subtitle || '').trim()
  const actionLinks: QuickLink[] = []
  for (const ql of quickLinks || []) {
    if (ql?.label && ql?.url && !actionLinks.some((x) => x.url === ql.url && x.label === ql.label)) {
      actionLinks.push(ql)
    }
  }
  const hlLabel = headMeta?.link?.label?.trim()
  const hlUrl = headMeta?.link?.url?.trim()
  if (hlLabel && hlUrl && !actionLinks.some((x) => x.url === hlUrl && x.label === hlLabel)) {
    actionLinks.push({ label: hlLabel, url: hlUrl, newTab: Boolean(headMeta?.link?.newTab) })
  }
  const hasIntro = Boolean(headMeta?.title || noteText || actionLinks.length)

  return (
    <div className={'st' + (filtersOpen ? ' is-f' : '') + (band === 'tint' ? ' st--tint' : '')}>
      {hasIntro ? (
        <div className="dt-intro">
          {headMeta?.title ? (
            <div className="dt-intro__head">
              <h2>
                {headMeta.title}
                {headMeta.highlight ? <span className="dt-intro__hl"> {headMeta.highlight}</span> : null}
              </h2>
            </div>
          ) : null}
          {noteText ? <p className="dt-intro__text">{noteText}</p> : null}
          {actionLinks.length ? (
            <div className="dt-intro__links">
              {actionLinks.map((lnk, idx) => {
                const ext = Boolean(lnk.newTab || /^https?:|\.pdf$/i.test(lnk.url))
                return ext ? (
                  <a key={idx} href={lnk.url} target="_blank" rel="noopener noreferrer" className="dt-qlink">
                    <span>{lnk.label}</span>
                    <ExtIcon />
                    <span className="sr"> (opens in new tab)</span>
                  </a>
                ) : (
                  <Link key={idx} href={lnk.url} className="dt-qlink">
                    <span>{lnk.label}</span>
                  </Link>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className={hasLeftCol ? 'st-grid' : undefined}>
        {hasLeftCol ? (
          <div className="st-sidecol">
            {facetCols.length ? (
              <>
                <p className="st-refine">Refine {filtered.length} results:</p>
                <aside className="st-side" id={`${title}-filters`.replace(/[^\w-]+/g, '-')} aria-label="Filters">
                  {facets.map(([ci, counts]) => (
                    <Facet key={ci} col={columns[ci].label} counts={counts} picked={picked[ci] || new Set()} onToggle={(v) => toggle(ci, v)} />
                  ))}
                </aside>
              </>
            ) : null}
            {sideNav?.links?.length ? (
              <aside className="du-sidecard du-sidecard--inline" aria-label={sideNav.heading}>
                <h2>{sideNav.heading}</h2>
                <ul>
                  {sideNav.links.map((l, i) => {
                    const active = norm(l.url) === norm(sideNav.currentPath)
                    const ext = /^https?:\/\//i.test(l.url)
                    return (
                      <li key={i}>
                        {ext ? (
                          <a href={l.url} target="_blank" rel="noopener noreferrer" className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                            {l.label}
                          </a>
                        ) : (
                          <Link href={l.url} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                            {l.label}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </aside>
            ) : null}
          </div>
        ) : null}
        <div className="st-main">
          <div className="st-bar">
            {searchable ? (
              <input
                className="st-q"
                type="search"
                placeholder={searchPlaceholder?.trim() || `Search ${noun}…`}
                value={q}
                onChange={(e) => (setQ(e.target.value), setLimit(pageSize))}
                aria-label={`Search ${noun}`}
              />
            ) : null}
            {facetCols.length ? (
              <button
                type="button"
                className="st-ftoggle"
                aria-expanded={filtersOpen}
                aria-controls={`${title}-filters`.replace(/[^\w-]+/g, '-')}
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                Filters{pickedCount ? ` (${pickedCount})` : ''}
              </button>
            ) : null}
            <span className="st-count" aria-live="polite">
              Showing {visible.length} of {filtered.length} {noun}
            </span>
            {exportable ? (
              <button type="button" className="st-export" onClick={exportCsv}>
                {exportLabel?.trim() || 'Export CSV'}
              </button>
            ) : null}
          </div>
          {anyPicked ? (
            <div className="st-chips">
              {Object.entries(picked).flatMap(([ci, set]) =>
                [...set].map((v) => (
                  <button key={`${ci}-${v}`} type="button" className="st-chip" aria-label={`Remove ${v}`} onClick={() => toggle(Number(ci), v)}>
                    {v} ×
                  </button>
                )),
              )}
              {pickedCount > 1 ? (
                <button type="button" className="st-chip clear" onClick={() => setPicked({})}>
                  Clear all
                </button>
              ) : null}
            </div>
          ) : null}
          <table className="st-table">
            <thead>
              <tr>
                {columns.map((c, i) => (
                  <th key={i} scope="col" className={isImg[i] ? 'dt-img' : undefined}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r, ri) => (
                <tr key={ri}>
                  {columns.map((_, ci) => {
                    const c = r[ci]
                    const label = columns[ci].label
                    if (isImg[ci]) return <td key={ci} className="dt-img" data-label={label}>{c && typeof c === 'object' && c.img ? <img src={c.img} alt={c.text || ''} loading="lazy" /> : null}</td>
                    const links = cellLinks(c)
                    if (links.length) {
                      return (
                        <td key={ci} className={ci === titleCol ? 'dt-title' : links.every((l) => /^[-–—]?$/.test((l.text || '').trim())) ? 'dt-nil' : undefined} data-label={label}>
                          <div className="dt-links">
                            {links.map((l, li) => (
                              <span key={li}>{renderCellLink(l.text || l.url, l.url)}</span>
                            ))}
                          </div>
                          {renderBadges(c)}
                        </td>
                      )
                    }
                    if (c && typeof c === 'object' && c.url) {
                      return (
                        <td key={ci} className={ci === titleCol ? 'dt-title' : /^[-–—]$/.test(String(c.text || '').trim()) ? 'dt-nil' : undefined} data-label={label}>
                          {renderCellLink(c.text || c.url, c.url)}
                          {renderBadges(c)}
                        </td>
                      )
                    }
                    return (
                      <td
                        key={ci}
                        className={
                          ci === 0
                            ? 'dt-title dt-title--plain'
                            : /^[-–—]?$/.test(text(c).trim()) // empty or a placeholder dash: phones leave it out
                              ? 'dt-nil'
                              : text(c).trim() === text(r[ci - 1]).trim()
                                ? 'dt-dup' // same as the column before (e.g. Department and Category): phones show it once
                                : undefined
                        }
                        data-label={label}
                      >
                        {text(c) || '—'}
                        {renderBadges(c)}
                      </td>
                    )
                  })}
                </tr>
              ))}
              {!visible.length ? (
                <tr>
                  <td colSpan={columns.length} className="st-none">
                    {emptyMessage?.trim() || `No ${noun} match your search.`}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
          {filtered.length > limit ? (
            <button type="button" className="st-load" onClick={() => setLimit(limit + step)}>
              Show more ({filtered.length - limit} remaining)
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
