/** Template 2 layout / container blocks: oxColumns (.l-sidebar / .l-grid main + aside), oxTabs
 *  (.c-tabs with nested blocks + optional filters), oxPanel (.c-info-panel / .p-panel), oxShare (.c-share). */
import React from 'react'
import { A, Icon, MetaList, Tags, arr, cx, str, type Any } from '../lib'
import { hasRich } from '../OxRichText'
import { Filters, HIDE, Section, filterState, revealOn, rv, type Ctx } from '../parts'

type P = { block: Any; ctx: Ctx }
const nested = (ctx: Ctx, blocks: unknown, prefix: string) => (ctx.renderNested ? ctx.renderNested(arr(blocks), prefix) : null)

/* ------------------------------------------------------------------------------------------
 * oxColumns
 * ---------------------------------------------------------------------------------------- */
export function OxColumnsBlock({ block: b, ctx }: P) {
  const Main = (b.mainTag === 'article' ? 'article' : 'div') as 'div'
  const main = nested(ctx, b.main, `${ctx.uid}-m`)
  const asideBlocks = arr(b.aside)
  const asideLabel = str(b.asideLabel) || undefined
  const first = b.asideFirst ? 'c-info-aside--first' : undefined
  const aside = (cls?: string) =>
    asideBlocks.length ? (
      <aside className={cx(cls, first) || undefined} aria-label={asideLabel}>
        {nested(ctx, asideBlocks, `${ctx.uid}-a`)}
      </aside>
    ) : null
  let grid: React.ReactNode
  switch (b.layout) {
    case 'sidebarRight':
      grid = (
        <div className="l-sidebar l-sidebar--right">
          <Main>{main}</Main>
          {aside()}
        </div>
      )
      break
    case 'article':
      grid = (
        <div className="l-grid l-grid--gap-lg">
          <Main className="lg-col-7">{main}</Main>
          {aside('lg-col-4 lg-col-start-9')}
        </div>
      )
      break
    case 'wide':
      grid = (
        <div className="l-grid l-grid--gap-lg l-grid--row-gap-xl">
          <Main className="lg-col-8">{main}</Main>
          {aside('lg-col-4 l-stack l-stack--lg')}
        </div>
      )
      break
    case 'split':
      grid = (
        <div className="l-grid l-grid--gap-lg l-grid--row-gap-xl">
          <Main className="lg-col-7">{main}</Main>
          {aside('lg-col-5 l-stack l-stack--lg')}
        </div>
      )
      break
    default:
      grid = (
        <div className="l-sidebar">
          {aside()}
          <Main>{main}</Main>
        </div>
      )
  }
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      {grid}
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxTabs — .c-filters (optional) + .c-tabs; each panel = prose + nested blocks
 * ---------------------------------------------------------------------------------------- */
export function OxTabsBlock({ block: b, ctx }: P) {
  const items = arr(b.items)
  const id = `${ctx.uid}-tabs`
  const fs = filterState(b.filters, ctx.searchParams)
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <Filters filters={b.filters} ctx={ctx} count={-1} state={fs} hash={str(b.sec?.anchor) || undefined} />
      <div className={cx('c-tabs', Boolean(b.panel) && 'c-tabs--panel p-panel')} data-tabs="" {...rv(revealOn(b.sec) && !ctx.nested)}>
        <div className="c-tabs__list" role="tablist" aria-label={b.ariaLabel || 'Tab navigation'}>
          {items.map((t: Any, i) => (
            <button
              className="c-tabs__tab"
              role="tab"
              type="button"
              id={`${id}-tab-${i + 1}`}
              aria-selected={i === 0 ? 'true' : 'false'}
              aria-controls={`${id}-panel-${i + 1}`}
              tabIndex={i === 0 ? undefined : -1}
              key={t.id || i}
            >
              {t.icon && (
                <>
                  <Icon name={t.icon} />{' '}
                </>
              )}
              {t.label}
            </button>
          ))}
        </div>
        {items.map((t: Any, i) => {
          // The panel prose is a virtual leading oxRichText so it merges with following prose blocks.
          const blocks = [...(hasRich(t.content) ? [{ blockType: 'oxRichText', body: t.content, sec: {} }] : []), ...arr(t.blocks)]
          return (
            <div className="c-tabs__panel" role="tabpanel" id={`${id}-panel-${i + 1}`} aria-labelledby={`${id}-tab-${i + 1}`} tabIndex={0} key={t.id || i}>
              {nested(ctx, blocks, `${id}-p${i + 1}-`)}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxPanel — .c-info-panel (facts with icons) / .p-panel(.p-panel--rule) (dl.p-dl)
 * ---------------------------------------------------------------------------------------- */
function PanelLinks({ links, style, panel }: { links: Any[]; style: string; panel: boolean }) {
  if (!links.length) return null
  const text = style === 'textLinks'
  return (
    <ul className={cx('c-link-list', !text && 'c-link-list--rules', text && panel && 'u-mt-md')}>
      {links.map((l: Any, i) => (
        <li key={l.id || i}>
          <A className={text ? 'c-text-link' : undefined} href={l.url} newTab={l.newTab} download={l.download ? '' : undefined}>
            <span className="u-ul">{l.label}</span>
            <Icon name={l.icon || (text ? 'chevron-circle-right' : 'chevron-right')} />
          </A>
        </li>
      ))}
    </ul>
  )
}

export function ShareButtons({ items }: { items: unknown }) {
  const list = arr(items).filter((s: Any) => s?.url)
  if (!list.length) return null
  return (
    <ul className="c-share__list">
      {list.map((s: Any, i) => (
        <li key={s.id || i}>
          <a className="c-btn c-btn--primary c-btn--social" href={s.url} aria-label={s.label}>
            <Icon name={s.icon || 'globe'} />
          </a>
        </li>
      ))}
    </ul>
  )
}

export function OxPanelBlock({ block: b, ctx }: P) {
  const info = b.style === 'info'
  const facts = arr(b.facts)
  const titleId = b.title ? `${ctx.uid}-panel-title` : undefined
  const btn = b.button?.url && b.button?.label ? (
    b.buttonStyle === 'secondary' ? (
      <A className="c-btn c-btn--secondary" href={b.button.url} newTab={b.button.newTab}>
        {b.button.label} <Icon name="chevron-right" />
      </A>
    ) : (
      <A className="c-btn c-btn--primary c-btn--block c-btn--split" href={b.button.url} newTab={b.button.newTab}>
        {b.button.label} <Icon name="chevron-right" />
      </A>
    )
  ) : null
  const at = b.buttonPosition === 'end' ? 'end' : 'afterFacts'
  const sections = arr(b.sections).map((sct: Any, i) => {
    const H = (sct.level === 'h3' ? 'h3' : 'h2') as 'h2'
    const body = (
      <>
        {sct.heading && <H className="c-info-panel__heading">{sct.heading}</H>}
        <MetaList rows={sct.meta} />
        <PanelLinks links={arr(sct.links)} style={str(sct.linksStyle) || 'rules'} panel={!info} />
        <Tags tags={sct.tags} />
        <ShareButtons items={sct.share} />
      </>
    )
    const hide = HIDE[str(sct.hideOn)]
    return info || sct.heading || hide ? (
      <div className={hide} key={sct.id || i}>
        {body}
      </div>
    ) : (
      <React.Fragment key={sct.id || i}>{body}</React.Fragment>
    )
  })
  const cls = info
    ? cx('c-info-panel', b.sticky && 'c-info-panel--sticky')
    : cx('p-panel', b.style === 'panelRule' && 'p-panel--rule', b.sticky && 'p-sticky')
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={titleId}>
      <div className={cls} {...rv(revealOn(b.sec) && !ctx.nested)}>
        {b.title && (
          <h2 className={info ? 'c-info-panel__title' : 'p-panel__title'} id={titleId}>
            {b.title}
          </h2>
        )}
        {facts.length > 0 &&
          (info ? (
            <dl className="c-info-panel__facts">
              {facts.map((f: Any, i) => (
                <div className="c-info-panel__fact" key={f.id || i}>
                  <Icon name={f.icon || 'info'} />
                  <dt>{f.label}</dt>
                  <dd>{f.datetime ? <time dateTime={f.datetime}>{f.value}</time> : f.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <dl className="p-dl">
              {facts.map((f: Any, i) => (
                <div key={f.id || i}>
                  <dt>{f.label}</dt>
                  <dd>{f.datetime ? <time dateTime={f.datetime}>{f.value}</time> : f.value}</dd>
                </div>
              ))}
            </dl>
          ))}
        {at === 'afterFacts' && btn}
        {sections}
        {at === 'end' && btn}
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxShare — .c-share(.c-share--rule) "Share this story"
 * ---------------------------------------------------------------------------------------- */
export function OxShareBlock({ block: b, ctx }: P) {
  const hide = HIDE[str(b.sec?.hideOn)]
  return (
    <Section sec={b.sec} ctx={ctx} selfAnchored>
      <div className={cx('c-share', b.rule !== false && 'c-share--rule', ctx.nested && hide)} id={ctx.nested ? str(b.sec?.anchor) || undefined : undefined}>
        {b.title && <h2 className="c-share__title">{b.title}</h2>}
        <ShareButtons items={b.items} />
      </div>
    </Section>
  )
}
