// Server components (no 'use client'): Payload renders them above a collection list with `payload` in props.
// They list the pages the content bridge (src/lib/bridge) shares INTO this template from the others:
// slugs this template does not own, taken from the other templates in FALLBACK_ORDER — exactly the page
// the site renders for that slug. Those pages are not documents here — they are translated at render
// time — so the normal list cannot show them.
import React from 'react'
import type { Payload } from 'payload'
import { FALLBACK_ORDER, type TemplateKey } from '@/lib/bridge'

type Props = { payload: Payload }
type Row = { id: number | string; title?: string | null; slug?: string | null }
type PageColl = 'pages' | 'ox-pages' | 'ub-pages' | 'uq-pages' | 'du-pages'
type SharedRow = Row & { from: TemplateKey }

const COLLECTION: Record<TemplateKey, PageColl> = { usf: 'pages', ox: 'ox-pages', ub: 'ub-pages', unique: 'uq-pages', du: 'du-pages' }
const LABEL: Record<TemplateKey, string> = { usf: 'Template 1', ox: 'Template 2', ub: 'Template 3', unique: 'Template 4 (central)', du: 'Template 5' }

const box: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 4,
  background: 'var(--theme-elevation-50)',
  marginBottom: 'calc(var(--base) * 1)',
}
const cell: React.CSSProperties = { padding: '8px 12px', borderTop: '1px solid var(--theme-elevation-100)', verticalAlign: 'top' }
const muted: React.CSSProperties = { color: 'var(--theme-elevation-500)' }

/**
 * Pages `into` shows through the bridge: for each source template in FALLBACK_ORDER[into] order, the
 * slugs it has that neither `into` nor an earlier source has (the first source with a slug wins, as
 * in resolvePage).
 */
async function sharedPages(payload: Payload, into: TemplateKey): Promise<SharedRow[]> {
  const order = FALLBACK_ORDER[into] || []
  const find = (collection: PageColl, select: Record<string, true>) =>
    payload.find({ collection, limit: 1000, depth: 0, sort: 'slug', select, pagination: false } as any).then((r) => r.docs as Row[])
  const [own, ...sources] = await Promise.all([
    find(COLLECTION[into], { slug: true }),
    ...order.map((from) => find(COLLECTION[from], { title: true, slug: true }).catch(() => [] as Row[])),
  ])
  const taken = new Set(own.map((d) => d.slug))
  const rows: SharedRow[] = []
  order.forEach((from, i) => {
    for (const d of sources[i]) {
      if (!d.slug || taken.has(d.slug)) continue
      taken.add(d.slug)
      rows.push({ ...d, from })
    }
  })
  return rows.sort((a, b) => String(a.slug).localeCompare(String(b.slug)))
}

async function Panel({ payload, into }: Props & { into: TemplateKey }) {
  let rows: SharedRow[] = []
  try {
    rows = await sharedPages(payload, into)
  } catch {
    return null
  }
  if (!rows.length) return null
  const intoLabel = LABEL[into]
  const intoColl = COLLECTION[into]
  const sources = (FALLBACK_ORDER[into] || []).filter((t) => rows.some((r) => r.from === t))
  const fromLabels = sources.map((t) => LABEL[t])
  const fromText = fromLabels.length > 1 ? `${fromLabels.slice(0, -1).join(', ')} and ${fromLabels[fromLabels.length - 1]}` : fromLabels[0]
  return (
    <details open style={box}>
      <summary style={{ padding: '12px 16px', cursor: 'pointer', fontWeight: 600 }}>
        {rows.length} page{rows.length === 1 ? '' : 's'} shared from {fromText}{' '}
        <span style={{ ...muted, fontWeight: 400 }}>
          — shown on the site in {intoLabel} automatically (translated into its blocks). Edit them in the template they come from; to give{' '}
          {intoLabel} its own version of a page, use “Customize” or create a page here with the same slug.
          {sources.length > 1 ? ` When several templates have a slug, ${fromLabels.join(' → ')} is the order used.` : ''}
        </span>
      </summary>
      <div style={{ maxHeight: 420, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', ...muted }}>
              <th style={cell}>Page Title</th>
              <th style={cell}>Slug</th>
              <th style={cell}>Shared from</th>
              <th style={cell}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const fromColl = COLLECTION[r.from]
              const fromLabel = LABEL[r.from]
              return (
                <tr key={`${r.from}:${String(r.id)}`}>
                  <td style={cell}>{r.title || <span style={muted}>(untitled)</span>}</td>
                  <td style={cell}>{r.slug}</td>
                  <td style={{ ...cell, whiteSpace: 'nowrap' }}>{fromLabel}</td>
                  <td style={{ ...cell, whiteSpace: 'nowrap', textAlign: 'right' }}>
                    <a
                      href={`/api/bridge/customize?slug=${encodeURIComponent(r.slug || '')}&from=${fromColl}&to=${intoColl}`}
                      style={{ fontWeight: 600, color: 'var(--theme-primary-500, #7a1c3d)' }}
                      title={`Create a dedicated ${intoLabel} version of this page with converted blocks so you can edit and redesign it here`}
                    >
                      + Customize in {intoLabel}
                    </a>
                    <span style={muted}> · </span>
                    <a href={`/du-admin/collections/${fromColl}/${r.id}`}>Edit in {fromLabel}</a>
                    <span style={muted}> · </span>
                    <a href={r.slug === 'home' ? '/' : `/${r.slug}`} target="_blank" rel="noopener noreferrer" title="Opens the live site in the currently active template (Site Settings → Site template)">
                      View on site
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </details>
  )
}

/** Above the Pages list: pages Template 1 shows from the other templates. */
export function SharedIntoUsf({ payload }: Props) {
  return <Panel payload={payload} into="usf" />
}

/** Above the Template 2 Pages list: pages Template 2 shows from the other templates. */
export function SharedIntoOx({ payload }: Props) {
  return <Panel payload={payload} into="ox" />
}

/** Above the Template 3 Pages list: pages Template 3 shows from the other templates. */
export function SharedIntoUb({ payload }: Props) {
  return <Panel payload={payload} into="ub" />
}

/** Above the Template 4 Pages list: pages Template 4 (the central hub) shows from the other templates. */
export function SharedIntoUq({ payload }: Props) {
  return <Panel payload={payload} into="unique" />
}

/** Above the Template 5 Pages list: pages Template 5 (DU redesign) shows from the other templates. */
export function SharedIntoDu({ payload }: Props) {
  return <Panel payload={payload} into="du" />
}
