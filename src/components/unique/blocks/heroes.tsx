/** Template 4 hero blocks — uqHero (.c-hero), uqPageHero (.c-page-hero), uqSplitHero (.p-split-hero). */
import React from 'react'
import { BtnGroup, Badge, Btn, Icon, Img, MetaList, Tags, arr, cx, str, isVideo, mediaStaticUrl, mediaUrl, type Any } from '../lib'
import { UqRich } from '../UqRichText'
import { SearchBand, q1, rootAttrs, rv, rvs, type Ctx } from '../parts'
import { newsBadges, newsUrl } from '../data'
import { UqHeroMedia } from './UqHeroMedia'

/* ------------------------------------------------------------------------------------------
 * Tiles (.c-tiles > .c-tile) — shared with uqTiles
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
 * uqHero — full-bleed feature hero (home / news landing). The overlay header is automatic
 * (body:has(.c-hero) .c-header in components.css).
 * ---------------------------------------------------------------------------------------- */
export function UqHero({ block: b, ctx }: { block: Any; ctx: Ctx }) {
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

  // Blur and overlay adjustments
  const blurEffect = b.blurEffect || 'default'
  const customBlur = Number(b.customBlur) || 0
  const overlayGradient = b.overlayGradient || 'default'
  const blurPosition = b.blurPosition || 'default'

  let blurPx = 12
  if (blurEffect === 'none') blurPx = 0
  else if (blurEffect === 'subtle') blurPx = 4
  else if (blurEffect === 'medium') blurPx = 8
  else if (blurEffect === 'default') blurPx = 12
  else if (blurEffect === 'heavy') blurPx = 20
  else if (blurEffect === 'custom') blurPx = Math.max(0, customBlur)

  let maskStart = '15%'
  let maskEnd = '45%'
  if (blurPosition === 'bottom') {
    maskStart = '50%'
    maskEnd = '75%'
  } else if (blurPosition === 'full') {
    maskStart = '0%'
    maskEnd = '15%'
  }

  let overlayBg: string | undefined = undefined
  let backdropBg: string | undefined = undefined

  if (overlayGradient === 'none') {
    overlayBg = 'none'
    backdropBg = 'transparent'
  } else if (overlayGradient === 'subtle') {
    overlayBg = 'linear-gradient(to bottom, transparent 40%, color-mix(in srgb, var(--surface) 25%, transparent) 75%, color-mix(in srgb, var(--surface) 65%, transparent) 100%)'
    backdropBg = 'color-mix(in srgb, var(--surface) 35%, transparent)'
  } else if (overlayGradient === 'dark') {
    overlayBg = 'linear-gradient(to bottom, transparent, color-mix(in srgb, var(--surface) 40%, transparent) 20%, var(--surface))'
    backdropBg = 'color-mix(in srgb, var(--surface) 80%, transparent)'
  }

  const fadeStyle: Record<string, string> = {}
  if (blurPx !== 12 || blurEffect === 'none' || blurEffect === 'custom') {
    fadeStyle['--hero-blur'] = `${blurPx}px`
  }
  if (maskStart !== '15%') {
    fadeStyle['--hero-mask-start'] = maskStart
    fadeStyle['--hero-mask-end'] = maskEnd
  }
  if (overlayBg) {
    fadeStyle['--hero-overlay-bg'] = overlayBg
  }
  if (backdropBg) {
    fadeStyle['--hero-backdrop-bg'] = backdropBg
  }

  const isNoBlur = blurPx === 0
  const isNoOverlay = overlayGradient === 'none' && isNoBlur
  // Nothing to show behind the text (no upload, or its file is missing): a compact banner, not an
  // empty full-screen stage.
  const hasMedia = Boolean(
    mediaUrl(image) ||
      mediaUrl(b.mobileImage) ||
      mediaUrl(b.videoFile) ||
      str(b.embedUrl) ||
      (b.mediaType === 'external_video' && str(b.videoUrl)) ||
      arr(b.carouselSlides).some((sl: Any) => mediaUrl(sl?.slideImage)),
  )

  return (
    <div className={cx('c-hero', !hasMedia && 'uq-hero--plain', root.hideClass)} data-theme={root.theme} id={root.id} style={root.style}>
      {!isNoOverlay && hasMedia && (
        <div
          className={cx('c-hero__fade', isNoBlur && 'has-no-blur')}
          style={fadeStyle as React.CSSProperties}
          aria-hidden="true"
        ></div>
      )}
      <div className="c-hero__stage">
        <div className="c-hero__media">
          <UqHeroMedia block={b} defaultImage={image} />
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
 * uqPageHero — interior page hero (default / stacked / no-image / error page)
 * ---------------------------------------------------------------------------------------- */
export function PageHeroImage({ image, caption }: { image: Any; caption?: string | null }) {
  const isVid = isVideo(image)
  const vidSrc = isVid ? (mediaStaticUrl(image) || mediaUrl(image)) : ''

  return (
    <div className="c-page-hero__media">
      <div className="l-container">
        {caption ? (
          <figure>
            <div className="c-page-hero__figure" style={{ position: 'relative', overflow: 'hidden' }}>
              {isVid ? (
                <video
                  src={vidSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Img media={image} size="hero" />
              )}
            </div>
            <figcaption className="c-hero-caption" data-theme="light">
              <Icon name="info" />
              {caption}
            </figcaption>
          </figure>
        ) : (
          <figure className="c-page-hero__figure" style={{ position: 'relative', overflow: 'hidden' }}>
            {isVid ? (
              <video
                src={vidSrc}
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Img media={image} size="hero" />
            )}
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

export function UqPageHero({ block: b, ctx, as = 'div', titleId }: { block: Any; ctx: Ctx; as?: 'div' | 'header'; titleId?: string }) {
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
  const intro = <UqRich data={b.intro} bare pClass="c-page-hero__intro" linkClass="u-ul u-ul--on" />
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
 * uqSplitHero — careers: text left, tall portrait right
 * ---------------------------------------------------------------------------------------- */
export function UqSplitHero({ block: b }: { block: Any; ctx: Ctx }) {
  const sec = b.sec || {}
  const root = rootAttrs(sec, 'dark')
  return (
    <div className={cx('p-split-hero', root.hideClass)} data-theme={root.theme} id={root.id} style={root.style}>
      <div className="l-container p-split-hero__inner">
        <div className="p-split-hero__content" {...rv(sec.reveal !== false)}>
          <h1 className="p-split-hero__title">{b.title}</h1>
          <UqRich data={b.intro} bare pClass="p-split-hero__intro" linkClass="u-ul u-ul--on" />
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

/* ------------------------------------------------------------------------------------------
 * uqHeroSlider — Template 3 full-width slider (image / MP4 slides, dots + prev / pause / next,
 * visually hidden page H1) with the Template 1 height + focus options and the Template 2
 * primary / secondary button pair. Behaviour: runtime `initSliders` (data-uq-slider); without JS
 * the first slide shows and every slide's link stays reachable.
 * ---------------------------------------------------------------------------------------- */
const FOCUS = new Set(['center', 'top', 'bottom', 'left', 'right'])

export function UqHeroSlider({ block: b, ctx }: { block: Any; ctx: Ctx }) {
  const slides = arr(b.slides).filter((s: Any) => mediaUrl(s.image) || mediaUrl(s.video))
  if (!slides.length) return null
  const many = slides.length > 1
  const height = ['full', 'tall', 'medium'].includes(b.height) ? b.height : 'full'
  const interval = Math.max(0, Number(b.interval ?? 8))
  return (
    <section
      className={cx('uq-slider', `uq-slider--${height}`)}
      data-theme="dark"
      data-uq-slider={many ? (interval > 0 ? 'auto' : 'manual') : undefined}
      data-uq-interval={many && interval > 0 ? String(interval) : undefined}
      aria-roledescription={many ? 'carousel' : undefined}
      aria-label="Featured stories"
    >
      <h1 className="u-sr-only">{str(b.srTitle) || ctx.pageTitle || 'Home'}</h1>
      {slides.map((s: Any, i) => {
        const focus = FOCUS.has(s.focus) ? s.focus : 'center'
        const video = isVideo(s.video) ? mediaUrl(s.video) : ''
        return (
          <div
            key={s.id || i}
            className={cx('uq-slide', i === 0 && 'is-active')}
            data-uq-slide=""
            aria-roledescription={many ? 'slide' : undefined}
            aria-label={many ? `${i + 1} of ${slides.length}` : undefined}
            aria-hidden={many && i > 0 ? 'true' : undefined}
          >
            {video ? (
              <video className="uq-slide__media" style={{ objectPosition: focus }} src={video} poster={mediaUrl(s.image) || undefined} autoPlay muted loop playsInline aria-hidden="true" data-uq-video="" />
            ) : (
              <Img media={s.image} className="uq-slide__media" style={{ objectPosition: focus }} size="hero" decorative />
            )}
            {(s.heading || s.text || s.cta?.url) && (
              <div className="l-container uq-slide__body">
                <div className="uq-slide__box">
                  {s.kicker && <p className="uq-slide__kicker">{s.kicker}</p>}
                  {s.heading && <p className="uq-slide__heading h1">{s.heading}</p>}
                  {s.text && <p className="uq-slide__text">{s.text}</p>}
                  {(s.cta?.url || s.secondary?.url) && (
                    <div className="c-btn-group">
                      {s.cta?.url && s.cta?.label && <Btn href={s.cta.url} newTab={s.cta.newTab} label={s.cta.label} icon={s.cta.icon || 'chevron-right'} />}
                      {s.secondary?.url && s.secondary?.label && <Btn href={s.secondary.url} newTab={s.secondary.newTab} label={s.secondary.label} icon={s.secondary.icon || 'chevron-right'} variant="secondary" />}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      })}
      {many && (
        <div className="l-container uq-slider__nav">
          <div className="uq-dots">
            {slides.map((s: Any, i) => (
              <button key={s.id || i} type="button" className={cx('uq-dot', i === 0 && 'is-active')} data-uq-go={i} aria-label={`Show slide ${i + 1}`} aria-current={i === 0 ? 'true' : undefined} />
            ))}
          </div>
          <div className="uq-slider__ctrl">
            <button type="button" className="c-btn c-btn--primary c-btn--round" data-uq-prev="" aria-label="Previous slide">
              <Icon name="chevron-left" />
            </button>
            {interval > 0 && (
              <button type="button" className="c-btn c-btn--primary c-btn--round" data-uq-pause="" aria-label="Pause slideshow" aria-pressed="false">
                <Icon name="pause" className="uq-i--pause" />
                <Icon name="play" className="uq-i--play" />
              </button>
            )}
            <button type="button" className="c-btn c-btn--primary c-btn--round" data-uq-next="" aria-label="Next slide">
              <Icon name="chevron-right" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
