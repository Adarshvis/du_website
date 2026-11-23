// Server components (no 'use client'): Payload renders them above a collection list with `payload` in props.
// They list the pages the content bridge (src/lib/bridge) shares INTO this template from the other one:
// slugs that exist only in the other template's collection. Those pages are not documents here — they are
// translated at render time — so the normal list cannot show them.
import React from 'react'
import type { Payload } from 'payload'

type Props = { payload: Payload }
type Row = { id: number | string; title?: string | null; slug?: string | null }

const box: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 4,
  background: 'var(--theme-elevation-50)',
  marginBottom: 'calc(var(--base) * 1)',
}
const cell: React.CSSProperties = { padding: '8px 12px', borderTop: '1px solid var(--theme-elevation-100)', verticalAlign: 'top' }
const muted: React.CSSProperties = { color: 'var(--theme-elevation-500)' }

async function sharedPages(payload: Payload, from: 'pages' | 'ox-pages', into: 'pages' | 'ox-pages') {
  const select = { title: true, slug: true }
  const [source, own] = await Promise.all([
    payload.find({ collection: from, limit: 1000, depth: 0, sort: 'slug', select, pagination: false } as any),
    payload.find({ collection: into, limit: 1000, depth: 0, select: { slug: true }, pagination: false } as any),
  ])
  const taken = new Set((own.docs as Row[]).map((d) => d.slug))
  return (source.docs as Row[]).filter((d) => d.slug && !taken.has(d.slug))
}

async function Panel({ payload, from, into, fromLabel, intoLabel }: Props & { from: 'pages' | 'ox-pages'; into: 'pages' | 'ox-pages'; fromLabel: string; intoLabel: string }) {
  let rows: Row[] = []
  try {
    rows = await sharedPages(payload, from, into)
  } catch {
    return null
  }
  if (!rows.length) return null
  return (
    <details open style={box}>
      <summary style={{ padding: '12px 16px', cursor: 'pointer', fontWeight: 600 }}>
        {rows.length} page{rows.length === 1 ? '' : 's'} shared from {fromLabel}{' '}
        <span style={{ ...muted, fontWeight: 400 }}>
          — shown on the site in {intoLabel} automatically (translated into its blocks). Edit them in {fromLabel}; to give {intoLabel} its own
          version of a page, create a page here with the same slug.
        </span>
      </summary>
      <div style={{ maxHeight: 420, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', ...muted }}>
              <th style={cell}>Page Title</th>
              <th style={cell}>Slug</th>
              <th style={cell}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td style={cell}>{r.title || <span style={muted}>(untitled)</span>}</td>
                <td style={cell}>{r.slug}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap', textAlign: 'right' }}>
                  <a
                    href={`/api/bridge/customize?slug=${encodeURIComponent(r.slug || '')}&from=${from}&to=${into}`}
                    style={{ fontWeight: 600, color: 'var(--theme-primary-500, #7a1c3d)' }}
                    title={`Create a dedicated ${intoLabel} version of this page with converted blocks so you can edit and redesign it here`}
                  >
                    + Customize in {intoLabel}
                  </a>
                  <span style={muted}> · </span>
                  <a href={`/admin/collections/${from}/${r.id}`}>Edit in {fromLabel}</a>
                  <span style={muted}> · </span>
                  <a href={r.slug === 'home' ? '/' : `/${r.slug}`} target="_blank" rel="noopener noreferrer" title="Opens the live site in the currently active template (Site Settings → Site template)">
                    View on site
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

/** Above the Template 2 Pages list: Template 1 pages that Template 2 also shows. */
export function SharedIntoOx({ payload }: Props) {
  return <Panel payload={payload} from="pages" into="ox-pages" fromLabel="Pages (Template 1)" intoLabel="Template 2" />
}

/** Above the Pages list: Template 2 pages that Template 1 also shows. */
export function SharedIntoUsf({ payload }: Props) {
  return <Panel payload={payload} from="ox-pages" into="pages" fromLabel="Template 2 Pages" intoLabel="Template 1" />
}
