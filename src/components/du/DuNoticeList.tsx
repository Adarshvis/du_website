/**
 * /news and /events: every published notice from Template 5 → Notices, newest first, in the shared data table
 * (search, Category / Year / Status filters, CSV export, "Show more"). The page route attaches the notices
 * (block.list, see src/lib/du-notices-data.ts). A link like /news?category=notifications opens with that
 * category already ticked.
 */
import React from 'react'
import { DuDataTable, type Cell } from './DuDataTable'
import { Section, str, type Any } from './lib'
import { categoryLabel } from '@/lib/du-notices'

const posted = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d).replace('Sept', 'Sep')
}

export function DuNoticeListBlock({ block, uid }: { block: Any; uid: string }) {
  const events = block?.scope === 'events'
  const list: Any[] = Array.isArray(block?.list) ? block.list : []
  const title = str(block?.title) || (events ? 'Events' : 'Notices & Updates')
  const headId = `${uid}-nl-h`
  const rows: Cell[][] = list.map((it) => {
    const badges = [...(it.isNew ? [{ label: 'New', tone: 'new' as const }] : []), ...(it.isPdf ? [{ label: 'PDF' }] : [])]
    const titleCell: Cell = it.url ? { text: it.title, url: it.url, badges } : { text: it.title, badges }
    const date = posted(it.postedOn)
    const year = date.slice(-4)
    const status = it.archived ? 'Archive' : 'Current session'
    return events ? [titleCell, date, year, status] : [titleCell, categoryLabel(it.category) || '—', date, year, status]
  })
  const columns = events
    ? [{ label: 'Title' }, { label: 'Posted on' }, { label: 'Year', filter: true }, { label: 'Status', filter: true }]
    : [{ label: 'Title' }, { label: 'Category', filter: true }, { label: 'Posted on' }, { label: 'Year', filter: true }, { label: 'Status', filter: true }]
  return (
    <Section sec={block?.sec}>
      <div className="section__head">
        <h2 id={headId}>{title}</h2>
      </div>
      {rows.length ? (
        <DuDataTable columns={columns} rows={rows} noun={events ? 'events' : 'notices'} title={title} pageSize={25} urlFilters={events ? undefined : { category: 'Category' }} />
      ) : (
        <p>No {events ? 'events' : 'notices'} have been published yet.</p>
      )}
    </Section>
  )
}
