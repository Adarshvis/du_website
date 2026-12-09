'use client'
/**
 * Visual Payload Admin editor for `duTable.rows`.
 * Replaces the raw JSON code block across every Template 5 table page (`e-resources-a-z`,
 * all Tenders pages, directories, etc.) with structured form inputs, pagination, search,
 * badges, multi-link cells, and image cells while persisting the standard `Cell[][]` JSON.
 */
import React, { useMemo, useState } from 'react'
import { FieldDescription, FieldError, FieldLabel, useField, useFormFields } from '@payloadcms/ui'

type CellBadge = { label: string; tone?: 'new' | 'consortium' }
type CellLink = { text: string; url: string }
type CellObj = { text?: string; url?: string; img?: string; badges?: CellBadge[]; links?: CellLink[] }
type Cell = string | number | null | undefined | CellObj
type CellMode = 'link' | 'multi' | 'image'

const cellModeOf = (c: Cell): CellMode => {
  if (c && typeof c === 'object') {
    if ('img' in c) return 'image'
    if (Array.isArray(c.links)) return 'multi'
  }
  return 'link'
}

const cellTextOf = (c: Cell): string => {
  if (c == null) return ''
  if (typeof c !== 'object') return String(c)
  if (Array.isArray(c.links)) return c.links.map((l) => `${l.text || ''} ${l.url || ''}`).join(' ')
  return [c.text || '', c.url || '', c.img || '', ...(c.badges || []).map((b) => b.label || '')].join(' ')
}

const cleanBadge = (b: CellBadge): CellBadge => ({
  label: (b.label || '').trim(),
  tone: b.tone === 'new' ? 'new' : 'consortium',
})

function buildNormalizedLinkCell(text: string, url: string, badges: CellBadge[]): Cell {
  const cleanBadges = badges.map(cleanBadge).filter((b) => b.label)
  const cleanUrl = url.trim()
  if (!cleanUrl && !cleanBadges.length) return text
  const out: CellObj = { text }
  if (cleanUrl) out.url = cleanUrl
  if (cleanBadges.length) out.badges = cleanBadges
  return out
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  minWidth: 0,
  height: 36,
  padding: '0 10px',
  borderRadius: 4,
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-input-bg)',
  color: 'var(--theme-elevation-800)',
  font: 'inherit',
  fontSize: 13,
  boxSizing: 'border-box',
}

const miniBtnStyle: React.CSSProperties = {
  height: 28,
  padding: '0 8px',
  borderRadius: 4,
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-elevation-100)',
  color: 'var(--theme-elevation-800)',
  font: 'inherit',
  fontSize: 12,
  cursor: 'pointer',
}

function CellEditor({
  cell,
  colLabel,
  readOnly,
  onChange,
}: {
  cell: Cell
  colLabel: string
  readOnly?: boolean
  onChange: (next: Cell) => void
}) {
  const mode = cellModeOf(cell)
  const obj: CellObj = cell && typeof cell === 'object' ? cell : { text: cell == null ? '' : String(cell) }
  const badges = Array.isArray(obj.badges) ? obj.badges : []
  const links = Array.isArray(obj.links) ? obj.links : []
  const [showBadgeAdd, setShowBadgeAdd] = useState(false)
  const [customBadgeLabel, setCustomBadgeLabel] = useState('')
  const [customBadgeTone, setCustomBadgeTone] = useState<'new' | 'consortium'>('consortium')

  const switchMode = (nextMode: CellMode) => {
    if (nextMode === mode || readOnly) return
    if (nextMode === 'image') {
      onChange({ img: obj.img || obj.url || '', text: obj.text || '' })
    } else if (nextMode === 'multi') {
      const seedLinks = links.length
        ? links
        : obj.url || obj.text
          ? [{ text: obj.text || obj.url || '', url: obj.url || '' }]
          : [{ text: '', url: '' }]
      onChange({ links: seedLinks, ...(badges.length ? { badges } : {}) })
    } else {
      const first = links[0]
      onChange(buildNormalizedLinkCell(obj.text ?? first?.text ?? '', obj.url ?? first?.url ?? '', badges))
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: 10,
        borderRadius: 5,
        border: '1px solid var(--theme-elevation-150)',
        background: 'var(--theme-elevation-50)',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--theme-elevation-700)' }}>{colLabel}</span>
        {!readOnly && (
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <select
              aria-label={`${colLabel} cell type`}
              value={mode}
              onChange={(e) => switchMode(e.target.value as CellMode)}
              style={{
                height: 24,
                padding: '0 6px',
                borderRadius: 4,
                border: '1px solid var(--theme-elevation-200)',
                background: 'var(--theme-input-bg)',
                color: 'var(--theme-elevation-700)',
                fontSize: 11,
              }}
            >
              <option value="link">Text / Link</option>
              <option value="multi">Multi-Link</option>
              <option value="image">Image</option>
            </select>
            {mode === 'link' && (
              <button
                type="button"
                onClick={() => setShowBadgeAdd((s) => !s)}
                style={{ ...miniBtnStyle, height: 24, padding: '0 6px', fontSize: 11 }}
                title="Add status or consortium badge"
              >
                + Badge
              </button>
            )}
          </div>
        )}
      </div>

      {mode === 'image' && (
        <>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {obj.img ? (
              <img
                src={obj.img}
                alt={obj.text || ''}
                style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--theme-elevation-200)', flex: 'none' }}
              />
            ) : null}
            <input
              type="text"
              value={obj.img || ''}
              disabled={readOnly}
              placeholder="Image URL (/media-du/...)"
              aria-label={`${colLabel} image URL`}
              onChange={(e) => onChange({ img: e.target.value, text: obj.text || '' })}
              style={inputStyle}
            />
          </div>
          <input
            type="text"
            value={obj.text || ''}
            disabled={readOnly}
            placeholder="Image alt / caption"
            aria-label={`${colLabel} image alt`}
            onChange={(e) => onChange({ img: obj.img || '', text: e.target.value })}
            style={inputStyle}
          />
        </>
      )}

      {mode === 'multi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {links.map((lk, li) => (
            <div key={li} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr) auto', gap: 4, alignItems: 'center' }}>
              <input
                type="text"
                value={lk.text || ''}
                disabled={readOnly}
                placeholder="Link label"
                aria-label={`${colLabel} link ${li + 1} label`}
                onChange={(e) => {
                  const next = links.map((x, idx) => (idx === li ? { ...x, text: e.target.value } : x))
                  onChange({ links: next, ...(badges.length ? { badges } : {}) })
                }}
                style={inputStyle}
              />
              <input
                type="text"
                value={lk.url || ''}
                disabled={readOnly}
                placeholder="https://..."
                aria-label={`${colLabel} link ${li + 1} URL`}
                onChange={(e) => {
                  const next = links.map((x, idx) => (idx === li ? { ...x, url: e.target.value } : x))
                  onChange({ links: next, ...(badges.length ? { badges } : {}) })
                }}
                style={inputStyle}
              />
              {!readOnly && links.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove link ${li + 1}`}
                  onClick={() => onChange({ links: links.filter((_, idx) => idx !== li), ...(badges.length ? { badges } : {}) })}
                  style={{ ...miniBtnStyle, height: 36 }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {!readOnly && (
            <button
              type="button"
              onClick={() => onChange({ links: [...links, { text: '', url: '' }], ...(badges.length ? { badges } : {}) })}
              style={{ ...miniBtnStyle, alignSelf: 'flex-start' }}
            >
              + Add Link
            </button>
          )}
        </div>
      )}

      {mode === 'link' && (
        <>
          <input
            type="text"
            value={obj.text ?? ''}
            disabled={readOnly}
            placeholder="Text / display label"
            aria-label={`${colLabel} text`}
            onChange={(e) => onChange(buildNormalizedLinkCell(e.target.value, obj.url || '', badges))}
            style={inputStyle}
          />
          <input
            type="text"
            value={obj.url || ''}
            disabled={readOnly}
            placeholder="URL (optional, e.g. https://... or /path.pdf)"
            aria-label={`${colLabel} URL`}
            onChange={(e) => onChange(buildNormalizedLinkCell(obj.text ?? '', e.target.value, badges))}
            style={{ ...inputStyle, height: 32, fontSize: 12 }}
          />
        </>
      )}

      {(badges.length > 0 || showBadgeAdd) && mode === 'link' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2, paddingTop: 6, borderTop: '1px dashed var(--theme-elevation-150)' }}>
          {badges.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {badges.map((b, bi) => (
                <span
                  key={bi}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                    background: b.tone === 'new' ? '#fef3c7' : '#dcfce7',
                    color: b.tone === 'new' ? '#92400e' : '#14532d',
                  }}
                >
                  {b.label}
                  {!readOnly && (
                    <button
                      type="button"
                      aria-label={`Remove ${b.label} badge`}
                      onClick={() => onChange(buildNormalizedLinkCell(obj.text ?? '', obj.url || '', badges.filter((_, idx) => idx !== bi)))}
                      style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0, fontWeight: 700 }}
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}
          {showBadgeAdd && !readOnly && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  style={{ ...miniBtnStyle, fontSize: 11 }}
                  onClick={() => {
                    onChange(buildNormalizedLinkCell(obj.text ?? '', obj.url || '', [...badges, { label: 'New', tone: 'new' }]))
                    setShowBadgeAdd(false)
                  }}
                >
                  + New
                </button>
                <button
                  type="button"
                  style={{ ...miniBtnStyle, fontSize: 11 }}
                  onClick={() => {
                    onChange(buildNormalizedLinkCell(obj.text ?? '', obj.url || '', [...badges, { label: 'e-Shodh Sindhu', tone: 'consortium' }]))
                    setShowBadgeAdd(false)
                  }}
                >
                  + e-Shodh Sindhu
                </button>
              </div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <input
                  type="text"
                  value={customBadgeLabel}
                  placeholder="Custom badge…"
                  aria-label={`${colLabel} custom badge label`}
                  onChange={(e) => setCustomBadgeLabel(e.target.value)}
                  style={{ ...inputStyle, height: 26, fontSize: 11, flex: 1 }}
                />
                <select
                  aria-label={`${colLabel} custom badge tone`}
                  value={customBadgeTone}
                  onChange={(e) => setCustomBadgeTone(e.target.value === 'new' ? 'new' : 'consortium')}
                  style={{
                    height: 26,
                    padding: '0 4px',
                    borderRadius: 4,
                    border: '1px solid var(--theme-elevation-200)',
                    background: 'var(--theme-input-bg)',
                    color: 'var(--theme-elevation-800)',
                    fontSize: 11,
                  }}
                >
                  <option value="consortium">Green</option>
                  <option value="new">Amber</option>
                </select>
                <button
                  type="button"
                  style={{ ...miniBtnStyle, height: 26, fontSize: 11 }}
                  onClick={() => {
                    const lbl = customBadgeLabel.trim()
                    if (!lbl) return
                    onChange(buildNormalizedLinkCell(obj.text ?? '', obj.url || '', [...badges, { label: lbl, tone: customBadgeTone }]))
                    setCustomBadgeLabel('')
                    setShowBadgeAdd(false)
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function TableRowsEditor(props: any) {
  const { path, field, readOnly } = props
  const { value, setValue, showError, errorMessage } = useField<Cell[][]>({ path })
  const rows: Cell[][] = useMemo(() => (Array.isArray(value) ? value : []), [value])

  const prefix = typeof path === 'string' ? path.replace(/rows$/, '') : ''
  const columnLabels = useFormFields(([fields]) => {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`^${escaped}columns\\.(\\d+)\\.label$`)
    const found: Array<[number, string]> = []
    for (const [k, f] of Object.entries(fields || {})) {
      const m = k.match(re)
      if (m) found.push([Number(m[1]), String(f?.value || '').trim()])
    }
    found.sort((a, b) => a[0] - b[0])
    return found.map(([idx, lbl]) => lbl || `Column ${idx + 1}`)
  })

  const colCount = Math.max(columnLabels.length, ...rows.map((r) => (Array.isArray(r) ? r.length : 0)), 1)
  const headings = Array.from({ length: colCount }, (_, i) => columnLabels[i] || `Column ${i + 1}`)

  const [query, setQuery] = useState('')
  const [pageSize, setPageSize] = useState(15)
  const [page, setPage] = useState(1)

  const indexedRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const mapped = rows.map((row, origIdx) => ({ row: Array.isArray(row) ? row : [], origIdx }))
    if (!q) return mapped
    return mapped.filter(({ row }) => row.some((c) => cellTextOf(c).toLowerCase().includes(q)))
  }, [rows, query])

  const totalPages = Math.max(1, Math.ceil(indexedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const pageItems = indexedRows.slice(start, start + pageSize)

  const commit = (next: Cell[][]) => setValue(next)

  const addRow = (position: 'top' | 'bottom') => {
    if (readOnly) return
    const emptyRow: Cell[] = headings.map(() => '')
    const next = position === 'top' ? [emptyRow, ...rows] : [...rows, emptyRow]
    commit(next)
    setQuery('')
    setPage(position === 'top' ? 1 : Math.max(1, Math.ceil(next.length / pageSize)))
  }

  const updateCell = (origIdx: number, colIdx: number, nextCell: Cell) => {
    if (readOnly) return
    const next = rows.map((r, ri) => {
      if (ri !== origIdx) return r
      const padded: Cell[] = Array.from({ length: colCount }, (_, ci) => (Array.isArray(r) ? r[ci] ?? '' : ''))
      padded[colIdx] = nextCell
      return padded
    })
    commit(next)
  }

  const moveRow = (origIdx: number, delta: -1 | 1) => {
    if (readOnly || query.trim()) return
    const target = origIdx + delta
    if (target < 0 || target >= rows.length) return
    const next = [...rows]
    const tmp = next[origIdx]
    next[origIdx] = next[target]
    next[target] = tmp
    commit(next)
  }

  const duplicateRow = (origIdx: number) => {
    if (readOnly) return
    const cloned = JSON.parse(JSON.stringify(rows[origIdx] || []))
    const next = [...rows.slice(0, origIdx + 1), cloned, ...rows.slice(origIdx + 1)]
    commit(next)
  }

  const deleteRow = (origIdx: number) => {
    if (readOnly) return
    commit(rows.filter((_, idx) => idx !== origIdx))
  }

  const isFiltered = query.trim().length > 0

  return (
    <div className="field-type" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <FieldLabel label={field?.label} path={path} required={field?.required} />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
          padding: 10,
          borderRadius: 6,
          border: '1px solid var(--theme-elevation-150)',
          background: 'var(--theme-elevation-50)',
        }}
      >
        <input
          type="search"
          value={query}
          placeholder="Search rows by text, category, URL, or badge…"
          aria-label="Search table rows"
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
          style={{ ...inputStyle, flex: '1 1 220px', maxWidth: 340 }}
        />
        <span style={{ fontSize: 12, color: 'var(--theme-elevation-600)' }}>
          {indexedRows.length === 0
            ? `0 of ${rows.length} rows`
            : `Showing ${start + 1}–${Math.min(start + pageSize, indexedRows.length)} of ${indexedRows.length} rows${isFiltered ? ` (filtered from ${rows.length})` : ''}`}
        </span>
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value))
            setPage(1)
          }}
          style={{
            height: 36,
            padding: '0 8px',
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-200)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-elevation-800)',
            fontSize: 12,
          }}
        >
          <option value={15}>15 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>
        {!readOnly && (
          <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
            <button type="button" className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }} onClick={() => addRow('top')}>
              + Add Row (Top)
            </button>
            <button type="button" className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }} onClick={() => addRow('bottom')}>
              + Add Row (Bottom)
            </button>
          </div>
        )}
      </div>

      {pageItems.length === 0 ? (
        <div
          style={{
            padding: 24,
            textAlign: 'center',
            borderRadius: 6,
            border: '1px dashed var(--theme-elevation-200)',
            color: 'var(--theme-elevation-600)',
            fontSize: 13,
          }}
        >
          {rows.length === 0 ? 'No rows yet. Click "+ Add Row (Top)" to add your first entry.' : 'No rows match your search.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pageItems.map(({ row, origIdx }) => {
            const leadPreview = cellTextOf(row[0]).trim()
            return (
              <div
                key={origIdx}
                style={{
                  borderRadius: 6,
                  border: '1px solid var(--theme-elevation-150)',
                  background: 'var(--theme-elevation-0)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '6px 12px',
                    borderBottom: '1px solid var(--theme-elevation-100)',
                    background: 'var(--theme-elevation-50)',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--theme-elevation-700)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Row #{origIdx + 1}
                    {leadPreview ? ` · ${leadPreview.slice(0, 72)}${leadPreview.length > 72 ? '…' : ''}` : ''}
                  </span>
                  {!readOnly && (
                    <div style={{ display: 'flex', gap: 4, flex: 'none' }}>
                      <button
                        type="button"
                        disabled={isFiltered || origIdx === 0}
                        onClick={() => moveRow(origIdx, -1)}
                        style={{ ...miniBtnStyle, opacity: isFiltered || origIdx === 0 ? 0.45 : 1 }}
                        aria-label={`Move row ${origIdx + 1} up`}
                        title={isFiltered ? 'Clear search to reorder rows' : 'Move row up'}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={isFiltered || origIdx === rows.length - 1}
                        onClick={() => moveRow(origIdx, 1)}
                        style={{ ...miniBtnStyle, opacity: isFiltered || origIdx === rows.length - 1 ? 0.45 : 1 }}
                        aria-label={`Move row ${origIdx + 1} down`}
                        title={isFiltered ? 'Clear search to reorder rows' : 'Move row down'}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateRow(origIdx)}
                        style={miniBtnStyle}
                        aria-label={`Duplicate row ${origIdx + 1}`}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRow(origIdx)}
                        style={{ ...miniBtnStyle, color: 'var(--theme-error-500, #e11d48)' }}
                        aria-label={`Delete row ${origIdx + 1}`}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 10,
                    padding: 12,
                  }}
                >
                  {headings.map((colLabel, colIdx) => (
                    <CellEditor
                      key={colIdx}
                      cell={row[colIdx]}
                      colLabel={colLabel}
                      readOnly={readOnly}
                      onChange={(nextCell) => updateCell(origIdx, colIdx, nextCell)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 4 }}>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            style={{ ...miniBtnStyle, height: 32, padding: '0 12px', opacity: safePage <= 1 ? 0.45 : 1 }}
          >
            ← Previous
          </button>
          <span style={{ fontSize: 12, color: 'var(--theme-elevation-600)' }}>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            style={{ ...miniBtnStyle, height: 32, padding: '0 12px', opacity: safePage >= totalPages ? 0.45 : 1 }}
          >
            Next →
          </button>
        </div>
      )}

      <FieldError path={path} showError={showError} message={errorMessage} />
      <FieldDescription description={field?.admin?.description} path={path} />
    </div>
  )
}
