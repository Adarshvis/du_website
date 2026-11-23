/** Template 3 shared render helpers. Media / links / rich text reuse the Template 2 helpers (any upload doc works). */
import React from 'react'
import { A, Img, arr, cx, mediaDoc, str, type Any } from '../ox/lib'
import { OxRich } from '../ox/OxRichText'
import { UbIcon } from './icons'

export { A, Img, arr, cx, mediaDoc, str, type Any }

export type UbCtx = {
  path: string
  title: string
  searchParams: Record<string, string | string[] | undefined>
  /** inside ubColumns: blocks drop their own .ub-wrap */
  inCol?: boolean
  uid: string
}

export const Rich = ({ data, className = 'ub-prose' }: { data: unknown; className?: string }) => <OxRich data={data} className={className} />

export function Wrap({ ctx, narrow, className, children }: { ctx: UbCtx; narrow?: boolean; className?: string; children: React.ReactNode }) {
  if (ctx.inCol) return className ? <div className={className}>{children}</div> : <>{children}</>
  return <div className={cx('ub-wrap', narrow && 'ub-wrap--narrow', className)}>{children}</div>
}

const BTN = new Set(['blue', 'green', 'red', 'outline', 'white'])
export function Btn({ l, style, className }: { l: Any; style?: string; className?: string }) {
  if (!l?.url || !l?.label) return null
  const st = BTN.has(style || l.style) ? style || l.style : 'blue'
  return (
    <A href={l.url} newTab={l.newTab} className={cx('ub-btn', `ub-btn--${st}`, className)}>
      {l.label}
    </A>
  )
}

export function Btns({ items, className, style }: { items: unknown; className?: string; style?: string }) {
  const list = arr(items).filter((b: Any) => b?.url && b?.label)
  if (!list.length) return null
  return (
    <div className={cx('ub-btns', className)}>
      {list.map((b: Any, i) => (
        <Btn key={b.id || i} l={b} style={style} />
      ))}
    </div>
  )
}

/** Chevron link list. */
export function ChevList({ items, className }: { items: unknown; className?: string }) {
  const list = arr(items).filter((l: Any) => l?.url)
  if (!list.length) return null
  return (
    <ul className={cx('ub-chev', className)}>
      {list.map((l: Any, i) => (
        <li key={l.id || i}>
          <A href={l.url} newTab={l.newTab}>
            {l.label || l.url}
          </A>
          {l.newTab && <UbIcon name="ext" className="ub-i--ext" />}
        </li>
      ))}
    </ul>
  )
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const dateParts = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  if (!d || isNaN(+d)) return null
  return { day: String(d.getUTCDate()), mon: SHORT[d.getUTCMonth()], short: `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${String(d.getUTCFullYear()).slice(2)}` }
}
export const longDate = (v: unknown) => {
  const d = v ? new Date(String(v)) : null
  return d && !isNaN(+d) ? d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : ''
}

export function DateTile({ date, big }: { date: unknown; big?: boolean }) {
  const p = dateParts(date)
  if (!p) return null
  return (
    <span className={cx('ub-date', big && 'ub-date--big')} aria-hidden="true">
      <span className="ub-date__mon">{p.mon}</span>
      <span className="ub-date__day">{p.day}</span>
    </span>
  )
}

export function Crumbs({ items }: { items: { label?: string | null; url?: string | null }[] }) {
  const list = items.filter((c) => c?.label)
  return (
    <nav className="ub-crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <A href="/">Homepage</A>
        </li>
        {list.map((c, i) => (
          <li key={i} aria-current={i === list.length - 1 ? 'page' : undefined}>
            {c.url && i < list.length - 1 ? <A href={c.url}>{c.label}</A> : c.label}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export const newsHref = (n: Any) => n?.externalUrl || `/news/${n?.slug}`
export const eventHref = (e: Any) => e?.link || `/events/${e?.slug}`
