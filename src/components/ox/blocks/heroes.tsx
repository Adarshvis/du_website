/** Template 2 hero blocks — oxHero (.c-hero), oxPageHero (.c-page-hero), oxSplitHero (.p-split-hero). */
import React from 'react'
import { BtnGroup, Badge, Btn, Icon, Img, MetaList, Tags, arr, cx, str, type Any } from '../lib'
import { OxRich } from '../OxRichText'
import { SearchBand, q1, rootAttrs, rv, rvs, type Ctx } from '../parts'
import { newsBadges, newsUrl } from '../data'

/* ------------------------------------------------------------------------------------------
 * Tiles (.c-tiles > .c-tile) — shared with oxTiles
 * ---------------------------------------------------------------------------------------- */
export function TilesGrid({ tiles, reveal }: { tiles: unknown; reveal: boolean }) {
  const list = arr(tiles).filter((t: Any) => t?.title)
  if (!list.length) return null
  return (
    <div className="c-tiles" {...rvs(reveal)}>
      {list.map((t: Any, i) => (
        <article className="c-tile" key={t.id || i}>
          <a className="c-tile__link" href={t.url || '#'} {...(t.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            <div className="c-tile__media">
              <Img media={t.image} />
            </div>
            <div className="c-tile__shade" aria-hidden="true"></div>
            <div className="c-tile__body">
              <h3 className="c-tile__title">
                <span className="u-ul">{t.title}</span>
              </h3>
            </div>
          </a>
        </article>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxHero — full-bleed feature hero (home / news landing). The overlay header is automatic
 * (body:has(.c-hero) .c-header in components.css).
 * ---------------------------------------------------------------------------------------- */
export function OxHero({ block: b, ctx }: { block: Any; ctx: Ctx }) {
  const sec = b.sec || {}
  const root = rootAttrs(sec, 'dark')
  const reveal = sec.reveal !== false
  const news = b.source === 'news' && b.newsItem && typeof b.newsItem === 'object' ? b.newsItem : null

  const image = b.image || news?.featuredImage
  const badges = news ? newsBadges(news) : b.badges
  const title = news ? news.title : b.title
  const text = news ? news.excerpt : b.text
  const btnUrl = b.button?.url || (news ? newsUrl(news) : '')
  const btnLabel = b.button?.label || (news ? 'Read the full story' : '')
  const srTitle = str(b.srTitle) || ctx.pageTitle || ''
  const tiles = arr(b.tiles)
  const hasAfter = Boolean(b.showSearch) || tiles.length > 0

  return (
    <div className={cx('c-hero', root.hideClass)} data-theme={root.theme} id={root.id} style={root.style}>
      <div className="c-hero__fade" aria-hidden="true"></div>
      <div className="c-hero__stage">
        <div className="c-hero__media">
          <Img media={image} size="hero" />
        </div>
        <div className="c-hero__body">
          <div className="l-container">
            <div className="l-grid c-hero__grid">
              <div className="c-hero__content" {...rv(reveal)}>
                {srTitle && <h1 className="u-sr-only">{srTitle}</h1>}
                <Badge items={badges} className="u-mb-xs" />
                {title && <h2 className="c-hero__title">{title}</h2>}
                {text && <p className="c-hero__text">{text}</p>}
                {btnUrl && btnLabel && <Btn href={btnUrl} newTab={b.button?.newTab || Boolean(news?.externalUrl)} label={btnLabel} />}
              </div>
            </div>
          </div>
        </div>
      </div>
      {hasAfter && (
        <div className="c-hero__after">
          {b.showSearch && <SearchBand s={b.search} />}
          {tiles.length > 0 && (
            <div className="l-container">
              <TilesGrid tiles={tiles} reveal={reveal} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxPageHero — interior page hero (default / stacked / no-image / error page)
 * ---------------------------------------------------------------------------------------- */
export function PageHeroImage({ image, caption }: { image: Any; caption?: string | null }) {
  return (
    <div className="c-page-hero__media">
      <div className="l-container">
        {caption ? (
          <figure>
            <div className="c-page-hero__figure">
              <Img media={image} size="hero" />
            </div>
            <figcaption className="c-hero-caption" data-theme="light">
              <Icon name="info" />
              {caption}
            </figcaption>
          </figure>
        ) : (
          <figure className="c-page-hero__figure">
            <Img media={image} size="hero" />
          </figure>
        )}
      </div>
    </div>
  )
}

export function Byline({ byline }: { byline: Any }) {
  if (!byline?.name && !byline?.role) return null
  return (
    <div className="c-byline">
      <Img media={byline.image} decorative className="c-byline__img" />
      <p>
        {byline.name && <span className="c-byline__name">{byline.name}</span>}
        {byline.role && <span className="c-byline__role">{byline.role}</span>}
      </p>
    </div>
  )
}

export function OxPageHero({ block: b, ctx, as = 'div', titleId }: { block: Any; ctx: Ctx; as?: 'div' | 'header'; titleId?: string }) {
  const sec = b.sec || {}
  const root = rootAttrs(sec, 'dark')
  const stacked = b.variant === 'stacked'
  const image = b.image && typeof b.image === 'object' && b.image.url ? b.image : null
  const title = str(b.title) || ctx.pageTitle || ''
  const errorCode = str(b.errorCode)
  const sf = b.searchForm || {}
  const badges = arr(b.badges)
  const meta = arr(b.meta)
  const tags = arr(b.tags)
  const byline = b.byline
  const hasByline = Boolean(byline?.name || byline?.role)
  const hasMeta = stacked && (badges.length > 0 || meta.length > 0 || tags.length > 0 || hasByline)
  const intro = <OxRich data={b.intro} bare pClass="c-page-hero__intro" linkClass="u-ul u-ul--on" />
  const Root = as

  return (
    <Root
      className={cx('c-page-hero', stacked && 'c-page-hero--stacked', !image && 'c-page-hero--no-image', errorCode && 'c-error-page', root.hideClass)}
      data-theme={root.theme}
      id={root.id}
      style={root.style}
    >
      <div className="c-page-hero__head">
        <div className="l-container">
          <div className="l-grid">
            <div className="c-page-hero__title-col">
              {errorCode && (
                <p className="c-error-page__code p-error-code">
                  <span className="u-sr-only">{(b.errorLabel || 'Error') + ' '}</span>
                  {errorCode}
                </p>
              )}
              <h1 className="c-page-hero__title" id={titleId}>
                {title}
              </h1>
            </div>
            {(intro || hasMeta) && (
              <div className="c-page-hero__intro-col">
                {intro}
                {hasMeta && (
                  <div className="c-page-hero__meta">
                    <Badge items={badges} />
                    <MetaList rows={meta} inline />
                    {hasByline && <Byline byline={byline} />}
                    <Tags
                      tags={tags}
                      className={badges.length || meta.length || hasByline ? 'u-mt-sm' : undefined}
                      ariaLabel={b.tagsLabel || 'Topics'}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
          {sf.enabled && (
            <form className="c-search-panel__form p-search-form" action={sf.action || '/search'} role="search" aria-label="Site search">
              <label className="u-sr-only" htmlFor={`${ctx.uid}-search-q`}>
                {sf.label || 'Search the website'}
              </label>
              <input
                className="c-input"
                data-theme="light"
                type="search"
                id={`${ctx.uid}-search-q`}
                name={sf.param || 'q'}
                placeholder={sf.placeholder || 'Search'}
                defaultValue={q1(ctx.searchParams, sf.param || 'q') || undefined}
              />
              <button className="c-btn c-btn--primary" type="submit">
                {sf.buttonLabel || 'Search'} <Icon name="search" />
              </button>
            </form>
          )}
        </div>
      </div>
      {image && <PageHeroImage image={image} caption={b.caption} />}
    </Root>
  )
}

/* ------------------------------------------------------------------------------------------
 * oxSplitHero — careers: text left, tall portrait right
 * ---------------------------------------------------------------------------------------- */
export function OxSplitHero({ block: b }: { block: Any; ctx: Ctx }) {
  const sec = b.sec || {}
  const root = rootAttrs(sec, 'dark')
  return (
    <div className={cx('p-split-hero', root.hideClass)} data-theme={root.theme} id={root.id} style={root.style}>
      <div className="l-container p-split-hero__inner">
        <div className="p-split-hero__content" {...rv(sec.reveal !== false)}>
          <h1 className="p-split-hero__title">{b.title}</h1>
          <OxRich data={b.intro} bare pClass="p-split-hero__intro" linkClass="u-ul u-ul--on" />
          <BtnGroup buttons={b.buttons} />
        </div>
        {b.image && (
          <figure className="p-split-hero__figure">
            <Img media={b.image} />
          </figure>
        )}
      </div>
    </div>
  )
}
