import React from 'react'
import { AudienceGateway } from '../AudienceGateway'
import { VideoGrid } from './Interactive'
import { NewsUpdates } from './NewsUpdates'
import { Ctx, SmartLink, blockStyle, mediaAlt, mediaUrl } from './util'
import { HEX_RE } from '@/globals/fields'

const ChevronLinks: React.FC<{ links?: any[]; inline?: boolean }> = ({ links, inline }) =>
  links && links.length > 0 ? (
    <ul
      className={`link-list ${inline ? 'link-list--inline' : 'link-list--alt'} chevrons-list chevrons-list_apple`}
      role="list"
    >
      {links.map((l, i) => (
        <li key={i}>
          <SmartLink href={l.url} newTab={l.newTab}>
            {l.label}
          </SmartLink>
        </li>
      ))}
    </ul>
  ) : null

const ARROW = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
    <path
      fill="currentColor"
      d="M566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3C348.8 149.8 348.8 170.1 361.3 182.6L466.7 288L96 288C78.3 288 64 302.3 64 320C64 337.7 78.3 352 96 352L466.7 352L361.3 457.4C348.8 469.9 348.8 490.2 361.3 502.7C373.8 515.2 394.1 515.2 406.6 502.7L566.6 342.7z"
    />
  </svg>
)

const Card: React.FC<{ featured?: boolean; badge?: string; title: string; excerpt?: string; src?: string; alt?: string; url?: string; newTab?: boolean }> = ({
  featured,
  badge,
  title,
  excerpt,
  src,
  alt,
  url,
  newTab,
}) => (
  <div
    className={`card${featured ? ' card--featured' : ''} card--usfgreen${featured ? '' : ' animate animate--stagger animate--slide-in'}`}
  >
    {src && (
      <div className="card__image">
        <img loading="lazy" src={src} alt={alt || title} />
      </div>
    )}
    <div className="card__content">
      {badge && <div className="card__category">{badge}</div>}
      <h3 className="card__heading">
        <SmartLink href={url} newTab={newTab} className="card__link">
          {title}
        </SmartLink>
      </h3>
      {excerpt && (
        <div className="card__description">
          <p>{excerpt}</p>
        </div>
      )}
    </div>
  </div>
)

/** Section heading row used by several homepage blocks. */
const Section: React.FC<{ block: any; id?: string; fallback?: string; className?: string; inner?: string; children: React.ReactNode }> = ({
  block,
  id,
  fallback,
  className,
  inner = 'section__inner grid grid-col-12-sm gap-5 container',
  children,
}) => {
  const s = blockStyle(block, { section: true, fallback, className: `section ${className || ''}`.trim() })
  return (
    <div id={id} className={s.className} style={s.style}>
      <div className={inner}>{children}</div>
    </div>
  )
}

export function renderHomeBlock(block: any, _uid: string, ctx: Ctx): React.ReactNode {
  switch (block.blockType) {
    case 'audienceGateway': {
      const { className, style } = blockStyle(block)
      // Dropdown & button colours -> CSS variables read by the .audience-gateway rules (styles.css).
      const AG_VARS: [string, string][] = [
        ['agLabelColor', '--ag-label'],
        ['agSelectBorder', '--ag-select-border'],
        ['agSelectBg', '--ag-select-bg'],
        ['agSelectText', '--ag-select-text'],
        ['agListBg', '--ag-list-bg'],
        ['agListText', '--ag-list-text'],
        ['agHoverBg', '--ag-hover-bg'],
        ['agHoverText', '--ag-hover-text'],
        ['agButtonBg', '--ag-button-bg'],
        ['agButtonText', '--ag-button-text'],
        ['agButtonHoverBg', '--ag-button-hover-bg'],
        ['agButtonHoverText', '--ag-button-hover-text'],
      ]
      const agStyle: Record<string, string> = {}
      for (const [field, v] of AG_VARS) {
        const val = block[field]
        if (typeof val === 'string' && HEX_RE.test(val)) agStyle[v] = val
      }
      // Highlight colours need the customisable <select> (appearance: base-select); only opt in when set,
      // so the default dropdown keeps the browser's native rendering.
      const customList = Boolean(agStyle['--ag-hover-bg'] || agStyle['--ag-hover-text'])
      return (
        <AudienceGateway
          title={block.title}
          options={block.options}
          buttonLabel={block.buttonLabel}
          buttonSrPrefix={block.buttonSrPrefix}
          className={`${className}${customList ? ' audience-gateway--custom-list' : ''}`.trim()}
          style={{ ...style, ...agStyle } as React.CSSProperties}
        />
      )
    }

    case 'trendingHighlights':
      return (
        <Section block={block} id="trending-highlights" fallback="section--white" inner="section__inner section__inner--small grid grid-col-12-sm gap-5 container">
          <div className="section__text grid-col-span-8-sm">
            {block.heading && <h2 className="section__heading">{block.heading}</h2>}
          </div>
          <div className="section__columns grid-col-span-12-sm">
            <div className="section__column">
              <div className="card-group animate-group">
                {block.cards?.map((c: any, i: number) => (
                  <Card
                    key={i}
                    badge={c.badge}
                    title={c.title}
                    excerpt={c.excerpt}
                    src={mediaUrl(c.image)}
                    alt={mediaAlt(c.image, c.title)}
                    url={c.linkUrl}
                    newTab={c.newTab}
                  />
                ))}
              </div>
            </div>
          </div>
        </Section>
      )

    case 'builtForFuture':
      return (
        <Section
          block={block}
          fallback="section--usfgreen section--dark section--connected-lines-left section--top-desc-tint"
          inner="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container"
        >
          <div className="section__media grid-col-span-8-sm">
            {mediaUrl(block.image) && (
              <img loading="lazy" className="section__media-image" src={mediaUrl(block.image)} alt={mediaAlt(block.image)} />
            )}
          </div>
          <div className="section__text grid-col-span-4-sm">
            {block.headline && <h2 className="section__heading">{block.headline}</h2>}
            {block.body && (
              <div className="section__description">
                <p>{block.body}</p>
              </div>
            )}
            <div className="section__cta">
              {block.buttonText && block.buttonUrl && (
                <p>
                  <SmartLink href={block.buttonUrl} className="button button--primary">
                    {block.buttonText}
                  </SmartLink>
                </p>
              )}
              <ChevronLinks links={block.links} />
            </div>
          </div>
        </Section>
      )

    case 'statsCounter':
      return (
        <Section block={block} fallback="section--sand section--top-desc-solid section--bottom-desc-solid">
          {block.heading && (
            <div className="section__text grid-col-span-12-sm text-center">
              <h2 className="section__heading">{block.heading}</h2>
            </div>
          )}
          <div className="section__columns grid-col-span-12-sm">
            <div className="section__column">
              <div className="stat-group stat-group--4 animate-group">
                {block.stats?.map((s: any, i: number) => (
                  <div key={i} className="stat animate animate--stagger animate--slide-in">
                    <span className="stat__value">{s.value}</span>
                    <span className="stat__text">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>
      )

    case 'liveLife': {
      const b = {
        ...block,
        backgroundPattern:
          block.backgroundPattern && block.backgroundPattern !== 'none' ? block.backgroundPattern : 'bull-watermark',
      }
      const rawCards = (block.cards || []).map((c: any) => ({
        title: c.title,
        src: mediaUrl(c.image),
        alt: mediaAlt(c.image, c.title),
        videoUrl: c.videoUrl,
      }))
      const defaultCards = [
        {
          title: 'Watch Homecoming at USF',
          src: '/assets/images/hoco-26-tb.jpeg',
          alt: 'Watch Homecoming at USF',
          videoUrl: 'https://www.youtube.com/embed/X7c-1-Kvaxk',
        },
        {
          title: 'Watch USF Week of Welcome',
          src: '/assets/images/wow-2026-live-the-bulls-life.jpeg',
          alt: 'Watch USF Week of Welcome',
          videoUrl: 'https://www.youtube.com/embed/HaSybFYvVoE',
        },
        {
          title: 'Watch Campus Scenes',
          src: '/assets/images/campus-2026-live-the-bulls-life.jpeg',
          alt: 'Watch Campus Scenes',
          videoUrl: 'https://www.instagram.com/reel/DcbbXS0ueI7/',
        },
        {
          title: 'Watch What Being a Bull Means',
          src: '/assets/images/what-bulls-mean-tbnl.jpeg',
          alt: 'Watch What Being a Bull Means',
          videoUrl: 'https://www.instagram.com/reel/Ddjm3Y_k_5E/',
        },
      ]
      const cards = rawCards.length >= 4 ? rawCards : [...rawCards, ...defaultCards.slice(rawCards.length)]
      const hasButton =
        block.showButton !== false &&
        Boolean(block.buttonText && String(block.buttonText).trim())
      const buttonUrl = block.buttonUrl || 'https://www.youtube.com/usfchannel'

      return (
        <Section block={b} fallback="section--white">
          <div className="section__text grid-col-span-8-sm grid-col-start-3-sm text-center">
            <h2 className="section__heading">{block.heading || 'Live the Bulls Life'}</h2>
            {block.subtitle && <p className="section__lead">{block.subtitle}</p>}
          </div>
          <div className="section__columns grid-col-span-12-sm">
            <div className="section__column">
              <VideoGrid closeLabel={block.closeLabel} cards={cards} />
            </div>
          </div>
          {hasButton && (
            <div className="section__link grid-col-span-4-sm grid-col-start-5-sm text-center">
              <p>
                <SmartLink href={buttonUrl} newTab className="button button--primary">
                  {block.buttonText}
                </SmartLink>
              </p>
            </div>
          )}
        </Section>
      )
    }

    case 'oneUsf':
      return (
        <Section
          block={block}
          fallback="section--usfgreen section--dark section--gradient-left"
          inner="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container"
        >
          <div className="section__media grid-col-span-8-sm">
            <div className="image-grid grid">
              {block.images?.map((it: any, i: number) =>
                mediaUrl(it.image) ? (
                  <div key={i} className="image-grid__item">
                    <img loading="lazy" src={mediaUrl(it.image)} alt={mediaAlt(it.image)} />
                  </div>
                ) : null,
              )}
            </div>
          </div>
          <div className="section__text grid-col-span-4-sm">
            {block.heading && <h2 className="section__heading">{block.heading}</h2>}
            {block.quote && (
              <div className="section__description">
                <p>{block.quote}</p>
              </div>
            )}
            <div className="section__cta">
              <ChevronLinks links={block.links} />
            </div>
          </div>
        </Section>
      )

    case 'eventsFeed': {
      const max = block.maxEvents || 3
      const live = ctx.upcomingEvents.slice(0, max).map((e: any) => ({
        title: e.title,
        url: e.url || (e.slug ? `/events/${e.slug}` : block.viewAllUrl),
        dateString:
          e.dateString ||
          (e.startDate ? new Date(e.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''),
        timeString: e.timeString,
      }))
      const events = live.length > 0 ? live : block.manualEvents || []
      const s = blockStyle(block, {
        section: true,
        fallback: 'section--evergreen section--dark',
        className:
          'section section--events section--image section--image-cover-cc section--image-overlay flex align-ai-center-sm flex-row-sm',
      })
      return (
        <div className={s.className} style={s.style}>
          <div className="section__inner container">
            <div className="section__text section__text--overlay-left flex-col-6-sm flex-col-4-md">
              {block.heading && <h2 className="section__heading">{block.heading}</h2>}
              <div className="section__description">
                <ol className="calendar-feed" role="list">
                  {events.map((e: any, i: number) => (
                    <li key={i} className="calendar-feed__item">
                      <SmartLink className="calendar-feed__link" href={e.url}>
                        {e.dateString && <div className="calendar-feed__date">{e.dateString}</div>}
                        <p className="calendar-feed__details">
                          <span className="calendar-feed__title">{e.title}</span>
                          {e.timeString && (
                            <>
                              <br />
                              <span className="calendar-feed__time">{e.timeString}</span>
                            </>
                          )}
                        </p>
                      </SmartLink>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="section__cta">
                <ChevronLinks
                  inline
                  links={[
                    ...(block.viewAllText && block.viewAllUrl ? [{ label: block.viewAllText, url: block.viewAllUrl }] : []),
                    ...(block.links || []),
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      )
    }

    case 'featuredNews': {
      const defaultArticles = [
        {
          title: 'USF reaches record $775 million in research funding, leading to more real-world impact and solutions',
          badge: 'Research',
          src: '/assets/images/research-homepage.jpg',
          alt: 'USF reaches record $775 million in research funding',
          url: '/news/2026/federal-support-private-investment-drive-usfs-record-775-million-in-research-funding.html',
        },
        {
          title: 'How USF’s partnership with Embarc Collective is opening doors for students',
          badge: 'Student Success',
          src: '/assets/images/embarc-homepage.jpg',
          alt: 'How USF partnership opening doors for students',
          url: '/news/2026/how-usfs-partnership-with-embarc-collective-is-opening-doors-for-students.html',
        },
        {
          title: 'New AI-powered mosquito trap could help curb dengue outbreaks',
          badge: 'Innovation',
          src: '/assets/images/homepage.jpg',
          alt: 'New AI-powered mosquito trap',
          url: '/news/2026/new-ai-powered-mosquito-trap-could-help-curb-dengue-outbreaks.html',
        },
        {
          title: 'USF-founded startup tests personalized hydration tracker with student-athletes',
          badge: 'Research',
          src: '/assets/images/syp-homepage.jpg',
          alt: 'USF-founded startup tests hydration tracker',
          url: '/news/2026/usf-founded-startup-tests-personalized-hydration-tracker-with-student-athletes.html',
        },
      ]
      const manual = block.cards && block.cards.length > 0
      let items: any[] = manual
        ? block.cards.map((c: any) => ({
            title: c.title,
            badge: c.category,
            src: mediaUrl(c.image),
            alt: mediaAlt(c.image, c.title),
            url: c.url,
            newTab: c.isExternal,
          }))
        : ctx.latestNews.slice(0, block.maxArticles || 4).map((n: any) => ({
            title: n.title,
            badge: n.category,
            src: mediaUrl(n.featuredImage),
            alt: mediaAlt(n.featuredImage, n.title),
            url: n.slug ? `/news/${n.slug}` : undefined,
          }))

      if (items.length < 4) {
        items = [...items, ...defaultArticles.slice(items.length)]
      }

      const hasViewAll =
        block.showViewAll !== false &&
        Boolean(block.viewAllText && String(block.viewAllText).trim())
      const viewAllUrl = block.viewAllUrl || '/news'

      return (
        <Section block={block} fallback="section--white" inner="section__inner section__inner--small grid grid-col-12-sm gap-5 container">
          <div className={`section__text ${hasViewAll ? 'grid-col-span-8-sm' : 'grid-col-span-12-sm'}`}>
            <h2 className="section__heading">{block.heading || 'Featured News'}</h2>
          </div>
          {hasViewAll && (
            <div className="section__link grid-col-span-4-sm grid-col-start-9-sm align-js-end-sm align-as-end-sm">
              <p>
                <SmartLink className="arrow-link" href={viewAllUrl}>
                  <span className="arrow-link__content">
                    <span className="arrow-link__text">{block.viewAllText}</span>
                    <span className="arrow-link__icon u-icon">{ARROW}</span>
                  </span>
                </SmartLink>
              </p>
            </div>
          )}
          <div className="section__columns grid-col-span-12-sm">
            <div className="section__column">
              <div className="card-group card-group--featured animate-group">
                {items.slice(0, 4).map((it, i) => (
                  <Card key={i} featured={i === 0} {...it} />
                ))}
              </div>
            </div>
          </div>
        </Section>
      )
    }

    case 'momentStartsNow': {
      const collageImg = mediaUrl(block.image) || '/assets/images/moment-starts-now-collage.jpg'
      const socialLinks =
        block.socialLinks && block.socialLinks.length > 0
          ? block.socialLinks
          : [
              { label: 'Instagram', url: 'https://www.instagram.com/usouthflorida/?hl=en', newTab: true },
              { label: 'YouTube', url: 'https://www.youtube.com/usfchannel', newTab: true },
              { label: 'Facebook', url: 'https://www.facebook.com/USouthFlorida/', newTab: true },
              { label: 'LinkedIn', url: 'https://www.linkedin.com/school/usouthflorida/posts/?feedView=all', newTab: true },
              { label: 'X', url: 'https://x.com/USouthFlorida', newTab: true },
            ]
      const b = {
        ...block,
        backgroundColor: block.backgroundColor || 'evergreen',
        textColor: block.textColor || 'white',
      }
      return (
        <Section
          block={b}
          fallback="section--evergreen section--dark section--top-desc-tint"
          inner="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container"
        >
          <div className="section__media grid-col-span-8-sm">
            <img
              loading="lazy"
              className="section__media-image"
              src={collageImg}
              alt={mediaAlt(block.image, 'A vibrant collage depicting university life: kayaking, discussions, gardening, cooking, city skyline, mascot cheering, research, and celebrations.')}
            />
          </div>
          <div className="section__text grid-col-span-4-sm">
            <h2 className="section__heading">{block.headline || 'Your Moment Starts Now'}</h2>
            <div className="section__description">
              <p>
                {block.subtitle ||
                  'Connect with us on social media to stay inspired by campus moments, student stories, and the people who make USF extraordinary.'}
              </p>
            </div>
            <div className="section__cta">
              <ChevronLinks links={socialLinks} />
            </div>
          </div>
        </Section>
      )
    }

    case 'newsUpdates': {
      return (
        <NewsUpdates
          key={_uid}
          block={block}
          uid={_uid}
          initialNews={ctx.latestNews}
          initialEvents={ctx.upcomingEvents}
        />
      )
    }

    default:
      return null
  }
}
