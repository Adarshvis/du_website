'use client'
/**
 * Template 5 data table: search, sidebar facet filters (columns flagged `filter`), live counter,
 * CSV export of the filtered rows and "Show more" paging. Markup styled by `.dt*` in du.css.
 */
import React, { useMemo, useState } from 'react'

export type Cell = string | number | null | { text?: string; url?: string; img?: string }
type Col = { label: string; filter?: boolean }

const text = (c: Cell) => (c == null ? '' : typeof c === 'object' ? c.text || '' : String(c))
const FACET_PREVIEW = 6

function Facet({ col, counts, picked, onToggle }: { col: string; counts: [string, number][]; picked: Set<string>; onToggle: (v: string) => void }) {
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const list = counts.filter(([v]) => !q || v.toLowerCase().includes(q.toLowerCase()))
  const shown = all || q ? list : list.slice(0, FACET_PREVIEW)
  return (
    <fieldset className="dt-facet">
      <legend>{col}</legend>
      {counts.length > 10 ? (
        <input className="dt-facet__search" type="search" placeholder={`Search ${col.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search ${col}`} />
      ) : null}
      <ul>
        {shown.map(([v, n]) => (
          <li key={v}>
            <label>
              <input type="checkbox" checked={picked.has(v)} onChange={() => onToggle(v)} />
              <span>{v}</span>
              <small>{n}</small>
            </label>
          </li>
        ))}
      </ul>
      {!q && list.length > FACET_PREVIEW ? (
        <button type="button" className="dt-facet__more" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all (${list.length})`}
        </button>
      ) : null}
    </fieldset>
  )
}

export function DuDataTable({ columns, rows, searchable = true, exportable = true, pageSize = 25, noun = 'entries', title = 'table' }: { columns: Col[]; rows: Cell[][]; searchable?: boolean; exportable?: boolean; pageSize?: number; noun?: string; title?: string }) {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const [picked, setPicked] = useState<Record<number, Set<string>>>({})
  const facetCols = columns.map((c, i) => (c.filter ? i : -1)).filter((i) => i >= 0)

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
      return !needle || r.some((c) => text(c).toLowerCase().includes(needle))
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
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const lines = [columns.map((c) => esc(c.label)), ...filtered.map((r) => columns.map((_, i) => esc(typeof r[i] === 'object' && r[i] && (r[i] as any).url ? `${text(r[i])} (${new URL((r[i] as any).url, location.href).href})` : text(r[i]))))]
    const blob = new Blob(['﻿' + lines.map((l) => l.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'table'}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const isImg = columns.map((_, i) => rows.some((r) => r[i] && typeof r[i] === 'object' && Boolean((r[i] as any).img)))
  const titleCol = isImg.findIndex((v) => !v)
  const anyPicked = Object.values(picked).some((s) => s.size)
  const visible = filtered.slice(0, limit)

  return (
    <div className={facetCols.length ? 'dt dt--facets' : 'dt'}>
      {facetCols.length ? (
        <aside className="dt-side" aria-label="Filters">
          {facets.map(([ci, counts]) => (
            <Facet key={ci} col={columns[ci].label} counts={counts} picked={picked[ci] || new Set()} onToggle={(v) => toggle(ci, v)} />
          ))}
          {anyPicked ? (
            <button type="button" className="dt-facet__more" onClick={() => setPicked({})}>
              Clear filters
            </button>
          ) : null}
        </aside>
      ) : null}
      <div className="dt-main">
        {searchable || exportable ? (
          <div className="dt-bar">
            {searchable ? (
              <input className="dt-search" type="search" placeholder={`Search ${noun}…`} value={q} onChange={(e) => (setQ(e.target.value), setLimit(pageSize))} aria-label={`Search ${noun}`} />
            ) : null}
            <p className="dt-count" aria-live="polite">
              Showing {visible.length} of {filtered.length} {noun}
            </p>
            {exportable ? (
              <button type="button" className="dt-export" onClick={exportCsv}>
                Export <span>{filtered.length}</span>
              </button>
            ) : null}
          </div>
        ) : null}
        <div className="dt-scroll">
          <table className="dt-table">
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
                    if (isImg[ci]) return <td key={ci} className="dt-img">{c && typeof c === 'object' && c.img ? <img src={c.img} alt={c.text || ''} loading="lazy" /> : null}</td>
                    if (c && typeof c === 'object' && c.url) {
                      const ext = /^https?:|\.pdf$/i.test(c.url)
                      return (
                        <td key={ci} className={ci === titleCol ? 'dt-title' : undefined}>
                          <a href={c.url} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                            {c.text || c.url}
                            {ext ? <span className="dt-ext" aria-label=" (opens in new tab)">↗</span> : null}
                          </a>
                        </td>
                      )
                    }
                    return <td key={ci} className={ci === 0 ? 'dt-title dt-title--plain' : undefined}>{text(c) || '—'}</td>
                  })}
                </tr>
              ))}
              {!visible.length ? (
                <tr>
                  <td colSpan={columns.length} className="dt-empty">
                    No {noun} match your search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {filtered.length > limit ? (
          <button type="button" className="btn btn--outline dt-more" onClick={() => setLimit(limit + pageSize * 2)}>
            Show more ({filtered.length - limit} remaining)
          </button>
        ) : null}
      </div>
    </div>
  )
}
