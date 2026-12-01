import React from 'react'
import { ctaIcons, miscIcons } from './icons'
import { LucideIcon } from '../LucideIcon'
import { isLucideIcon } from '@/lib/lucideIcons'
import { LandingHeroMedia, Rotator, SectionNav, Toggle } from './Interactive'
import { DirectoryGrid } from './DirectoryGrid'
import { EbookCatalog } from './EbookCatalog'
import { NewsUpdates } from './NewsUpdates'
import {
  Ctx,
  Lines,
  MoreLink,
  RichText,
  SmartLink,
  Svg,
  blockStyle,
  cssUrl,
  mediaAlt,
  mediaUrl,
} from './util'
import { HeroMedia, type HeroSlide } from '../HeroMedia'

/** Wraps children in a div only when the Appearance fields produced something. */
const Styled: React.FC<{ block: any; opts?: Parameters<typeof blockStyle>[1]; children: React.ReactNode }> = ({
  block,
  opts,
  children,
}) => {
  const { className, style } = blockStyle(block, opts)
  if (!className && Object.keys(style).length === 0) return <>{children}</>
  return (
    <div className={className} style={style}>
      {children}
    </div>
  )
}

const Img: React.FC<{ m: any; fallbackAlt?: string; className?: string }> = ({ m, fallbackAlt, className }) => {
  const src = mediaUrl(m)
  return src ? <img className={className} src={src} alt={mediaAlt(m, fallbackAlt)} loading="lazy" /> : null
}

const CtaTiles: React.FC<{ items: any[] }> = ({ items }) => (
  <>
    {items.map((it, i) => {
      const iconSrc = mediaUrl(it.iconImage)
      const isLucide = !iconSrc && isLucideIcon(it.icon)
      const svg = !isLucide && it.icon ? ctaIcons[it.icon] : undefined
      const inner = (
        <>
          {(iconSrc || isLucide || svg) && (
            <span className={`${it.icon ? `cta_icon-${String(it.icon).replace(':', '-')} ` : ''}cta_icon u-icon`}>
              {iconSrc ? (
                <img src={iconSrc} alt="" />
              ) : isLucide ? (
                <LucideIcon name={it.icon} size="1em" strokeWidth={1.85} />
              ) : (
                <Svg html={svg!} />
              )}
            </span>
          )}
          <span className="cta_headline"> {it.headline} </span>
          {it.text && <span className="cta_text"> {it.text} </span>}
        </>
      )
      return (
        <div key={i} className={it.url ? 'cta_item' : 'cta_item cta_item--nolink'}>
          {it.url ? (
            <SmartLink href={it.url} newTab={it.newTab} className="cta_link">
              {inner}
            </SmartLink>
          ) : (
            inner
          )}
        </div>
      )
    })}
  </>
)

const RegionHeading: React.FC<{ text?: string; hidden?: boolean }> = ({ text, hidden }) =>
  text ? (
    <h2 className={`widgetRegion_heading${hidden ? ' widgetRegion_heading--hidden' : ''}`}>
      <span>{text}</span>
    </h2>
  ) : null

const PROFILE_ARROW = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="profile-card__link-icon"
    aria-hidden="true"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

function getCardInitials(name?: string, customInitials?: string): string {
  if (customInitials && customInitials.trim()) return customInitials.trim().toUpperCase()
  if (!name || !name.trim()) return 'DU'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return parts[0].length >= 2 ? parts[0].slice(0, 2).toUpperCase() : parts[0].toUpperCase()
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Returns null for block types this file does not know. */
export function renderContentBlock(block: any, uid: string, ctx: Ctx): React.ReactNode {
  switch (block.blockType) {
    /* ------------------------------------------------ heroes */
    case 'heroBanner': {
      // text sits over the hero's own video/slides: only an explicit text colour applies
      const { className, style } = blockStyle(block, { section: false, contrast: 'off' })
      const slides: HeroSlide[] = (Array.isArray(block.slides) ? block.slides : [])
        .map((s: any) => ({
          // Prefer the `hero` image size; slide images may be unpopulated IDs, so always go through mediaUrl.
          src: mediaUrl(s?.image?.sizes?.hero) || mediaUrl(s?.image) || '',
          alt: s?.alt || mediaAlt(s?.image),
          position: s?.position,
          heading: s?.heading,
          text: s?.text,
          linkLabel: s?.linkLabel,
          linkUrl: s?.linkUrl,
        }))
        .filter((s: HeroSlide) => s.src)
      return (
        <HeroMedia
          mediaType={block.mediaType === 'carousel' ? 'carousel' : 'video'}
          heading={block.badge || block.headline}
          subheadline={block.subheadline}
          videoSrc={mediaUrl(block.video)}
          posterSrc={mediaUrl(block.poster)}
          posterAlt={mediaAlt(block.poster)}
          description={block.videoDescription}
          primaryButtonText={block.primaryButtonText}
          primaryButtonUrl={block.primaryButtonUrl}
          secondaryButtonText={block.secondaryButtonText}
          secondaryButtonUrl={block.secondaryButtonUrl}
          playLabel={block.playLabel}
          pauseLabel={block.pauseLabel}
          slides={slides}
          slideInterval={block.slideInterval}
          heroHeight={block.heroHeight}
          mediaPosition={block.mediaPosition}
          className={className}
          style={style}
        />
      )
    }

    case 'interiorHero': {
      const v = block.variant === 'brandHero' ? 'brandHero' : 'sectionHero'
      const img = mediaUrl(block.image)
      const mob = mediaUrl(block.mobileImage)
      // hero text is styled for a dark photo: over the photo leave it, on a plain colour make it readable
      const { className, style } = blockStyle(block, { contrast: img ? 'off' : 'always' })
      const cls = `u-hero-${uid}`
      const rootStyle: React.CSSProperties = { ...style }
      if (img) {
        rootStyle.backgroundImage = cssUrl(img)
        rootStyle.backgroundSize = 'cover'
        rootStyle.backgroundPosition = 'center'
        rootStyle.backgroundRepeat = 'no-repeat'
        if (!rootStyle.backgroundColor) rootStyle.backgroundColor = '#000'
      }
      const content = (
        <>
          <h1 className={`${v}_heading u-jumbotron_heading`}>
            <span>{block.title}</span>
          </h1>
          {block.tagline && (
            <div className={`${v}_text u-jumbotron_text`}>
              <p>{block.tagline}</p>
            </div>
          )}
        </>
      )
      return (
        <div
          className={`${v} u-jumbotron${block.overlay === false ? '' : ' u-jumbotron--overlay'} ${cls} ${className}`.trim()}
          style={rootStyle}
        >
          {mob && (
            <style
              dangerouslySetInnerHTML={{
                __html: `@media (max-width:499px){.${cls}{background-image:none!important}.${cls} .${v}_heading{background:#000 ${cssUrl(mob)} center center/cover no-repeat}}@media (min-width:500px){.${cls} .${v}_heading{background:none}}`,
              }}
            />
          )}
          <div className="u-wrapper">
            <div
              className={`${v}_content u-jumbotron_content${block.alignment === 'center' ? ' text-center' : ''}`}
            >
              {block.hideText ? <div className="hidden">{content}</div> : content}
            </div>
          </div>
        </div>
      )
    }

    case 'mediaHero': {
      const img = mediaUrl(block.image)
      const hasMedia =
        block.mediaKind === 'image' ? !!img : block.mediaKind === 'iframe' ? !!block.embedUrl : !!mediaUrl(block.video)
      const { className, style } = blockStyle(block, { contrast: hasMedia ? 'off' : 'always' })
      const rootStyle: React.CSSProperties = { ...style }
      if (img && block.mediaKind === 'image') {
        rootStyle.backgroundImage = cssUrl(img)
        rootStyle.backgroundSize = 'cover'
        rootStyle.backgroundPosition = 'center'
      }
      const kind = block.mediaKind
      return (
        <>
          {block.hiddenTitle && <h1 className="homeTitle hidden">{block.hiddenTitle}</h1>}
          <div
            className={`hero hero--${kind === 'image' ? 'image' : 'video'} u-jumbotron${block.overlay === false ? '' : ' u-jumbotron--overlay'} ${className}`.trim()}
            style={rootStyle}
          >
            {kind === 'image' && block.imageLinkUrl && (
              <SmartLink href={block.imageLinkUrl} className="hero_imageLink hero_imageShim">
                <p className="hidden">{block.heading}</p>
              </SmartLink>
            )}
            {kind === 'iframe' && block.embedUrl && (
              <LandingHeroMedia
                kind="iframe"
                src={block.embedUrl}
                title={block.heading || block.hiddenTitle}
                pauseLabel={block.pauseLabel}
              />
            )}
            {kind === 'video' && mediaUrl(block.video) && (
              <LandingHeroMedia
                kind="video"
                src={mediaUrl(block.video)!}
                poster={img}
                pauseLabel={block.pauseLabel}
              />
            )}
            <div className="hero_content u-jumbotron_content">
              {block.heading && (
                <h2 className="hero_heading u-jumbotron_heading">
                  {block.headingUrl ? (
                    <SmartLink href={block.headingUrl}>
                      <span>{block.heading}</span>
                    </SmartLink>
                  ) : (
                    <span>{block.heading}</span>
                  )}
                </h2>
              )}
              {(block.text || block.links?.length > 0) && (
                <div className="hero_text u-jumbotron_text">
                  {block.text && <p>{block.text}</p>}
                  {block.links?.map((l: any, i: number) => (
                    <SmartLink key={i} href={l.url} newTab={l.newTab} className="hero_cta">
                      {l.label}
                    </SmartLink>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )
    }

    /* ------------------------------------------------ layouts */
    case 'sidebarPageLayout': {
      const { className, style } = blockStyle(block, { className: 'mainContent u-flex--large u-wrapper u-clearfix' })
      const hasNav = block.sidebarLinks?.length > 0
      const hasSide = block.sidebar?.length > 0
      const isSticky = Boolean(block.stickySidebar)
      const isCard = Boolean(block.sidebarCardStyle)
      const topOffset = typeof block.stickyTopOffset === 'number' ? block.stickyTopOffset : 100

      const asideStyle: React.CSSProperties = isSticky
        ? ({ '--sidebar-sticky-top': `${topOffset}px` } as React.CSSProperties)
        : {}

      return (
        <div id="mainContent" className={className} style={style}>
          {(hasNav || hasSide) && (
            <aside
              className={`mainContent_aside u-flexItem--largeExtra ${isSticky ? 'mainContent_aside--sticky' : ''}`}
              style={asideStyle}
            >
              {hasNav && (
                <SectionNav
                  title={block.sidebarTitle}
                  links={block.sidebarLinks}
                  isCard={isCard}
                  cardBg={block.sidebarCardBg}
                  cardBorderColor={block.sidebarCardBorderColor}
                  cardActiveColor={block.sidebarCardActiveColor}
                  cardLinkColor={block.sidebarCardLinkColor}
                  cardHoverBg={block.sidebarCardHoverBg}
                  cardShadow={block.sidebarCardShadow}
                />
              )}
              {ctx.renderChildren(block.sidebar)}
            </aside>
          )}
          <div className="mainContent_well u-flexItem--largeExtra">
            {block.mainHeading && (
              <h2 id="content-title" className="mainContent_heading">
                {block.mainHeading}
              </h2>
            )}
            {ctx.renderChildren(block.main)}
          </div>
        </div>
      )
    }

    case 'fullContent': {
      const { className, style } = blockStyle(block, {
        className: `mainContent fullContent${block.flush ? ' mainContent--flush' : ''}`,
      })
      return (
        <div className={className} style={style}>
          {ctx.renderChildren(block.blocks, true)}
        </div>
      )
    }

    case 'contentBand': {
      const { className, style } = blockStyle(block, { className: 'fullContent-band u-clearfix' })
      return (
        <div className={className} style={style}>
          {ctx.renderChildren(block.blocks, true)}
        </div>
      )
    }

    case 'twoColumn': {
      const r = block.ratio === 'large' ? 'large' : 'mid'
      const { className, style } = blockStyle(block, { className: `u-flex--${r}` })
      return (
        <div className={className} style={style}>
          {block.columns?.map((c: any, i: number) => {
            const kids = ctx.renderChildren(c.blocks)
            return (
              <div key={i} className={`u-flexItem--${r}`}>
                {c.band ? (
                  <div className="fullContent-band u-clearfix">
                    <div className="u-wrapper">{kids}</div>
                  </div>
                ) : (
                  kids
                )}
              </div>
            )
          })}
        </div>
      )
    }

    /* ------------------------------------------------ prose */
    case 'richText':
      return (
        <Styled block={block}>
          <RichText data={block.content} />
        </Styled>
      )

    case 'divider':
      return block.style === 'heavy' ? (
        <hr className="hr-heavy" />
      ) : block.style === 'plain' ? (
        <hr />
      ) : (
        <hr className="hr-teal hr-medium" />
      )

    case 'stylizedHeader': {
      const Tag = (block.level === 'h3' ? 'h3' : 'h2') as 'h2' | 'h3'
      return (
        <Styled block={block}>
          <div className={block.centered ? 'stylized-header-container--centered' : 'stylized-header-container'}>
            <Tag className="stylized-header" id={block.anchorId || undefined}>
              <span>{block.text}</span>
            </Tag>
          </div>
        </Styled>
      )
    }

    /* ------------------------------------------------ media */
    case 'mediaImage': {
      const src = mediaUrl(block.image)
      if (!src) return null
      const base = block.size === 'plain' ? 'snippetMedia' : `snippetMedia--${block.size || 'medium'}`
      const cls = block.align === 'left' || block.align === 'right' ? `${base}-${block.align}` : base
      const img = <Img m={block.image} />
      return (
        <div className={cls} style={block.centered ? { marginLeft: 'auto', marginRight: 'auto' } : undefined}>
          {block.linkUrl ? <SmartLink href={block.linkUrl}>{img}</SmartLink> : img}
          {block.caption && <p className="snippetMedia_caption">{block.caption}</p>}
        </div>
      )
    }

    case 'embed': {
      const frame = (
        <iframe
          title={block.title}
          src={block.src}
          width={block.width || undefined}
          height={block.height || undefined}
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
        />
      )
      return block.wrap === false ? frame : <div className="u-media">{frame}</div>
    }

    case 'imageGrid': {
      const simple = block.kind === 'snippetGrid'
      const cols = block.columns || '3'
      return (
        <Styled block={block}>
          <div
            className={
              simple ? 'snippetItem snippetGrid u-flex--large u-wrapper' : `snippetImageGrid--${cols} u-flex--mid`
            }
          >
            {block.items?.map((it: any, i: number) => (
              <div
                key={i}
                className={simple ? 'snippetGrid_item u-flexItem--large' : 'snippetImageGrid_item u-flexItem--mid'}
              >
                <Img m={it.image} />
                {it.caption && (
                  <p className="media-caption">
                    <Lines text={it.caption} />
                  </p>
                )}
                {it.linkLabel && it.linkUrl && (
                  <p>
                    <MoreLink href={it.linkUrl} newTab={it.newTab}>
                      {it.linkLabel}
                    </MoreLink>
                  </p>
                )}
              </div>
            ))}
          </div>
        </Styled>
      )
    }

    case 'rotator':
      return (
        <Rotator
          prefix="snippetRotator"
          rootClass="snippetItem snippetRotator"
          slides={(block.slides || []).map((s: any) => ({
            src: mediaUrl(s.image),
            alt: mediaAlt(s.image),
            url: s.url,
            caption: s.caption,
          }))}
          prevLabel={block.prevLabel}
          nextLabel={block.nextLabel}
          slideLabel={block.slideLabel}
        />
      )

    case 'imageBanner': {
      const src = mediaUrl(block.image)
      if (!src) return null
      return (
        <div
          className="imageSection"
          style={{ background: `${cssUrl(src)} no-repeat center center`, backgroundSize: 'cover' }}
        >
          {block.text && <p className="hidden">{block.text}</p>}
        </div>
      )
    }

    case 'featureBanner': {
      const inner = (
        <div className="jumbotron-content u-wrapper">
          <p>{block.text}</p>
        </div>
      )
      return (
        <div className="jumbotron">
          <div className="jumbotron-image">
            <Img m={block.image} fallbackAlt={block.text} />
          </div>
          {block.url ? (
            <SmartLink href={block.url} newTab={block.newTab} className="jumbotron-link">
              {inner}
            </SmartLink>
          ) : (
            inner
          )}
        </div>
      )
    }

    /* ------------------------------------------------ text + image */
    case 'snippetCallout': {
      const H = (block.headingLevel === 'h3' ? 'h3' : 'h2') as 'h2' | 'h3'
      const rev = !!block.reverse
      const img = <Img m={block.image} />
      const node = (
        <div
          className={`${rev ? '' : 'snippetItem '}snippetCallout${block.top ? ' snippetCallout--top' : ''} u-flex--large${rev ? ' u-flex--reverse' : ''} u-wrapper`}
        >
          <div className="snippetCallout_text u-flexItem--largeExtra">
            {block.heading && (
              <H className={H === 'h2' ? 'snippetHeading' : undefined}>
                {block.headingUrl ? <SmartLink href={block.headingUrl}>{block.heading}</SmartLink> : block.heading}
              </H>
            )}
            <RichText data={block.body} />
            {block.links?.map((l: any, i: number) => (
              <p key={i}>
                <MoreLink href={l.url} newTab={l.newTab}>
                  {l.label}
                </MoreLink>
              </p>
            ))}
          </div>
          {mediaUrl(block.image) && (
            <div className="snippetCallout_image u-flexItem--largeExtra">
              {block.imageUrl ? <SmartLink href={block.imageUrl}>{img}</SmartLink> : img}
            </div>
          )}
        </div>
      )
      return (
        <Styled block={block}>{block.band ? <div className="fullContent-band u-clearfix">{node}</div> : node}</Styled>
      )
    }

    case 'secondaryContent':
      return (
        <Styled block={block}>
          <div className="u-wrapper--lg">
            <div className="secondaryContent u-flex--large">
              {mediaUrl(block.image) && (
                <div className="secondaryContent_image u-flexItem--largeExtra">
                  <SmartLink href={block.url} newTab={block.newTab} className="secondaryContent_link">
                    <Img m={block.image} fallbackAlt={block.heading} />
                  </SmartLink>
                </div>
              )}
              <div className="secondaryContent_well u-flexItem--largeExtra">
                <h2 className="secondaryContent_heading">
                  <SmartLink href={block.url} newTab={block.newTab} className="secondaryContent_link">
                    {block.heading}
                  </SmartLink>
                </h2>
                <div className="secondaryContent_text">
                  <RichText data={block.body} />
                </div>
              </div>
            </div>
          </div>
        </Styled>
      )

    case 'highlightedContent': {
      const v = block.variant || 'default'
      const hasImg = !!mediaUrl(block.image)
      const btnUrl = block.buttonUrl || block.headingUrl
      const headText = block.headingLine1 ? (
        <>
          <span className="highlighted-content_headingText--1">{block.headingLine1}</span>
          <br />
          <span className="hidden">&nbsp;</span>
          <span className="highlighted-content_headingText--2">{block.heading}</span>
        </>
      ) : (
        <span className="highlighted-content_headingText">{block.heading}</span>
      )
      return (
        <Styled block={block} opts={{ className: `highlighted-content--${v}` }}>
          <div className={`highlighted-content_inner u-wrapper u-flex--large${block.reverse ? ' u-flex--reverse' : ''}`}>
            <div className="highlighted-content_well u-flexItem--largeExtra">
              <h2 className="highlighted-content_heading u-center">
                {block.headingUrl ? (
                  <SmartLink href={block.headingUrl} newTab={block.newTab} className="highlighted-content_headingLink">
                    {headText}
                  </SmartLink>
                ) : (
                  headText
                )}
              </h2>
              {block.text && <p className="highlighted-content_text u-center">{block.text}</p>}
              {block.buttonLabel && btnUrl && (
                <p className="highlighted-content_btn u-center">
                  <SmartLink href={btnUrl} newTab={block.newTab} className="u-btn">
                    {block.buttonLabel}
                  </SmartLink>
                </p>
              )}
            </div>
            {hasImg && (
              <div className="highlighted-content_image u-flexItem--largeExtra">
                {block.headingUrl ? (
                  <SmartLink href={block.headingUrl} newTab={block.newTab} className="highlighted-content_imageLink">
                    <Img m={block.image} />
                  </SmartLink>
                ) : (
                  <Img m={block.image} />
                )}
              </div>
            )}
          </div>
        </Styled>
      )
    }

    /* ------------------------------------------------ CTA + widgets */
    case 'ctaGrid': {
      const v = block.variant === 'largeExtra' ? ' ctaRegion--largeExtra' : block.variant === 'highlighted' ? ' ctaRegion--highlighted' : ''
      const { className, style } = blockStyle(block, {
        className: `widgetRegion ctaRegion${v}${block.constrain ? ' u-wrapper' : ''}`,
      })
      return (
        <div className={className} style={style}>
          <RegionHeading text={block.heading} hidden={block.hideHeading} />
          <div className="widgets">
            <div className="widget widget--1">
              <div className={`widget_content ctas${block.pop ? ' ctas--pop' : ''}`}>
                <CtaTiles items={block.items || []} />
              </div>
            </div>
          </div>
        </div>
      )
    }

    case 'widgetRegion': {
      const { className, style } = blockStyle(block, {
        className: `widgetRegion${block.constrain ? ' u-wrapper' : ''}`,
      })
      return (
        <div className={className} style={style}>
          <RegionHeading text={block.heading} hidden={block.hideHeading} />
          <div className="widgets">
            {block.widgets?.map((w: any, i: number) => (
              <div key={i} className={`widget widget--${w.width || '1'}`}>
                {w.name && (
                  <h2 className="widget_name">
                    <span>
                      {w.nameUrl ? (
                        <SmartLink href={w.nameUrl} className="widget_nameLink">
                          {' '}
                          {w.name}{' '}
                        </SmartLink>
                      ) : (
                        w.name
                      )}
                    </span>
                  </h2>
                )}
                {w.type === 'text' && (
                  <div className={`widget_content widget_text${w.condensed ? ' widget_text--condensed' : ''}`}>
                    <RichText data={w.body} />
                    {w.buttonLabel && w.buttonUrl && (
                      <p>
                        <SmartLink href={w.buttonUrl} className="widget_textLink u-btn">
                          {w.buttonLabel}
                        </SmartLink>
                      </p>
                    )}
                  </div>
                )}
                {w.type === 'buttons' && (
                  <div className="widget_content widget_buttons">
                    <ul className="u-list">
                      {w.buttons?.map((b: any, k: number) => (
                        <li key={k} className="widget_button">
                          <SmartLink href={b.url} newTab={b.newTab} className="u-btn">
                            {' '}
                            {b.label}{' '}
                          </SmartLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {w.type === 'feature' && (
                  <div className="widget_content widget_feature">
                    {w.imageUrl ? (
                      <SmartLink href={w.imageUrl} className="widget_featureLink">
                        <Img m={w.image} className="widget_featureImage" />
                      </SmartLink>
                    ) : (
                      <Img m={w.image} className="widget_featureImage" />
                    )}
                    {w.featureText && <p className="widget_featureText">{w.featureText}</p>}
                  </div>
                )}
                {w.type === 'news' && (
                  <div className="widget_content widget_newsBlock">
                    {w.items?.map((it: any, k: number) => (
                      <article key={k} className="widget_newsItem u-clearfix">
                        {mediaUrl(it.image) && (
                          <div className="widget_newsThumbnail">
                            <SmartLink href={it.url} newTab={it.newTab} className="widget_newsThumbnailLink">
                              <Img m={it.image} />
                            </SmartLink>
                          </div>
                        )}
                        <div className="widget_newsText">
                          <h3 className="widget_newsHeadline">
                            <SmartLink href={it.url} newTab={it.newTab} className="widget_newsHeadlineLink">
                              {' '}
                              {it.title}{' '}
                            </SmartLink>
                          </h3>
                          {it.summary && <p>{it.summary}</p>}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )
    }

    case 'featureRegion':
      return (
        <Styled block={block}>
          <div className="featureRegion u-flex--large u-wrapper">
            <div className="featureRegion_rotator u-flexItem--largeExtra">
              <Rotator
                prefix="u-rotator"
                rootClass="featureRotator u-rotator"
                slides={(block.slides || []).map((s: any) => ({
                  src: mediaUrl(s.image),
                  alt: mediaAlt(s.image),
                  url: s.url,
                  newTab: s.newTab,
                  caption: s.text,
                }))}
                prevLabel={block.prevLabel}
                nextLabel={block.nextLabel}
                slideLabel={block.slideLabel}
              />
            </div>
            <div className="featureRegion_widget u-flexItem--largeExtra">
              <div className="widget widget--1">
                {block.widgetName && (
                  <h2 className="widget_name">
                    <span>
                      {block.widgetNameUrl ? (
                        <SmartLink href={block.widgetNameUrl} className="widget_nameLink">
                          {block.widgetName}
                        </SmartLink>
                      ) : (
                        block.widgetName
                      )}
                    </span>
                  </h2>
                )}
                {block.newsItems?.length > 0 && (
                  <div className="widget_content widget_news">
                    <ol className="u-list">
                      {block.newsItems.map((n: any, k: number) => (
                        <li key={k} className="widget_newsItem">
                          <p className="widget_newsHeadline">
                            <SmartLink href={n.url} newTab={n.newTab} className="widget_newsHeadlineLink">
                              {n.title}
                            </SmartLink>
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {block.ctas?.length > 0 && (
                  <div className="widget_content ctas">
                    <CtaTiles items={block.ctas} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </Styled>
      )

    /* ------------------------------------------------ small snippets */
    case 'infoSection':
      return (
        <Styled block={block}>
          <section className="infoSection">
            <h3 className="infoSection_heading">{block.heading}</h3>
            {block.description && <p>{block.description}</p>}
            <ul className="infoSection_items u-list">
              {block.items?.map((it: any, i: number) => (
                <li key={i} className="infoSection_item">
                  <MoreLink href={it.url} newTab={it.newTab} className="infoSection_link u-more">
                    {it.label}
                  </MoreLink>
                  {it.badge && <span className="badge">{it.badge}</span>}
                </li>
              ))}
            </ul>
          </section>
        </Styled>
      )

    case 'buttonRow':
      return (
        <Styled block={block}>
          <p style={block.centered ? { textAlign: 'center' } : undefined}>
            {block.buttons?.map((b: any, i: number) => (
              <React.Fragment key={i}>
                {i > 0 && ' '}
                <SmartLink href={b.url} newTab={b.newTab} className="snippetButton">
                  {b.label}
                </SmartLink>
              </React.Fragment>
            ))}
          </p>
        </Styled>
      )

    case 'blockquote':
      return (
        <Styled block={block}>
          <blockquote className="c-blockquote">
            <div className="c-blockquote_content">
              <span className="c-blockquote_icon u-icon">
                <Svg html={miscIcons.quoteOpen} />
              </span>
              <p className="c-blockquote_text">{block.text}</p>
              {block.attribution && <p className="c-blockquote_attribution">{block.attribution}</p>}
              <span className="c-blockquote_icon u-icon">
                <Svg html={miscIcons.quoteClose} />
              </span>
            </div>
          </blockquote>
        </Styled>
      )

    case 'calloutText':
      return (
        <Styled block={block}>
          <div className={`c-calloutText${block.green ? ' c-calloutText--green' : ''}`}>
            {block.heading && <h5 className="c-calloutText_heading">{block.heading}</h5>}
            <div className="c-calloutText_text">
              <RichText data={block.body} />
            </div>
          </div>
        </Styled>
      )

    case 'dataTable': {
      const defaultVAlign = block.verticalAlign && block.verticalAlign !== 'default' ? block.verticalAlign : 'top'
      const defaultHAlign = block.align && block.align !== 'default' ? block.align : undefined

      return (
        <Styled block={block}>
          <table className={block.striped === false ? undefined : 'table-bordered-striped'}>
            {block.headers?.length > 0 && (
              <thead>
                <tr>
                  {block.headers.map((h: any, i: number) => {
                    const hVAlign = h.verticalAlign && h.verticalAlign !== 'default' ? h.verticalAlign : defaultVAlign
                    const hHAlign = h.align && h.align !== 'default' ? h.align : undefined
                    const hStyle: React.CSSProperties = {
                      ...(h.shaded ? { backgroundColor: '#dce7e4' } : {}),
                      ...(hVAlign ? { verticalAlign: hVAlign } : {}),
                      ...(hHAlign ? { textAlign: hHAlign } : {}),
                    }
                    return (
                      <th
                        key={i}
                        scope="col"
                        style={Object.keys(hStyle).length ? hStyle : undefined}
                      >
                        {h.text}
                      </th>
                    )
                  })}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows?.map((r: any, i: number) => {
                const rowVAlign = r.verticalAlign && r.verticalAlign !== 'default' ? r.verticalAlign : defaultVAlign
                const rowHAlign = r.align && r.align !== 'default' ? r.align : defaultHAlign

                return (
                  <tr key={i}>
                    {r.cells?.map((c: any, k: number) => {
                      const Cell = (c.isHeader ? 'th' : 'td') as 'th' | 'td'
                      const cellVAlign = c.verticalAlign && c.verticalAlign !== 'default' ? c.verticalAlign : rowVAlign
                      const cellHAlign = c.align && c.align !== 'default' ? c.align : rowHAlign

                      const cellStyle: React.CSSProperties = {
                        ...(c.shaded ? { backgroundColor: '#dce7e4' } : {}),
                        ...(cellVAlign ? { verticalAlign: cellVAlign } : {}),
                        ...(cellHAlign ? { textAlign: cellHAlign } : {}),
                      }

                      const t = c.url ? <SmartLink href={c.url}>{c.text}</SmartLink> : <Lines text={c.text} />
                      return (
                        <Cell
                          key={k}
                          scope={c.isHeader ? 'row' : undefined}
                          style={Object.keys(cellStyle).length ? cellStyle : undefined}
                        >
                          {c.bold ? <strong>{t}</strong> : t}
                        </Cell>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Styled>
      )
    }

    case 'dateList':
      return (
        <>
          {block.items?.map((it: any, i: number) => (
            <div key={i} className="dateItem">
              <SmartLink href={it.url} className="dateItem_link u-clearfix u-more">
                <h3 className="dateItem_heading">{it.heading}</h3>
                <div className="dateItem_block">
                  <p className="dateItem_month">
                    <abbr title={it.monthFull} aria-hidden="true">
                      {it.monthAbbr}
                    </abbr>
                    <span className="hidden">{it.monthFull}</span>
                  </p>
                  <p className="dateItem_day">{it.day}</p>
                </div>
                {it.summary && <p className="dateItem_summary">{it.summary}</p>}
                {it.actionLabel && (
                  <p className="dateItem_action">
                    {it.actionLabel}
                    <span className="u-more_icon u-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                        <path
                          fill="currentColor"
                          d="M190.5 66.9l22.2-22.2c9.4-9.4 24.6-9.4 33.9 0L441 239c9.4 9.4 9.4 24.6 0 33.9L246.6 467.3c-9.4 9.4-24.6 9.4-33.9 0l-22.2-22.2c-9.5-9.5-9.3-25 .4-34.3L311.4 296H24c-13.3 0-24-10.7-24-24v-32c0-13.3 10.7-24 24-24h287.4L190.9 101.2c-9.8-9.3-10-24.8-.4-34.3z"
                        />
                      </svg>
                    </span>
                  </p>
                )}
              </SmartLink>
            </div>
          ))}
        </>
      )

    case 'accordion':
      return (
        <Styled block={block}>
          {block.items?.map((it: any, i: number) => (
            <Toggle key={i} title={it.title} startOpen={it.startOpen}>
              {ctx.renderChildren(it.blocks, true)}
            </Toggle>
          ))}
        </Styled>
      )

    case 'profileCards': {
      const s = blockStyle(block, {
        section: true,
        fallback: 'section--white',
        className: 'section profile-cards-section',
      })
      const alignClass = `text-${block.headingAlignment || 'left'}`
      const colsClass = `cols-${block.columns || '3'}`

      const accentColor =
        block.accentLineColor === 'custom' && block.accentLineColorCustom
          ? block.accentLineColorCustom
          : block.accentLineColor === 'primary'
          ? 'var(--color-primary-usfgreen, #652B7C)'
          : block.accentLineColor === 'secondary'
          ? 'var(--color-secondary-evergreen, #005432)'
          : block.accentLineColor === 'gold'
          ? 'var(--color-primary-gold, #CFC493)'
          : block.accentLineColor === 'apple'
          ? 'var(--color-accent-apple, #9CCB3B)'
          : block.accentLineColor === 'slate'
          ? '#102A43'
          : 'var(--color-accent-sky, #29AFCE)'

      const avatarBg =
        block.avatarBgColor === 'custom' && block.avatarBgColorCustom
          ? block.avatarBgColorCustom
          : block.avatarBgColor === 'light-slate'
          ? '#EEF2F6'
          : block.avatarBgColor === 'sand'
          ? 'var(--color-secondary-sand, #F5EFF8)'
          : block.avatarBgColor === 'primary'
          ? 'var(--color-primary-usfgreen, #652B7C)'
          : block.avatarBgColor === 'white'
          ? '#FFFFFF'
          : 'linear-gradient(180deg, #F0F4F8 0%, #E2E8F0 75%, #CBD5E1 100%)'

      const avatarTextColor =
        block.avatarTextColor === 'custom' && block.avatarTextColorCustom
          ? block.avatarTextColorCustom
          : block.avatarTextColor === 'primary'
          ? 'var(--color-primary-usfgreen, #652B7C)'
          : block.avatarTextColor === 'secondary'
          ? 'var(--color-secondary-evergreen, #005432)'
          : block.avatarTextColor === 'white'
          ? '#FFFFFF'
          : '#102A43'

      const customStyles: React.CSSProperties = {
        ...s.style,
        ['--pc-accent-color' as any]: accentColor,
        ['--pc-avatar-bg' as any]: avatarBg,
        ['--pc-avatar-color' as any]: avatarTextColor,
      }

      const defaultProfiles = [
        {
          name: 'Priyal Gupta',
          initials: 'PG',
          role: 'SOFTWARE DEVELOPER @SAMARTH EGOV',
          subtitle: 'M.Sc., University of Delhi',
          linkUrl: '#',
          linkLabel: 'View Profile',
        },
        {
          name: 'Rahul Chawla',
          initials: 'RC',
          role: 'SOFTWARE ENGINEER @TRUMINDS SOFTWARE SYSTEMS',
          subtitle: 'M.Sc., University of Delhi',
          linkUrl: '#',
          linkLabel: 'View Profile',
        },
        {
          name: 'Shilpi',
          initials: 'S',
          role: 'RESEARCH INTERN',
          subtitle: 'B.Sc., University of Delhi',
          linkUrl: '#',
          linkLabel: 'View Profile',
        },
      ]

      const cardsList = Array.isArray(block.cards) && block.cards.length > 0 ? block.cards : defaultProfiles
      const hasViewAll =
        block.showViewAll && Boolean(block.viewAllText && String(block.viewAllText).trim() && block.viewAllUrl)

      return (
        <section key={uid} className={s.className} style={customStyles}>
          <div className="section__inner container">
            {(block.eyebrow || block.heading || block.subtitle || hasViewAll) && (
              <div className={`profile-cards-header ${alignClass}`}>
                {block.eyebrow && <span className="profile-cards-eyebrow">{block.eyebrow}</span>}
                {block.heading && <h2 className="profile-cards-heading">{block.heading}</h2>}
                {block.subtitle && <p className="profile-cards-subtitle">{block.subtitle}</p>}
                {hasViewAll && (
                  <div className="profile-cards-header-action">
                    <SmartLink href={block.viewAllUrl} className="arrow-link">
                      <span className="arrow-link__content">
                        <span className="arrow-link__text">{block.viewAllText}</span>
                        <span className="arrow-link__icon u-icon">{PROFILE_ARROW}</span>
                      </span>
                    </SmartLink>
                  </div>
                )}
              </div>
            )}
            <div className={`profile-cards-grid ${colsClass}`}>
              {cardsList.map((card: any, i: number) => {
                const imgSrc = mediaUrl(card.image)
                const initials = getCardInitials(card.name, card.initials)
                const showLink = card.showLink !== false && Boolean(card.linkLabel && card.linkUrl)

                return (
                  <article key={card.id || i} className="profile-card">
                    <div className="profile-card__media">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={card.imageAlt || card.name || 'Profile photo'}
                          className="profile-card__image"
                          loading="lazy"
                        />
                      ) : (
                        <span className="profile-card__initials">{initials}</span>
                      )}
                      {card.badge && <span className="profile-card__badge">{card.badge}</span>}
                    </div>
                    <div className="profile-card__body">
                      {card.role && <p className="profile-card__role">{card.role}</p>}
                      <h3 className="profile-card__name">{card.name}</h3>
                      <div className="profile-card__accent-bar" />
                      {card.subtitle && <p className="profile-card__subtitle">{card.subtitle}</p>}
                      {card.bio && <p className="profile-card__bio">{card.bio}</p>}
                      {showLink && (
                        <div className="profile-card__footer">
                          <SmartLink
                            href={card.linkUrl}
                            newTab={card.isExternal}
                            className="profile-card__link"
                          >
                            <span>{card.linkLabel}</span>
                            {PROFILE_ARROW}
                          </SmartLink>
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>
      )
    }

    case 'directoryGrid': {
      const { className, style } = blockStyle(block, {
        section: false,
        contrast: 'auto',
      })
      return (
        <div key={uid} className={className} style={style}>
          <DirectoryGrid {...block} />
        </div>
      )
    }

    case 'ebookCatalog': {
      const { className, style } = blockStyle(block, {
        section: false,
        contrast: 'auto',
      })
      return (
        <div key={uid} className={className} style={style}>
          <EbookCatalog {...block} />
        </div>
      )
    }

    case 'newsUpdates': {
      const { className, style } = blockStyle(block, {
        section: false,
        contrast: 'auto',
      })
      return (
        <div key={uid} className={className} style={style}>
          <NewsUpdates
            block={block}
            uid={uid}
            initialNews={ctx.latestNews}
            initialEvents={ctx.upcomingEvents}
          />
        </div>
      )
    }

    default:
      return null
  }
}
