/**
 * Shared Template 2 structures: section wrapper (`sec`), section head (`head`), filters bar,
 * pagination, breadcrumb, search band. Markup follows proto-ox/DESIGN.md §4–5 exactly.
 */
import React from 'react'
import { A, Btn, Icon, arr, cx, str, tpl, type Any } from './lib'

export type SearchParams = Record<string, string | string[] | undefined>

export type Ctx = {
  /** 0-based index of the block on the page */
  index: number
  /** unique, deterministic id prefix for this block (anchor or b<n>) */
  uid: string
  searchParams: SearchParams
  /** current pathname (filter forms + pagination submit back to it) */
  path: string
  pageTitle?: string
  /** rendered inside another block (tabs / columns): no section band, only anchor, reveal and hide-on apply */
  nested?: boolean
  /** rendered inside a shared .c-prose column (consecutive nested prose blocks) */
  inProse?: boolean
  /** a nested block directly after a prose column */
  afterProse?: boolean
  /** the following top-level block continues this section (flushTop) */
  nextContinues?: boolean
  /** block slug (set by the renderer) */
  blockType?: string
  /** renders a nested block list (tabs panels, columns) — injected by OxBlocks to avoid import cycles */
  renderNested?: (blocks: Any[], uidPrefix: string) => React.ReactNode
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const hex = (v: unknown) => (typeof v === 'string' && HEX.test(v) ? v : undefined)

export const HIDE: Record<string, string> = { mobile: 'u-hide-sm-down', tablet: 'u-hide-md-down', desktop: 'u-hide-lg-up' }
export const revealOn = (sec: Any) => sec?.reveal !== false
export const rv = (on: boolean) => (on ? { 'data-reveal': '' } : {})
export const rvs = (on: boolean) => (on ? { 'data-reveal-stagger': '' } : {})

/** Custom band colours → inline custom properties (only the ones that are set). */
export function customStyle(sec: Any): React.CSSProperties | undefined {
  if (sec?.band !== 'custom') return undefined
  const s: Record<string, string> = {}
  const bg = hex(sec.bg)
  const text = hex(sec.text)
  const heading = hex(sec.heading)
  if (bg) s.backgroundColor = bg
  if (text) Object.assign(s, { color: text, '--text': text, '--text-strong': text })
  if (heading) s['--heading'] = heading
  return Object.keys(s).length ? (s as React.CSSProperties) : undefined
}

export const themeOf = (sec: Any, fallback?: 'dark' | 'light') =>
  sec?.theme === 'light' || sec?.theme === 'dark' ? sec.theme : sec?.band === 'navy' ? 'dark' : fallback

export const headingId = (head: Any, ctx: Ctx) => (head?.title ? `${ctx.uid}-title` : undefined)

/* ------------------------------------------------------------------------------------------
 * Section head (`.c-section-head`)
 * ---------------------------------------------------------------------------------------- */
export function SectionHead({ head, ctx, reveal, className }: { head: Any; ctx: Ctx; reveal: boolean; className?: string }) {
  const title = str(head?.title)
  if (!title) return null
  const id = headingId(head, ctx)
  if (head.srOnly) {
    return (
      <h2 className="u-sr-only" id={id}>
        {title}
      </h2>
    )
  }
  const link = head.link
  const titleEl = (
    <h2 className="c-section-head__title" id={id}>
      {title}
    </h2>
  )
  return (
    <div className={cx('c-section-head', head.stretch && 'c-section-head--stretch', className)} {...rv(reveal)}>
      {head.intro ? (
        <div>
          {titleEl}
          <p className="c-section-head__intro">{head.intro}</p>
        </div>
      ) : (
        titleEl
      )}
      {link?.url && link?.label && (
        <Btn variant="secondary" href={link.url} newTab={link.newTab} label={link.label} icon={link.icon || 'chevron-right'} />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Section wrapper (`sec`): band → .s-white / .s-surface (+data-theme) / custom colours;
 * padding → .l-section--tight / u-pt-0 u-pb-0 / large; flush top; hide-on; anchor id.
 * ---------------------------------------------------------------------------------------- */
export function Section({
  sec,
  head,
  ctx,
  children,
  container = true,
  ariaLabel,
  labelledBy,
  headInside = true,
  selfAnchored,
}: {
  sec: Any
  head?: Any
  ctx: Ctx
  children: React.ReactNode
  /** wrap children (and head) in .l-container */
  container?: boolean
  ariaLabel?: string
  /** id of a heading inside the block (feature / CTA titles) for aria-labelledby */
  labelledBy?: string
  /** render the section head (inside its own l-container when container=false) */
  headInside?: boolean
  /** nested mode: the block puts sec.anchor / sec.hideOn on its own element (no wrapper div) */
  selfAnchored?: boolean
}) {
  const reveal = revealOn(sec)
  const hide = HIDE[str(sec?.hideOn)]
  const anchor = str(sec?.anchor) || undefined
  const hid = headingId(head, ctx) || labelledBy
  const headEl = headInside ? <SectionHead head={head} ctx={ctx} reveal={reveal} /> : null

  if (ctx.nested) {
    if (selfAnchored || (!anchor && !hide)) {
      return (
        <>
          {headEl}
          {children}
        </>
      )
    }
    return (
      <div id={anchor} className={hide}>
        {headEl}
        {children}
      </div>
    )
  }

  const band = str(sec?.band) || 'page'
  const theme = themeOf(sec)
  const pad = str(sec?.padding) || 'md'
  const sectionClass = cx(
    'l-section',
    pad === 'sm' && 'l-section--tight',
    pad === 'none' && 'u-pt-0 u-pb-0',
    sec?.flushTop && 'l-section--flush-top',
  )
  // flushTop continues the previous section: proto puts the next component in the SAME section with
  // .u-mt-xl, so the visible gap is --sp-xl (previous bottom padding + this top padding). Real proto
  // .l-section--flush-top sections (course / profile detail columns) keep padding-top 0.
  const continuation = Boolean(sec?.flushTop) && ctx.blockType !== 'oxColumns'
  const contTop = 'max(0px, calc(var(--sp-xl) - var(--section-pad)))'
  const sectionStyle: React.CSSProperties | undefined =
    pad === 'lg'
      ? { paddingBlock: 'var(--sp-2xl)', ...(sec?.flushTop ? { paddingTop: continuation ? contTop : 0 } : {}) }
      : continuation
        ? { paddingTop: contTop }
        : undefined
  const inner = container ? (
    <div className="l-container">
      {headEl}
      {children}
    </div>
  ) : (
    <>
      {headEl && head?.title && <div className="l-container">{headEl}</div>}
      {children}
    </>
  )
  const labelProps = hid ? { 'aria-labelledby': hid } : ariaLabel ? { 'aria-label': ariaLabel } : {}
  const section = (
    <section
      className={band === 'page' ? cx(sectionClass, hide) : sectionClass}
      id={anchor}
      style={sectionStyle}
      data-theme={band === 'page' ? theme : undefined}
      {...labelProps}
    >
      {inner}
    </section>
  )
  if (band === 'page') return section
  const bandClass = band === 'white' ? 's-white' : band === 'custom' ? (customStyle(sec)?.backgroundColor ? undefined : 's-surface') : 's-surface'
  return (
    <div className={cx(bandClass, hide)} data-theme={theme} style={customStyle(sec)}>
      {section}
    </div>
  )
}

/** Attributes for blocks that are not wrapped in a section (heroes): id, hide-on, theme, colours. */
export function rootAttrs(sec: Any, fallbackTheme: 'dark' | 'light' = 'dark') {
  const style: Record<string, string> = {}
  const bg = hex(sec?.bg)
  const text = hex(sec?.text)
  const heading = hex(sec?.heading)
  if (sec?.band === 'custom') {
    if (bg) style['--surface'] = bg
    if (text) Object.assign(style, { '--text': text, '--text-strong': text })
    if (heading) style['--heading'] = heading
  }
  return {
    id: str(sec?.anchor) || undefined,
    hideClass: HIDE[str(sec?.hideOn)],
    theme: themeOf(sec, fallbackTheme),
    style: Object.keys(style).length ? (style as React.CSSProperties) : undefined,
  }
}

/* ------------------------------------------------------------------------------------------
 * Query helpers
 * ---------------------------------------------------------------------------------------- */
export const qAll = (sp: SearchParams, k: string): string[] => {
  const v = sp?.[k]
  return (Array.isArray(v) ? v : v != null ? [v] : []).filter((x) => x !== '')
}
export const q1 = (sp: SearchParams, k: string) => qAll(sp, k)[0] || ''

export function hrefWith(path: string, sp: SearchParams, set: Record<string, string | null>, hash?: string) {
  const u = new URLSearchParams()
  for (const [k, v] of Object.entries(sp || {})) {
    if (k in set) continue
    for (const x of Array.isArray(v) ? v : v != null ? [v] : []) u.append(k, x)
  }
  for (const [k, v] of Object.entries(set)) if (v != null && v !== '') u.set(k, v)
  const qs = u.toString()
  return `${path}${qs ? `?${qs}` : ''}${hash ? `#${hash}` : ''}`
}

/* ------------------------------------------------------------------------------------------
 * Filters bar (`.c-filters`)
 * ---------------------------------------------------------------------------------------- */
export type FilterState = { submitted: boolean; keyword: string; selected: Record<string, string[]>; sort: string; active: boolean }

export function filterState(filters: Any, sp: SearchParams): FilterState {
  const kp = str(filters?.keywordParam) || 'q'
  const submitted = sp?.[kp] !== undefined
  const selected: Record<string, string[]> = {}
  for (const dd of arr(filters?.dropdowns)) {
    const p = str(dd.param)
    if (!p) continue
    selected[p] = submitted ? qAll(sp, p) : arr(dd.options).filter((o: Any) => o.checked).map((o: Any) => str(o.value))
  }
  const sort = q1(sp, str(filters?.sortParam) || 'sort')
  return {
    submitted,
    keyword: q1(sp, kp),
    selected,
    sort,
    active: Boolean(filters?.enabled),
  }
}

export function Filters({ filters, ctx, count, state, hash }: { filters: Any; ctx: Ctx; count: number; state: FilterState; hash?: string }) {
  if (!filters?.enabled) return null
  const uid = ctx.uid
  const kp = str(filters.keywordParam) || 'q'
  const sortP = str(filters.sortParam) || 'sort'
  const h = hash ? `#${hash}` : ''
  const chips: { id: string; label: string }[] = []
  return (
    <form className="c-filters" role="search" aria-label={filters.ariaLabel || 'Filter results'} action={`${ctx.path}${h}`} method="get">
      <div className="c-filters__bar">
        <div className="c-filters__search">
          <label className="u-sr-only" htmlFor={`${uid}-q`}>
            {filters.keywordLabel || filters.keywordPlaceholder || 'Search by keyword'}
          </label>
          <input
            className="c-input"
            type="search"
            id={`${uid}-q`}
            name={kp}
            placeholder={filters.keywordPlaceholder || 'Search by keyword'}
            defaultValue={state.keyword || undefined}
          />
          <button className="c-btn c-btn--primary" type="submit">
            {filters.submitLabel || 'Search'} <Icon name="search" />
          </button>
        </div>
        {arr(filters.dropdowns).map((dd: Any, i) => {
          const pid = `${uid}-dd-${i + 1}`
          const sel = state.selected[str(dd.param)] || []
          return (
            <div className="c-dropdown" data-dropdown="" key={dd.id || i}>
              <button className="c-dropdown__trigger" type="button" aria-controls={pid}>
                {dd.label} <span className="c-dropdown__count">{sel.length ? sel.length : ''}</span>
                <Icon name="chevron-down" className="c-dropdown__chevron" />
              </button>
              <div className="c-dropdown__panel" id={pid}>
                <fieldset>
                  <legend className="u-sr-only">{dd.legend || dd.label}</legend>
                  {arr(dd.options).map((o: Any, j) => {
                    const oid = `${pid}-${j + 1}`
                    const on = sel.includes(str(o.value))
                    if (on) chips.push({ id: oid, label: o.label })
                    return (
                      <label className="c-dropdown__option" key={o.id || j}>
                        <input type="checkbox" id={oid} name={dd.param} value={o.value} defaultChecked={on} /> {o.label}
                      </label>
                    )
                  })}
                </fieldset>
              </div>
            </div>
          )
        })}
        {arr(filters.sortOptions).length > 0 && (
          <div className="c-field">
            <label className="u-sr-only" htmlFor={`${uid}-sort`}>
              {filters.sortLabel || 'Sort by'}
            </label>
            <select className="c-select" id={`${uid}-sort`} name={sortP} defaultValue={state.sort || undefined}>
              {arr(filters.sortOptions).map((o: Any, i) => (
                <option key={o.id || i} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {(count >= 0 || chips.length > 0) && (
      <div className="c-filters__active">
        {count >= 0 && filters.countText !== '' && (
          <span className="c-filters__count" role="status">
            {tpl(str(filters.countText) || '{count} results', { count: count.toLocaleString('en-GB') })}
          </span>
        )}
        {chips.map((c) => (
          <span className="c-chip" data-for={c.id} key={c.id}>
            {c.label}{' '}
            <button type="button" aria-label={`Remove filter: ${c.label}`}>
              <Icon name="close" />
            </button>
          </span>
        ))}
        <a className="c-filters__clear u-ul--on u-ul" href={`${ctx.path}?${encodeURIComponent(kp)}=${h}`}>
          {filters.clearLabel || 'Clear all'}
        </a>
      </div>
      )}
    </form>
  )
}

/** Applies keyword / dropdown / sort state to a list of normalised items. */
export function applyFilters<T extends { title?: string; text?: string; facets?: Record<string, string[]>; date?: string }>(
  items: T[],
  state: FilterState,
  opts: { liveFacets?: boolean } = {},
): T[] {
  if (!state.active) return items
  let out = items
  const kw = state.keyword.trim().toLowerCase()
  if (kw) out = out.filter((i) => `${i.title || ''} ${i.text || ''} ${Object.values(i.facets || {}).flat().join(' ')}`.toLowerCase().includes(kw))
  if (opts.liveFacets !== false) {
    for (const [param, values] of Object.entries(state.selected)) {
      if (!values.length) continue
      const vs = values.map((v) => v.toLowerCase())
      out = out.filter((i) => {
        const f = i.facets?.[param]
        // Items that do not describe this facet at all are not excluded (static/manual lists).
        if (!f) return true
        return f.some((x) => vs.includes(x.toLowerCase()))
      })
    }
  }
  const s = state.sort
  if (s === 'oldest') out = [...out].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
  else if (s === 'newest') out = [...out].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
  else if (s === 'az') out = [...out].sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')))
  else if (s === 'za') out = [...out].sort((a, b) => String(b.title || '').localeCompare(String(a.title || '')))
  else if (s === 'soonest') out = [...out].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
  return out
}

/* ------------------------------------------------------------------------------------------
 * Pagination (`.c-pagination`)
 * ---------------------------------------------------------------------------------------- */
export type PagerState = { enabled: boolean; size: number; page: number; param: string }

export function pagerState(pager: Any, sp: SearchParams, fallbackSize: number): PagerState {
  const param = str(pager?.param) || 'page'
  const size = Math.max(1, Number(pager?.pageSize) || fallbackSize)
  const page = Math.max(1, parseInt(q1(sp, param), 10) || 1)
  return { enabled: Boolean(pager?.enabled), size, page, param }
}

export function paginate<T>(items: T[], st: PagerState): T[] {
  if (!st.enabled) return items
  const pages = Math.max(1, Math.ceil(items.length / st.size))
  const p = Math.min(st.page, pages)
  return items.slice((p - 1) * st.size, p * st.size)
}

export function Pagination({ pager, st, total, ctx, hash }: { pager: Any; st: PagerState; total: number; ctx: Ctx; hash?: string }) {
  if (!st.enabled) return null
  const pages = Math.max(1, Math.ceil(total / st.size))
  const cur = Math.min(st.page, pages)
  const href = (n: number) => hrefWith(ctx.path, ctx.searchParams, { [st.param]: n > 1 ? String(n) : null }, hash)
  const show = (n: number) => n === 1 || n === pages || Math.abs(n - cur) <= 1 || (cur <= 2 && n <= 3) || (cur >= pages - 1 && n >= pages - 2)
  const nums: (number | 'gap')[] = []
  for (let n = 1; n <= pages; n++) {
    if (show(n)) nums.push(n)
    else if (nums[nums.length - 1] !== 'gap') nums.push('gap')
  }
  const from = total ? (cur - 1) * st.size + 1 : 0
  const to = Math.min(total, cur * st.size)
  const summary = str(pager?.summary)
  return (
    <nav className="c-pagination" aria-label={pager?.ariaLabel || 'Pagination'}>
      <ul className="c-pagination__list">
        <li>
          <a className="c-pagination__link" href={cur > 1 ? href(cur - 1) : href(cur)} aria-disabled={cur <= 1 ? 'true' : undefined}>
            <Icon name="chevron-left" />
            <span>{pager?.prevLabel || 'Previous'}</span>
          </a>
        </li>
        {nums.map((n, i) =>
          n === 'gap' ? (
            <li key={`g${i}`}>
              <span className="c-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            </li>
          ) : (
            <li className={cx('c-pagination__item--num', Math.abs(n - cur) <= 1 && 'is-near')} key={n}>
              <a className="c-pagination__link" href={href(n)} aria-current={n === cur ? 'page' : undefined} aria-label={`Page ${n}`}>
                {n}
              </a>
            </li>
          ),
        )}
        <li>
          <a className="c-pagination__link" href={cur < pages ? href(cur + 1) : href(cur)} aria-disabled={cur >= pages ? 'true' : undefined}>
            <span>{pager?.nextLabel || 'Next'}</span>
            <Icon name="chevron-right" />
          </a>
        </li>
      </ul>
      {summary && (
        <p className="c-pagination__summary">
          {tpl(summary, { from: from.toLocaleString('en-GB'), to: to.toLocaleString('en-GB'), total: total.toLocaleString('en-GB') })}
        </p>
      )}
    </nav>
  )
}

/* ------------------------------------------------------------------------------------------
 * Breadcrumb (`.c-breadcrumb`) — between the header and <main> on interior pages
 * ---------------------------------------------------------------------------------------- */
export function Breadcrumb({ items }: { items: { label?: string | null; url?: string | null }[] }) {
  const list = arr(items).filter((i: Any) => i?.label)
  if (!list.length) return null
  return (
    <nav className="c-breadcrumb" data-theme="dark" aria-label="Breadcrumb">
      <div className="l-container">
        <ol className="c-breadcrumb__list">
          {list.map((c: Any, i) =>
            i === list.length - 1 ? (
              <li className="c-breadcrumb__item" aria-current="page" key={i}>
                {c.label}
              </li>
            ) : (
              <li className="c-breadcrumb__item" key={i}>
                <A className="c-breadcrumb__link u-ul" href={c.url || '/'}>
                  {c.label}
                </A>
                <Icon name="chevron-right" className="c-breadcrumb__sep" />
              </li>
            ),
          )}
        </ol>
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------------------------------
 * Course / job search band (`.c-search-band`) — shared by oxHero (__after) and oxSearchBand
 * ---------------------------------------------------------------------------------------- */
export function SearchBand({ s, reveal, id, flushBottom }: { s: Any; reveal?: boolean; id?: string; flushBottom?: boolean }) {
  const p = str(s?.idPrefix) || 'course'
  const radios = arr(s?.radios)
  const anyChecked = radios.some((r: Any) => r.checked)
  return (
    <div className="l-container" id={id}>
      <div className="c-search-band" {...rv(Boolean(reveal))} style={flushBottom ? { marginBottom: 0 } : undefined}>
        <div className="c-search-band__inner">
          <div>
            <h2 className="h4 c-search-band__title">{s?.title || 'Start your journey here: search our courses now.'}</h2>
          </div>
          <div>
            <form action={s?.action || '/courses'} role="search" aria-label={s?.formLabel || 'Course search'}>
              {radios.length > 0 && (
                <fieldset className="c-radios">
                  <legend className="u-sr-only">{s?.radioLegend || 'Course type'}</legend>
                  {radios.map((r: Any, i) => {
                    const rid = `${p}-type-${str(r.value) || i + 1}`
                    return (
                      <div className="c-radio" key={r.id || i}>
                        <input
                          className="c-radio__input"
                          type="radio"
                          id={rid}
                          name={s?.radioName || 'type'}
                          value={r.value}
                          defaultChecked={anyChecked ? Boolean(r.checked) : i === 0}
                        />
                        <label className="c-radio__label" htmlFor={rid}>
                          {r.label}
                        </label>
                      </div>
                    )
                  })}
                </fieldset>
              )}
              <div className="c-search-band__row">
                <label className="u-sr-only" htmlFor={`${p}-search-q`}>
                  {s?.inputLabel || 'Search for a course'}
                </label>
                <input className="c-input" data-theme="light" type="search" id={`${p}-search-q`} name={s?.inputName || 'q'} placeholder={s?.placeholder || 'Search'} />
                <button className="c-btn c-btn--primary" type="submit">
                  {s?.buttonLabel || 'Search'} <Icon name="search" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export { A }
