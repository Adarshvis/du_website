/** Template 4 list / listing blocks: tiles, card grid, carousel, link grid, link list, news list,
 *  event list, search results, A–Z, gallery, icon/contact cards, profile. */
import React from 'react'
import { A, Badge, BtnGroup, Icon, Img, MetaList, Tags, arr, cx, mediaUrl, str, tpl, type Any } from '../lib'
import { UqRich } from '../UqRichText'
import {
  Filters,
  Pagination,
  Section,
  applyFilters,
  filterState,
  hrefWith,
  pagerState,
  paginate,
  q1,
  revealOn,
  rv,
  rvs,
  type Ctx,
} from '../parts'
import { fromEvent, fromNews, matchesCategory, type UqListItem } from '../data'
import { getUqEvents, getUqNews, uqSearch } from '@/lib/unique'
import { TilesGrid } from './heroes'
import { Notice } from './content'

type P = { block: Any; ctx: Ctx }
const isManual = (b: Any) => !b.source || b.source === 'manual'

/* ------------------------------------------------------------------------------------------
 * uqTiles
 * ---------------------------------------------------------------------------------------- */
export function UqTilesBlock({ block: b, ctx }: P) {
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <TilesGrid tiles={b.items} reveal={revealOn(b.sec)} />
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Cards (.c-card) — shared by card grids, search "people" results and detail pages
 * ---------------------------------------------------------------------------------------- */
export type CardItem = UqListItem & { role?: string; play?: boolean }

/** "Priya Gupta" → "PG" (Template 1 profile cards: initials stand in for a missing portrait). */
export const initials = (name: string) =>
  str(name)
    .replace(/^(dr|prof|professor|mr|mrs|ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((ch) => /\p{L}/u.test(ch))
    .slice(0, 2)
    .join('')
    .toUpperCase()

export function Avatar({ name, className }: { name: string; className?: string }) {
  const text = initials(name)
  return text ? (
    <span className={cx('uq-avatar', className)} aria-hidden="true">
      {text}
    </span>
  ) : null
}

export function Card({ item: c, person, mediaFit, level = 'h3' }: { item: CardItem; person?: boolean; mediaFit?: string; level?: 'h2' | 'h3' }) {
  const H = level
  const hasMedia = Boolean(mediaUrl(c.image))
  const framed = mediaFit === 'framed'
  return (
    <article className={cx('c-card', person && 'c-card--person', framed && 'c-card--framed')}>
      <div className="c-card__inner">
        {!hasMedia && person && (
          <div className="c-card__media uq-card__avatar">
            <Avatar name={c.title} />
          </div>
        )}
        {hasMedia && (
          <div className={cx('c-card__media', framed && 'c-card__media--framed')}>
            <Img media={c.image} className="c-card__img" size="card" />
            {c.play && (
              <span className="c-btn c-btn--primary c-btn--round c-card__play" aria-hidden="true">
                <Icon name="play" />
              </span>
            )}
            {arr(c.badges).length > 0 && (
              <div className="c-card__badge">
                <Badge items={c.badges} />
              </div>
            )}
          </div>
        )}
        <div className="c-card__body">
          {c.kicker && <p className="c-card__meta">{c.kicker}</p>}
          <H className="c-card__title">
            {c.url ? (
              <A className="c-card__link" href={c.url} newTab={c.newTab}>
                <span className="u-ul">{c.title}</span>
              </A>
            ) : (
              <span className="u-ul">{c.title}</span>
            )}
          </H>
          {!hasMedia && arr(c.badges).length > 0 && <Badge items={c.badges} />}
          {c.text && <p className="c-card__text">{c.text}</p>}
          <Tags tags={c.tags} />
          <MetaList rows={c.meta} />
          {c.role && <p className="c-card__role">{c.role}</p>}
        </div>
      </div>
    </article>
  )
}

export function CardGrid({
  items,
  columns,
  tight,
  rules,
  person,
  mediaFit,
  reveal,
  className,
  level,
  labelledBy,
}: {
  items: CardItem[]
  columns?: string
  tight?: boolean
  rules?: boolean
  person?: boolean
  mediaFit?: string
  reveal?: boolean
  className?: string
  level?: 'h2' | 'h3'
  labelledBy?: string
}) {
  return (
    <div
      className={cx('c-card-grid', columns === '3' && 'c-card-grid--3', columns === '2' && 'c-card-grid--2', tight && 'c-card-grid--tight', className)}
      aria-labelledby={labelledBy}
      {...rvs(Boolean(reveal))}
    >
      {items.map((c, i) => (
        <React.Fragment key={c.id ?? i}>
          {rules && i > 0 && <hr className="c-card-grid__rule" />}
          <Card item={c} person={person} mediaFit={mediaFit} level={level} />
        </React.Fragment>
      ))}
    </div>
  )
}

const manualCard = (c: Any): CardItem => ({
  id: c.id,
  title: str(c.title),
  url: str(c.url),
  newTab: Boolean(c.newTab),
  image: c.image,
  kicker: str(c.kicker),
  text: str(c.text),
  role: str(c.role),
  badges: arr(c.badges),
  tags: arr(c.tags),
  meta: arr(c.meta),
  play: Boolean(c.play),
  facets: { tag: arr(c.tags).map((t: Any) => str(t.label)), kicker: str(c.kicker) ? [str(c.kicker)] : [] },
})

/* ------------------------------------------------------------------------------------------
 * uqCardGrid
 * ---------------------------------------------------------------------------------------- */
export async function UqCardGridBlock({ block: b, ctx }: P) {
  const reveal = revealOn(b.sec)
  let items: CardItem[]
  if (b.source === 'news') items = (await getUqNews(200)).map(fromNews)
  else if (b.source === 'events') items = (await getUqEvents('upcoming', 200)).map(fromEvent).map((e) => ({ ...e, meta: [] }))
  else items = arr(b.items).map(manualCard)
  if (!isManual(b)) items = items.filter((i) => matchesCategory(i, b.category))

  const fs = filterState(b.filters, ctx.searchParams)
  items = applyFilters(items, fs)

  // A–Z letter filter (.p-az-filter)
  const az = b.azFilter || {}
  const azParam = str(az.param) || 'letter'
  const letter = q1(ctx.searchParams, azParam).toUpperCase()
  if (az.enabled && letter) items = items.filter((i) => i.title.trim().toUpperCase().startsWith(letter))

  if (!isManual(b) && !b.pager?.enabled) items = items.slice(0, Math.max(1, Number(b.limit) || 4))
  const ps = pagerState(b.pager, ctx.searchParams, 12)
  const total = items.length
  const pageItems = paginate(items, ps)
  const anchor = str(b.sec?.anchor) || undefined
  const azId = `${ctx.uid}-az-label`
  const azLetters = str(az.letters)
    ? new Set(str(az.letters).toUpperCase().split(''))
    : new Set(arr(b.items).map((c: Any) => str(c.title).trim().charAt(0).toUpperCase()))

  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <Filters filters={b.filters} ctx={ctx} count={total} state={fs} hash={anchor} />
      {az.enabled && (
        <div className="p-az-filter">
          <p className="p-az-filter__label" id={azId}>
            {az.label || 'Browse A–Z'}
          </p>
          <nav className="c-az__nav" aria-labelledby={azId}>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) =>
              azLetters.has(L) ? (
                <a
                  className="c-az__letter"
                  href={hrefWith(ctx.path, ctx.searchParams, { [azParam]: L.toLowerCase(), [ps.param]: null }, anchor)}
                  aria-current={letter === L ? 'true' : undefined}
                  key={L}
                >
                  {L}
                </a>
              ) : (
                <span className="c-az__letter is-empty" aria-hidden="true" key={L}>
                  {L}
                </span>
              ),
            )}
          </nav>
        </div>
      )}
      {pageItems.length > 0 ? (
        <CardGrid
          items={pageItems}
          columns={b.columns}
          tight={b.tight}
          rules={b.rules}
          person={b.variant === 'person'}
          mediaFit={b.mediaFit}
          reveal={reveal}
        />
      ) : (
        <p className="c-results-summary">{b.emptyText || 'No items found.'}</p>
      )}
      <Pagination pager={b.pager} st={ps} total={total} ctx={ctx} hash={anchor} />
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqCarousel (.c-carousel) — section head in its own container, carousel bleeds right
 * ---------------------------------------------------------------------------------------- */
export async function UqCarouselBlock({ block: b, ctx }: P) {
  const slides: { id?: Any; image?: Any; kicker?: string; title: string; url: string; newTab?: boolean }[] =
    b.source === 'news'
      ? (await getUqNews(Math.max(1, Number(b.limit) || 8))).map((n: Any) => {
          const i = fromNews(n)
          return { id: i.id, image: i.image, kicker: str(n.category).split(',')[0]?.trim(), title: i.title, url: i.url, newTab: i.newTab }
        })
      : arr(b.items).map((s: Any) => ({ id: s.id, image: s.image, kicker: str(s.kicker), title: str(s.title), url: str(s.url), newTab: Boolean(s.newTab) }))
  const labelId = b.head?.title ? `${ctx.uid}-title` : undefined
  const autoplay = Number(b.autoplay) || 0
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx} container={false}>
      <div
        className="c-carousel"
        data-carousel=""
        aria-roledescription="carousel"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : 'Carousel'}
        data-carousel-autoplay={autoplay > 0 ? String(autoplay) : undefined}
      >
        <div className="c-carousel__viewport">
          <ul className="c-carousel__track">
            {slides.map((s, i) => (
              <li className="c-carousel__slide" key={s.id ?? i}>
                <A className="c-carousel__card" href={s.url || '#'} newTab={s.newTab}>
                  <div className="c-carousel__media">
                    <Img media={s.image} decorative size="card" />
                    <div className="c-carousel__shade" aria-hidden="true"></div>
                    <div className="c-carousel__title">
                      {s.kicker && <span className="c-carousel__date">{s.kicker}</span>}
                      <h3 className="h5">{s.title}</h3>
                    </div>
                  </div>
                </A>
              </li>
            ))}
          </ul>
        </div>
        <div className="c-carousel__controls">
          <div className="c-carousel__dots"></div>
          <div className="c-carousel__arrows">
            <button className="c-btn c-btn--primary c-btn--round" type="button" data-carousel-prev="" aria-label={b.prevLabel || 'Previous slides'}>
              <Icon name="chevron-left" />
            </button>
            <button className="c-btn c-btn--primary c-btn--round" type="button" data-carousel-next="" aria-label={b.nextLabel || 'Next slides'}>
              <Icon name="chevron-right" />
            </button>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqLinkGrid (.c-link-grid "Pages in this section")
 * ---------------------------------------------------------------------------------------- */
export function UqLinkGridBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  const title = str(b.title)
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={title ? id : undefined}>
      <nav className="c-link-grid" aria-labelledby={title ? id : undefined} aria-label={title ? undefined : 'Links'} {...rv(revealOn(b.sec))}>
        {title && (
          <h2 className="c-link-grid__title" id={id}>
            {title}
          </h2>
        )}
        <ul className="c-link-grid__list">
          {arr(b.links).map((l: Any, i) => (
            <li key={l.id || i}>
              <A className="c-link-grid__link" href={l.url} newTab={l.newTab}>
                <span className="u-ul">{l.label}</span>
                <Icon name={l.icon || 'chevron-circle-right'} />
              </A>
            </li>
          ))}
        </ul>
      </nav>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqLinkList (.c-link-list / --rules / text links)
 * ---------------------------------------------------------------------------------------- */
export function LinkList({ b, id, extraClass }: { b: Any; id?: string; extraClass?: string }) {
  const style = str(b.style) || 'rules'
  const cols = str(b.columns)
  const title = str(b.title)
  const intro = str(b.intro)
  const ts = str(b.titleStyle) || 'h2'
  const heading = !title ? null : ts === 'h3small' ? (
    <h3 className="h5 u-heading" id={id}>
      {title}
    </h3>
  ) : ts === 'panel' ? (
    <h2 className="c-info-panel__heading" id={id}>
      {title}
    </h2>
  ) : (
    <h2 className="u-heading" id={id}>
      {title}
    </h2>
  )

  const items = arr(b.items)
  const limit = Number(b.initialCount) > 0 ? Number(b.initialCount) : 0
  const hasMoreItems = limit > 0 && items.length > limit
  const more = b.more
  const mode = b.viewMoreMode === 'expand' ? 'expand' : 'link'
  const canExpand = hasMoreItems && (mode === 'expand' || !more?.url)
  const canLinkMore = mode === 'link' && Boolean(more?.url)
  const searchable = Boolean(b.searchable) && items.length > 0
  const viewMoreLabel = str(b.viewMoreLabel) || str(more?.label) || 'View more'
  const renderedItems = hasMoreItems && !canExpand && !searchable ? items.slice(0, limit) : items
  const isDirectory = style === 'directory'
  const hasMeta = renderedItems.some((l: Any) => str(l.date) || str(l.tag) || Boolean(l.isNew))
  const searchId = `${id || 'dir'}-q`

  const inner = (
    <div
      className={cx('c-directory', isDirectory && 'c-directory--cards')}
      data-link-directory={canExpand || searchable ? '' : undefined}
      data-initial-count={hasMoreItems ? String(limit) : undefined}
      data-total={items.length}
      data-label-more={viewMoreLabel}
      data-label-less="Show less"
    >
      {(intro || heading || (canLinkMore && more?.url)) && (
        <div className="c-directory__header">
          <div>
            {intro && <p className="c-directory__kicker">{intro}</p>}
            {heading}
          </div>
          {canLinkMore && more?.url && (
            <A className="c-btn c-btn--secondary" href={more.url} newTab={more.newTab}>
              {viewMoreLabel} <Icon name={more.icon || 'chevron-right'} />
            </A>
          )}
        </div>
      )}
      {(searchable || (canExpand && items.length > limit)) && (
        <div className="c-directory__toolbar">
          {searchable && (
            <div className="c-directory__search-wrap">
              <label className="u-sr-only" htmlFor={searchId}>
                {str(b.searchPlaceholder) || 'Filter list'}
              </label>
              <Icon name="search" className="c-directory__search-icon" />
              <input
                id={searchId}
                type="search"
                className="c-input c-directory__search"
                placeholder={str(b.searchPlaceholder) || 'Type to filter…'}
                data-list-filter=""
                autoComplete="off"
              />
            </div>
          )}
          <p className="c-directory__status" data-list-status="" aria-live="polite">
            {hasMoreItems ? `Showing ${Math.min(limit, items.length)} of ${items.length}` : `${items.length} items`}
          </p>
        </div>
      )}
      <ul
        className={cx(
          'c-link-list',
          style === 'rules' && 'c-link-list--rules',
          isDirectory && 'c-link-list--directory',
          hasMeta && 'c-link-list--rich',
          cols === '2' && 'c-link-list--2',
          cols === '3' && 'c-link-list--3',
          ((title && ts === 'h2') || extraClass || searchable) && 'u-mt-sm',
        )}
        data-list-items=""
      >
        {renderedItems.map((l: Any, i) => {
          const isExtra = hasMoreItems && i >= limit
          const label = l.em && l.emInside ? (
            <span className="u-ul">
              {l.label} <em>{l.em}</em>
            </span>
          ) : (
            <span className="u-ul">{l.label}</span>
          )
          const body =
            (l.em && !l.emInside) || l.suffix ? (
              <span>
                {label}
                {l.em && !l.emInside && (
                  <>
                    {' '}
                    <em>{l.em}</em>
                  </>
                )}
                {l.suffix}
              </span>
            ) : (
              label
            )
          const date = str(l.date)
          const tag = str(l.tag)
          const isNew = Boolean(l.isNew)
          const icon = l.icon || (style === 'textLinks' ? 'chevron-circle-right' : 'chevron-right')
          return (
            <li key={l.id || i} hidden={isExtra || undefined} data-extra-item={isExtra ? '' : undefined}>
              <A className={style === 'textLinks' ? 'c-text-link' : undefined} href={l.url} newTab={l.newTab} download={l.download ? '' : undefined}>
                <span className="c-link-row__main">
                  {(date || isNew || tag) && (
                    <span className="c-link-row__meta">
                      {date && <span className="c-link-row__date">{date}</span>}
                      {isNew && <span className="c-link-row__new">New</span>}
                      {tag && <span className="c-link-row__tag">{tag}</span>}
                    </span>
                  )}
                  <span className="c-link-row__label">{body}</span>
                </span>
                <Icon name={icon} />
              </A>
            </li>
          )
        })}
      </ul>
      {(canExpand || (more?.url && more?.label && !canLinkMore)) && (
        <div className="c-directory__actions u-mt-md">
          {canExpand && (
            <button type="button" className="c-btn c-btn--secondary" data-list-expand="" aria-expanded="false">
              {`${viewMoreLabel} (${items.length - limit} more)`} <Icon name="chevron-down" />
            </button>
          )}
          {more?.url && more?.label && !canLinkMore && (
            <A className="c-text-link" href={more.url} newTab={more.newTab}>
              <span className="u-ul">{more.label}</span>
              <Icon name={more.icon || 'chevron-circle-right'} />
            </A>
          )}
        </div>
      )}
    </div>
  )
  return b.panel ? <div className="p-panel c-directory-panel">{inner}</div> : inner
}
export function UqLinkListBlock({ block: b, ctx }: P) {
  const id = b.title ? `${ctx.uid}-title` : undefined
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      {ctx.nested ? (
        // proto content page: the related-links list directly follows the .c-prose column (u-mt-sm)
        <LinkList b={b} id={id} extraClass={ctx.afterProse ? 'u-mt-sm' : undefined} />
      ) : (
        <div {...rv(revealOn(b.sec))}>
          <LinkList b={b} id={id} />
        </div>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * News rows (.c-news-list > .c-news-item)
 * ---------------------------------------------------------------------------------------- */
export function NewsList({ items, showImages = true, level = 'h3', reveal }: { items: UqListItem[]; showImages?: boolean; level?: 'h2' | 'h3'; reveal?: boolean }) {
  const H = level
  return (
    <div className="c-news-list" {...rvs(Boolean(reveal))}>
      {items.map((n, i) => (
        <article className="c-news-item" key={n.id ?? i}>
          {showImages && mediaUrl(n.image) && <Img media={n.image} className="c-news-item__img" size="card" />}
          <div className="c-news-item__body">
            <Badge items={n.badges} />
            <H className="c-news-item__title">
              <A href={n.url || '#'} newTab={n.newTab}>
                <span className="u-ul">{n.title}</span>
              </A>
            </H>
            {n.text && <p className="c-news-item__text">{n.text}</p>}
            <Tags tags={n.tags} />
          </div>
        </article>
      ))}
    </div>
  )
}

export async function UqNewsListBlock({ block: b, ctx }: P) {
  let items: UqListItem[] = isManual(b)
    ? arr(b.items).map((n: Any) => ({
        id: n.id,
        title: str(n.title),
        url: str(n.url),
        text: str(n.text),
        image: n.image,
        badges: arr(n.badges),
        tags: arr(n.tags),
        facets: { tag: arr(n.tags).map((t: Any) => str(t.label)) },
      }))
    : (await getUqNews(500)).map(fromNews).filter((i) => matchesCategory(i, b.category))
  const fs = filterState(b.filters, ctx.searchParams)
  items = applyFilters(items, fs)
  if (!isManual(b) && !b.pager?.enabled) items = items.slice(0, Math.max(1, Number(b.limit) || 5))
  const ps = pagerState(b.pager, ctx.searchParams, 5)
  const total = items.length
  const anchor = str(b.sec?.anchor) || undefined
  const pageItems = paginate(items, ps)
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <Filters filters={b.filters} ctx={ctx} count={total} state={fs} hash={anchor} />
      {pageItems.length ? (
        <NewsList items={pageItems} showImages={b.showImages !== false} level={b.titleLevel === 'h2' ? 'h2' : 'h3'} />
      ) : (
        <p className="c-results-summary">{b.emptyText || 'No news matches your filters.'}</p>
      )}
      <Pagination pager={b.pager} st={ps} total={total} ctx={ctx} hash={anchor} />
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Event rows (.c-event-list > .c-event)
 * ---------------------------------------------------------------------------------------- */
export type EventItem = UqListItem & { inlineMeta?: boolean }

export function EventList({ items, showImages = true, layout = 'list', reveal, featureFirst }: { items: EventItem[]; showImages?: boolean; layout?: string; reveal?: boolean; featureFirst?: boolean }) {
  const compact = layout === 'compact'
  const grid = layout === 'grid'
  return (
    <div className={cx('c-event-list', compact && 'c-event-list--compact', grid && 'c-event-list--grid', featureFirst && !compact && 'uq-event-list--feature')} {...rvs(Boolean(reveal))}>
      {items.map((e, i) => {
        const media = !compact && showImages && mediaUrl(e.image)
        return (
          <article className={cx('c-event', compact && 'c-event--compact', media && 'c-event--media', featureFirst && !compact && i === 0 && 'uq-event--feature')} key={e.id ?? i}>
            <div className="c-event__date" aria-hidden="true">
              <span className="c-event__day">{e.day}</span>
              <span className="c-event__month">{e.month}</span>
            </div>
            <div className="c-event__body">
              <h3 className="c-event__title">
                <A href={e.url || '#'} newTab={e.newTab}>
                  <span className={compact ? undefined : 'u-ul'}>{e.title}</span>
                </A>
              </h3>
              <MetaList rows={e.meta} inline={e.inlineMeta} />
              {e.text && <p className="c-event__text">{e.text}</p>}
              <Tags tags={e.tags} />
            </div>
            {media && (
              <div className="c-event__media">
                <Img media={e.image} decorative size="card" />
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

const dateFacet = (iso?: string): string[] => {
  if (!iso) return []
  const d = new Date(iso)
  const now = new Date()
  const day = (x: Date) => Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate())
  const diff = (day(d) - day(now)) / 864e5
  const out: string[] = []
  if (diff === 0) out.push('today')
  if (diff >= 0 && diff < 7) out.push('week')
  if (d.getUTCFullYear() === now.getUTCFullYear() && d.getUTCMonth() === now.getUTCMonth()) out.push('month')
  const nm = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
  if (d.getUTCFullYear() === nm.getUTCFullYear() && d.getUTCMonth() === nm.getUTCMonth()) out.push('next')
  return out.length ? out : ['later']
}

export async function UqEventListBlock({ block: b, ctx }: P) {
  let items: EventItem[] = isManual(b)
    ? arr(b.items).map((e: Any) => ({
        id: e.id,
        title: str(e.title),
        url: str(e.url),
        newTab: Boolean(e.newTab),
        day: str(e.day),
        month: str(e.month),
        inlineMeta: Boolean(e.inlineMeta),
        meta: arr(e.meta),
        text: str(e.text),
        tags: arr(e.tags),
        image: e.image,
        facets: { tag: arr(e.tags).map((t: Any) => str(t.label)) },
      }))
    : (await getUqEvents(b.source === 'past' ? 'past' : 'upcoming', 500))
        .map(fromEvent)
        .map((e) => ({ ...e, facets: { ...e.facets, date: dateFacet(e.date) } }))
        .filter((i) => matchesCategory(i, b.category))
  const fs = filterState(b.filters, ctx.searchParams)
  items = applyFilters(items, fs)
  if (!isManual(b) && !b.pager?.enabled) items = items.slice(0, Math.max(1, Number(b.limit) || 6))
  const ps = pagerState(b.pager, ctx.searchParams, 6)
  const total = items.length
  const anchor = str(b.sec?.anchor) || undefined
  const pageItems = paginate(items, ps)
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <Filters filters={b.filters} ctx={ctx} count={total} state={fs} hash={anchor} />
      {pageItems.length ? (
        <EventList items={pageItems} showImages={b.showImages !== false} layout={str(b.layout) || 'list'} reveal={revealOn(b.sec)} featureFirst={Boolean(b.featureFirst) && ps.page <= 1} />
      ) : (
        <p className="c-results-summary">{b.emptyText || 'No events match your filters.'}</p>
      )}
      <Pagination pager={b.pager} st={ps} total={total} ctx={ctx} hash={anchor} />
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqSearchResults (.c-search-results, tabs, no-results panel)
 * ---------------------------------------------------------------------------------------- */
type Hit = { kind: 'page' | 'news' | 'event' | 'manual'; type: string; title: string; url: string; displayUrl: string; text: string; image?: Any; date?: string; tab?: string; badges?: Any[]; role?: string }

function Mark({ text, q }: { text: string; q: string }) {
  const t = q.trim()
  if (!t) return <>{text}</>
  const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig')
  return (
    <>
      {text.split(re).map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>))}
    </>
  )
}

function NoResults({ nr, q, param, id }: { nr: Any; q: string; param: string; id: string }) {
  return (
    <div className="p-panel p-no-results">
      <h2 className="u-heading" id={id}>
        {tpl(str(nr?.title) || 'No results for “{q}”', { q })}
      </h2>
      <p className="c-results-summary" role="status">
        {nr?.text || 'Your search did not match any pages.'}
      </p>
      {nr?.notice && <Notice b={{ variant: 'info', text: nr.notice }} className="u-mb-lg" />}
      <UqRich data={nr?.tips} className="c-prose" />
      {arr(nr?.popular).length > 0 && (
        <>
          <h3 className="h5 u-heading">{nr?.popularTitle || 'Popular searches'}</h3>
          <Tags tags={arr(nr.popular).map((t: Any) => ({ ...t, url: t.url || hrefWith('/search', {}, { [param]: t.label }) }))} />
        </>
      )}
    </div>
  )
}

export async function UqSearchResultsBlock({ block: b, ctx }: P) {
  const param = str(b.param) || 'q'
  const q = q1(ctx.searchParams, param)
  const host = str(b.displayHost) || 'university-name.example'
  const tl = b.typeLabels || {}
  const live = q ? await uqSearch(q) : { pages: [], news: [], events: [] }
  const qMatch = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase())
  const manual: Hit[] = arr(b.manual)
    .filter((m: Any) => qMatch(`${m.title} ${m.text || ''} ${m.type || ''}`))
    .map((m: Any) => ({
      kind: 'manual',
      type: str(m.type),
      title: str(m.title),
      url: str(m.url),
      displayUrl: str(m.displayUrl),
      text: str(m.text),
      image: m.image,
      badges: arr(m.badges),
      tab: str(m.tab),
    }))
  const pages: Hit[] = live.pages.map((p: Any) => ({
    kind: 'page',
    type: tl.page || 'Page',
    title: str(p.title),
    url: p.slug === 'home' ? '/' : `/${p.slug}`,
    displayUrl: `${host}/${p.slug === 'home' ? '' : p.slug}`,
    text: str(p.metaDescription),
  }))
  const news: Hit[] = live.news.map((n: Any) => {
    const i = fromNews(n)
    return { kind: 'news', type: tl.news || 'News', title: i.title, url: i.url, displayUrl: `${host}${i.url}`, text: i.text || '', image: i.image, date: i.date, badges: i.badges }
  })
  const events: Hit[] = live.events.map((e: Any) => {
    const i = fromEvent(e)
    return { kind: 'event', type: tl.event || 'Event', title: i.title, url: i.url, displayUrl: `${host}${i.url}`, text: [i.meta?.[0]?.text, i.text].filter(Boolean).join(' — '), date: i.date }
  })

  const tabs = arr(b.tabs).length ? arr(b.tabs) : [{ label: '', source: 'all', display: 'results', showCount: false }]
  const hitsFor = (t: Any): Hit[] => {
    const own = manual.filter((m) => !m.tab || m.tab === t.label)
    const prefix = str(t.slugPrefix).replace(/^\//, '')
    const pg = prefix ? pages.filter((p) => p.url.replace(/^\//, '').startsWith(prefix)) : pages
    switch (t.source) {
      case 'pages':
        return [...own, ...pg]
      case 'news':
        return [...own, ...news]
      case 'events':
        return [...own, ...events]
      case 'manual':
        return own
      default:
        return [...own, ...pg, ...news, ...events]
    }
  }
  const ps = pagerState(b.pager, ctx.searchParams, 10)
  const showTabs = arr(b.tabs).length > 0
  const noneAtAll = Boolean(q) && tabs.every((t: Any) => hitsFor(t).length === 0)
  const nr = b.noResults || {}

  const panelBody = (t: Any, i: number) => {
    const hits = hitsFor(t)
    const shown = paginate(hits, ps)
    const summaryTpl = str(t.summary) || (i === 0 ? str(b.summary) || 'About {count} results for “{q}”' : '')
    const [pre, post] = (summaryTpl || '{count} results for “{q}”').split(/“?\{q\}”?/)
    const summary =
      q || hits.length ? (
        <p className={cx('c-results-summary', i === 0 && showTabs && 'u-mb-0')} role={i === 0 ? 'status' : undefined}>
          {tpl(q ? pre || '' : (pre || '').replace(/\s+(for|matching|with)\s*$/i, ''), { count: hits.length.toLocaleString('en-GB') })}
          {q && (
            <strong>
              “{q}”
            </strong>
          )}
          {post && tpl(post, { count: hits.length.toLocaleString('en-GB') })}
        </p>
      ) : null
    const display = str(t.display) || 'results'
    return (
      <>
        {i === 0 && showTabs ? (
          <div className="c-filters__active u-mb-sm">
            {summary}
            {q && (
              <a className="c-filters__clear u-ul--on u-ul" href={ctx.path}>
                Clear all
              </a>
            )}
          </div>
        ) : (
          summary
        )}
        {!q && !hits.length && <p className="c-results-summary">{b.promptText || 'Enter a search term above.'}</p>}
        {display === 'news' && shown.length > 0 && (
          <NewsList items={shown.map((h) => ({ title: h.title, url: h.url, text: h.text, image: h.image, badges: h.badges }))} level="h2" />
        )}
        {display === 'people' && shown.length > 0 && (
          <CardGrid items={shown.map((h) => ({ title: h.title, url: h.url, image: h.image, role: h.text }))} columns="3" person level="h2" />
        )}
        {display === 'results' && shown.length > 0 && (
          <ol className="c-search-results">
            {shown.map((h, j) => (
              <li className="c-search-result" key={j}>
                {(t.source === 'all' || !t.source) && h.type && <span className="c-tag p-result-type">{h.type}</span>}
                {h.displayUrl && <p className="c-search-result__url">{h.displayUrl}</p>}
                <h2 className="c-search-result__title">
                  <A href={h.url}>
                    <span className="u-ul">
                      <Mark text={h.title} q={q} />
                    </span>
                  </A>
                </h2>
                {h.text && (
                  <p className="c-search-result__text">
                    <Mark text={h.text} q={q} />
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        <Pagination pager={b.pager} st={ps} total={hits.length} ctx={ctx} />
        {t.footerLink?.url && t.footerLink?.label && (
          <p className="u-mt-lg">
            <A className="c-btn c-btn--secondary" href={t.footerLink.url} newTab={t.footerLink.newTab}>
              {t.footerLink.label} <Icon name={t.footerLink.icon || 'chevron-right'} />
            </A>
          </p>
        )}
      </>
    )
  }

  const results = noneAtAll ? (
    <NoResults nr={nr} q={q} param={param} id={`${ctx.uid}-none`} />
  ) : showTabs ? (
    <div className="c-tabs" data-tabs="">
      <div className="c-tabs__list" role="tablist" aria-label={b.tabsLabel || 'Result type'}>
        {tabs.map((t: Any, i) => (
          <button
            className="c-tabs__tab"
            role="tab"
            type="button"
            id={`${ctx.uid}-tab-${i + 1}`}
            aria-selected={i === 0 ? 'true' : 'false'}
            aria-controls={`${ctx.uid}-panel-${i + 1}`}
            tabIndex={i === 0 ? undefined : -1}
            key={t.id || i}
          >
            {t.label}
            {t.showCount !== false && <span className="p-tab-count">({hitsFor(t).length.toLocaleString('en-GB')})</span>}
          </button>
        ))}
      </div>
      {tabs.map((t: Any, i) => (
        <div className="c-tabs__panel" role="tabpanel" id={`${ctx.uid}-panel-${i + 1}`} aria-labelledby={`${ctx.uid}-tab-${i + 1}`} tabIndex={0} key={t.id || i}>
          {panelBody(t, i)}
        </div>
      ))}
    </div>
  ) : (
    panelBody(tabs[0], 0)
  )

  return (
    <>
      <Section sec={b.sec} ctx={ctx} ariaLabel="Search results">
        {ctx.nested ? (
          results
        ) : (
          <div className="l-grid l-grid--gap-lg l-grid--row-gap-xl">
            <div className="lg-col-8">
              {results}
            </div>
          </div>
        )}
      </Section>
      {nr.preview && (
        <div className="s-surface">
          <section className="l-section" aria-labelledby={`${ctx.uid}-preview`}>
            <div className="l-container">
              <Badge items={[{ label: 'Template', value: nr.previewBadge || 'Variant: no results' }]} className="c-badge--accent u-mb-sm" />
              <NoResults nr={nr} q={str(nr.previewQuery) || q} param={param} id={`${ctx.uid}-preview`} />
            </div>
          </section>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqAzIndex (.c-az)
 * ---------------------------------------------------------------------------------------- */
/** Flat entries → one group per first letter (Template 3 A–Z list); "0–9" for digits, "#" otherwise. */
function groupByLetter(links: Any[]): Any[] {
  const by = new Map<string, Any[]>()
  for (const l of links) {
    if (!l?.label || !l?.url) continue
    const c = str(l.label).trim().normalize('NFKD').charAt(0).toUpperCase()
    const L = /[A-Z]/.test(c) ? c : /[0-9]/.test(c) ? '0–9' : '#'
    by.set(L, [...(by.get(L) || []), l])
  }
  return [...by.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, ls]) => ({ letter, links: ls.sort((x: Any, y: Any) => str(x.label).localeCompare(str(y.label))) }))
}

export function UqAzIndexBlock({ block: b, ctx }: P) {
  const own = arr(b.groups).filter((g: Any) => g?.letter)
  const groups = own.length ? own : groupByLetter(arr(b.links))
  const key = (l: string) => `az-${str(l).toLowerCase().replace(/[^a-z0-9]+/g, '') || 'x'}`
  const have = new Map(groups.map((g: Any) => [str(g.letter).toUpperCase(), g]))
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  const extra = groups.map((g: Any) => str(g.letter).toUpperCase()).filter((l) => !letters.includes(l))
  return (
    <Section sec={b.sec} ctx={ctx}>
      <div className={cx('c-az', b.sticky !== false && 'c-az--sticky')} data-uq-az={b.filter ? '' : undefined}>
        {b.filter && (
          <div className="uq-az-filter">
            <label className="c-label" htmlFor={`${ctx.uid}-az-q`}>
              {b.filterLabel || 'Filter this list'}
            </label>
            <input className="c-input" type="search" id={`${ctx.uid}-az-q`} data-uq-az-input="" autoComplete="off" />
            <p className="u-sr-only" aria-live="polite" data-uq-az-status=""></p>
          </div>
        )}
        <nav className="c-az__nav" id={`${ctx.uid}-index`} aria-label={b.navLabel || 'Jump to letter'}>
          {[...letters, ...extra].map((L) =>
            have.has(L) ? (
              <a className="c-az__letter" href={`#${key(L)}`} key={L}>
                {L}
              </a>
            ) : (
              <span className="c-az__letter is-empty" aria-hidden="true" key={L}>
                {L}
              </span>
            ),
          )}
        </nav>
        {groups.map((g: Any, i) => (
          <section className="c-az__group" id={key(g.letter)} aria-labelledby={`${key(g.letter)}-h`} key={g.id || i}>
            <h2 className="c-az__heading" id={`${key(g.letter)}-h`}>
              {g.letter}
            </h2>
            <ul className="c-az__list">
              {arr(g.links).map((l: Any, j) => (
                <li key={l.id || j}>
                  <A className="u-ul" href={l.url} newTab={l.newTab}>
                    {l.label}
                  </A>
                </li>
              ))}
            </ul>
            {b.backLabel !== '' && (
              <a className="c-az__back u-ul" href="#main-content">
                {b.backLabel || 'Back to top'}
              </a>
            )}
          </section>
        ))}
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqGallery (.c-gallery + lightbox)
 * ---------------------------------------------------------------------------------------- */
export function UqGalleryBlock({ block: b, ctx }: P) {
  const all = arr(b.items).filter((g: Any) => mediaUrl(g.image))
  // nothing to show (no images, or their files are missing): no empty band
  if (!all.length) return null
  const ps = pagerState(b.pager, ctx.searchParams, 14)
  const items = paginate(all, ps)
  const group = str(b.group) || 'gallery'
  const anchor = str(b.sec?.anchor) || undefined
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className="c-gallery" {...rvs(revealOn(b.sec))}>
        {items.map((g: Any, i) => {
          const large = mediaUrl(g.large) || mediaUrl(g.image)
          return (
            <a
              className={cx('c-gallery__item', g.wide && 'c-gallery__item--wide')}
              href={g.videoUrl || large}
              data-lightbox={group}
              data-caption={g.caption || undefined}
              data-video={g.videoUrl ? embedFor(str(g.videoUrl)) : undefined}
              aria-label={`${g.videoUrl ? 'Play video' : 'View larger image'}: ${str(g.caption) || str(g.image?.alt) || `item ${i + 1}`}`}
              key={g.id || i}
            >
              <Img media={g.image} size="thumbnail" />
            </a>
          )
        })}
      </div>
      <Pagination pager={b.pager} st={ps} total={all.length} ctx={ctx} hash={anchor} />
    </Section>
  )
}
const embedFor = (u: string) => {
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`
  return u
}

/* ------------------------------------------------------------------------------------------
 * uqContactCards (.p-grid-3/4 > .p-panel.p-contact-card | .p-feature-item)
 * ---------------------------------------------------------------------------------------- */
export function UqContactCardsBlock({ block: b, ctx }: P) {
  const feature = b.variant === 'feature'
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className={b.columns === '4' ? 'p-grid-4' : 'p-grid-3'} {...rvs(revealOn(b.sec))}>
        {arr(b.items).map((c: Any, i) => {
          const lines = str(c.value).split(/\r?\n/)
          const valueText = lines.map((l, j) => (
            <React.Fragment key={j}>
              {j > 0 && <br />}
              {l}
            </React.Fragment>
          ))
          return feature ? (
            <div className="p-panel" key={c.id || i}>
              <span className="p-icon-badge">
                <Icon name={c.icon || 'phone'} />
              </span>
              <h3 className="p-feature-item__title">{c.title}</h3>
              {c.text && <p className="p-feature-item__text">{c.text}</p>}
            </div>
          ) : (
            <div className="p-panel p-contact-card" key={c.id || i}>
              <span className="p-icon-badge">
                <Icon name={c.icon || 'phone'} />
              </span>
              <h3 className="p-contact-card__title">{c.title}</h3>
              {c.value &&
                (c.address ? (
                  <address className="p-contact-card__value">{valueText}</address>
                ) : (
                  <p className="p-contact-card__value">
                    {c.valueUrl ? (
                      <A className="u-ul" href={c.valueUrl}>
                        {valueText}
                      </A>
                    ) : (
                      valueText
                    )}
                  </p>
                ))}
              {c.text && <p className="p-contact-card__text">{c.text}</p>}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqProfile (.c-profile)
 * ---------------------------------------------------------------------------------------- */
export function UqProfileBlock({ block: b, ctx }: P) {
  const H = (b.nameLevel === 'h2' ? 'h2' : 'h1') as 'h1'
  return (
    <Section sec={b.sec} ctx={ctx} ariaLabel="Profile summary">
      <div className="c-profile" {...rv(revealOn(b.sec))}>
        {mediaUrl(b.image) ? <Img media={b.image} className="c-profile__img" alt={b.image?.alt || `Portrait of ${b.name}`} /> : <Avatar name={str(b.name)} className="c-profile__img" />}
        <div>
          <H className="c-profile__name u-heading">{b.name}</H>
          {b.role && <p className="c-profile__role">{b.role}</p>}
          <Tags tags={b.tags} />
          <MetaList rows={b.contact} className="c-profile__contact" />
          <UqRich data={b.bio} className="c-prose" />
          <BtnGroup buttons={b.buttons} className="u-mt-md" />
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqFileList — Template 3 document list (file icon + label + size; opens in a new tab)
 * ---------------------------------------------------------------------------------------- */
export function UqFileListBlock({ block: b, ctx }: P) {
  const files = arr(b.files).filter((f: Any) => f?.label && (mediaUrl(f.file) || f.url))
  if (!files.length) return null
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <ul className="uq-files" {...rvs(revealOn(b.sec))}>
        {files.map((f: Any, i) => (
          <li key={f.id || i}>
            <Icon name="document" />
            <A className="u-ul" href={mediaUrl(f.file) || f.url} newTab>
              {f.label}
              <span className="u-sr-only"> (opens in a new tab)</span>
            </A>
            {(f.size || f.file?.filesize) && <span className="uq-files__size">{f.size || `${Math.max(1, Math.round(Number(f.file.filesize) / 1024))} KB`}</span>}
          </li>
        ))}
      </ul>
    </Section>
  )
}
