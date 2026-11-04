'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { HeroVideo } from './HeroVideo'
import { AudienceGateway } from './AudienceGateway'

export type BlockRendererProps = {
  blocks?: any[]
  latestNews?: any[]
  upcomingEvents?: any[]
}

// Helper to calculate CSS classes based on block styling fields
function getStyleClasses(block: any): string {
  const classes: string[] = []

  // Background color
  switch (block.backgroundColor) {
    case 'usfgreen':
      classes.push('section--usfgreen section--dark')
      break
    case 'evergreen':
      classes.push('section--evergreen section--dark')
      break
    case 'apple':
      classes.push('section--apple')
      break
    case 'gold':
      classes.push('section--gold')
      break
    case 'sand':
      classes.push('section--sand')
      break
    case 'dark':
      classes.push('section--dark')
      break
    case 'slate':
      classes.push('section--slate section--dark')
      break
    case 'transparent':
      classes.push('section--transparent')
      break
    default:
      classes.push('section--white')
  }

  // Background pattern
  switch (block.backgroundPattern) {
    case 'lines-left':
      classes.push('section--connected-lines-left')
      break
    case 'lines-right':
      classes.push('section--connected-lines-right')
      break
    case 'gradient-left':
      classes.push('section--gradient-left')
      break
    case 'gradient-right':
      classes.push('section--gradient-right')
      break
    case 'borders':
      classes.push('section--top-desc-solid section--bottom-desc-solid')
      break
    case 'bull-watermark':
      classes.push('section--image section--image-contain-bl')
      break
  }

  // Background image overlay
  if (block.backgroundOverlay === 'dark') {
    classes.push('section--image-overlay')
  } else if (block.backgroundOverlay === 'green-tint') {
    classes.push('section--top-desc-tint')
  }

  return classes.join(' ')
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  blocks = [],
  latestNews = [],
  upcomingEvents = [],
}) => {
  const [activeVideoModal, setActiveVideoModal] = useState<string | null>(null)
  const [openSidebars, setOpenSidebars] = useState<{ [key: number]: boolean }>({})
  const [openAccordions, setOpenAccordions] = useState<{ [key: string]: boolean }>({})

  if (!blocks || blocks.length === 0) {
    return null
  }

  return (
    <>
      {blocks.map((block, idx) => {
        switch (block.blockType) {
          /* =========================================================================
             1. INTERIOR HERO BANNER BLOCK
             ========================================================================= */
          case 'interiorHero': {
            const heroBg = block.bgImageMedia?.url || block.bgImageUrl || '/assets/images/about-hero.jpg'
            const overlayClass = block.overlay === 'none' ? '' : 'u-jumbotron--overlay'
            const alignClass = block.alignment === 'center' ? 'text-center' : ''

            return (
              <div
                key={idx}
                className={`sectionHero u-jumbotron ${overlayClass}`}
                style={{
                  backgroundImage: `url('${heroBg}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="u-wrapper">
                  <div className={`sectionHero_content u-jumbotron_content ${alignClass}`}>
                    <h1 className="sectionHero_heading u-jumbotron_heading">
                      <span>{block.title}</span>
                    </h1>
                    {block.tagline && (
                      <div className="sectionHero_text u-jumbotron_text">
                        <p>{block.tagline}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             2. SIDEBAR TWO-COLUMN PAGE LAYOUT BLOCK
             ========================================================================= */
          case 'sidebarPageLayout': {
            const featImage = block.featuredImage
            const showFeatImage = featImage && featImage.position !== 'none' && (featImage.imageUrl || featImage.imageMedia?.url)
            const featImgSrc = featImage?.imageMedia?.url || featImage?.imageUrl || '/assets/images/medium-bull-statue.jpg'
            const featPosClass = featImage?.position === 'left' ? 'snippetMedia--medium-left' : 'snippetMedia--medium-right'
            const atAGlance = block.glance || block.atAGlance
            const callout = block.calloutBanner

            return (
              <div key={idx} className="content" id="content" role="main">
                <div id="mainContent" className="mainContent u-flex--large u-wrapper u-clearfix">
                  {/* Secondary Sidebar Navigation */}
                  {block.sidebarLinks && block.sidebarLinks.length > 0 && (
                    <aside className="mainContent_aside u-flexItem--largeExtra">
                      <nav className="sectionNav">
                        <button
                          type="button"
                          className="sectionNav_toggle toggle toggle--global"
                          onClick={() => setOpenSidebars((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                          aria-expanded={!!openSidebars[idx]}
                          style={{
                            background: 'none',
                            border: 'none',
                            width: '100%',
                            textAlign: 'left',
                            padding: 0,
                            cursor: 'pointer',
                          }}
                        >
                          <span className="sectionNav_icon u-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                              <path
                                fill="currentColor"
                                d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"
                              />
                            </svg>
                          </span>
                          {' '}
                          {block.sidebarTitle || 'Secondary Navigation'}
                        </button>
                        <ul className={`sectionNav_menu ${openSidebars[idx] ? 'is-open' : ''}`}>
                          {block.sidebarLinks.map((link: any, lIdx: number) => (
                            <li key={lIdx}>
                              <Link
                                href={link.url}
                                className={link.isActive ? 'sectionNav_active' : ''}
                                target={link.isExternal ? '_blank' : undefined}
                                rel={link.isExternal ? 'noopener noreferrer' : undefined}
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    </aside>
                  )}

                  {/* Main Content Well */}
                  <div className="mainContent_well u-flexItem--largeExtra">
                    <h2 id="content-title" className="mainContent_heading">
                      {block.mainHeading || 'Overview'}
                    </h2>

                    {/* Floated Media */}
                    {showFeatImage && (
                      <div className={featPosClass}>
                        <img src={featImgSrc} alt={featImage?.altText || 'Featured'} />
                      </div>
                    )}

                    {/* At A Glance Box */}
                    {atAGlance?.showBox && (
                      <div className="at-a-glance-box">
                        <h3>{atAGlance.boxTitle || 'AT A GLANCE'}</h3>
                        <ul>
                          {atAGlance.items?.map((item: any, iIdx: number) => (
                            <li key={iIdx}>
                              <p>{item.text}</p>
                            </li>
                          ))}
                        </ul>
                        {atAGlance.footnote && (
                          <p>
                            <em>{atAGlance.footnote}</em>
                          </p>
                        )}
                        {atAGlance.buttonText && atAGlance.buttonUrl && (
                          <p>
                            <a className="snippetButton" href={atAGlance.buttonUrl} target="_blank" rel="noopener">
                              {atAGlance.buttonText}
                            </a>
                          </p>
                        )}
                        <hr className="hr-teal hr-medium" />
                      </div>
                    )}

                    {/* Lead Paragraph */}
                    {block.leadParagraph && (
                      <p className="lead">{block.leadParagraph}</p>
                    )}

                    {/* Subsections */}
                    {block.sections?.map((sec: any, sIdx: number) => (
                      <div key={sIdx} className="content-sub-section">
                        {sec.heading && <h3>{sec.heading}</h3>}
                        {sec.body && <p>{sec.body}</p>}
                        {sec.linkText && sec.linkUrl && (
                          <p>
                            <Link href={sec.linkUrl} className="u-more">
                              {sec.linkText}{' '}
                              <span className="brand_icon u-more_icon u-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                                  <path
                                    fill="currentColor"
                                    d="M190.5 66.9l22.2-22.2c9.4-9.4 24.6-9.4 33.9 0L441 239c9.4 9.4 9.4 24.6 0 33.9L246.6 467.3c-9.4 9.4-24.6 9.4-33.9 0l-22.2-22.2c-9.5-9.5-9.3-25 .4-34.3L311.4 296H24c-13.3 0-24-10.7-24-24v-32c0-13.3 10.7-24 24-24h287.4L190.9 101.2c-9.8-9.3-10-24.8-.4-34.3z"
                                  />
                                </svg>
                              </span>
                            </Link>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Callout Banner (AAU membership highlight) */}
                {callout?.showCallout && (
                  <div className="u-wrapper--lg">
                    <div className="secondaryContent u-flex--large">
                      <div className="secondaryContent_image u-flexItem--largeExtra">
                        <a
                          className="secondaryContent_link"
                          href={callout.calloutLinkUrl || '#'}
                          target="_blank"
                          rel="noopener"
                        >
                          <img
                            src={callout.calloutImageMedia?.url || callout.calloutImageUrl || '/assets/images/about-aau-400x400.jpg'}
                            alt={callout.calloutHeading || 'USF Feature'}
                          />
                        </a>
                      </div>
                      <div className="secondaryContent_well u-flexItem--largeExtra">
                        <h2 className="secondaryContent_heading">
                          <a
                            className="secondaryContent_link"
                            href={callout.calloutLinkUrl || '#'}
                            target="_blank"
                            rel="noopener"
                          >
                            {callout.calloutHeading}
                          </a>
                        </h2>
                        <div className="secondaryContent_text">
                          <p>{callout.calloutDescription}</p>
                          {callout.calloutLinkText && (
                            <p>
                              <a
                                href={callout.calloutLinkUrl}
                                target="_blank"
                                rel="noopener"
                                className="snippetButton"
                              >
                                {callout.calloutLinkText}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          }

          /* =========================================================================
             3. RESOURCE DIRECTORY / INFO SECTION GRID BLOCK
             ========================================================================= */
          case 'infoSectionGrid': {
            return (
              <div key={idx} className="content" id="content" role="main">
                <div id="mainContent" className="mainContent u-flex--large u-wrapper u-clearfix">
                  {/* Secondary Sidebar Navigation */}
                  {block.sidebarLinks && block.sidebarLinks.length > 0 && (
                    <aside className="mainContent_aside u-flexItem--largeExtra">
                      <nav className="sectionNav">
                        <button
                          type="button"
                          className="sectionNav_toggle toggle toggle--global"
                          onClick={() => setOpenSidebars((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                          aria-expanded={!!openSidebars[idx]}
                          style={{
                            background: 'none',
                            border: 'none',
                            width: '100%',
                            textAlign: 'left',
                            padding: 0,
                            cursor: 'pointer',
                          }}
                        >
                          <span className="sectionNav_icon u-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                              <path
                                fill="currentColor"
                                d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"
                              />
                            </svg>
                          </span>
                          {' '}
                          {block.sidebarTitle || 'Secondary Navigation'}
                        </button>
                        <ul className={`sectionNav_menu ${openSidebars[idx] ? 'is-open' : ''}`}>
                          {block.sidebarLinks.map((link: any, lIdx: number) => (
                            <li key={lIdx}>
                              <Link
                                href={link.url}
                                className={link.isActive ? 'sectionNav_active' : ''}
                                target={link.isExternal ? '_blank' : undefined}
                                rel={link.isExternal ? 'noopener noreferrer' : undefined}
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    </aside>
                  )}

                  {/* Resource Categories Well */}
                  <div className="mainContent_well u-flexItem--largeExtra">
                    <h2 id="content-title" className="mainContent_heading">
                      {block.mainHeading || 'Student Consumer Information'}
                    </h2>

                    {block.categories?.map((cat: any, cIdx: number) => (
                      <section key={cIdx} className="infoSection">
                        <h3 className="infoSection_heading">{cat.categoryHeading}</h3>
                        {cat.description && <p>{cat.description}</p>}
                        <ul className="infoSection_items u-list">
                          {cat.items?.map((item: any, iIdx: number) => (
                            <li key={iIdx} className="infoSection_item">
                              <a
                                className="infoSection_link u-more"
                                href={item.url}
                                target={item.isExternal ? '_blank' : undefined}
                                rel={item.isExternal ? 'noopener noreferrer' : undefined}
                              >
                                {item.label}
                                &nbsp;
                                <span className="brand_icon u-more_icon u-icon">
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                                    <path
                                      fill="currentColor"
                                      d="M190.5 66.9l22.2-22.2c9.4-9.4 24.6-9.4 33.9 0L441 239c9.4 9.4 9.4 24.6 0 33.9L246.6 467.3c-9.4 9.4-24.6 9.4-33.9 0l-22.2-22.2c-9.5-9.5-9.3-25 .4-34.3L311.4 296H24c-13.3 0-24-10.7-24-24v-32c0-13.3 10.7-24 24-24h287.4L190.9 101.2c-9.8-9.3-10-24.8-.4-34.3z"
                                    />
                                  </svg>
                                </span>
                              </a>
                              {item.badge && <span className="badge">{item.badge}</span>}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             4. HERO VIDEO / BANNER BLOCK (HOMEPAGE)
             ========================================================================= */
          case 'heroBanner':
            return (
              <HeroVideo
                key={idx}
                badge={block.badge}
                headline={block.headline}
                subheadline={block.subheadline}
                videoUrl={block.videoUrl}
                posterImageUrl={block.posterImageUrl}
                primaryButtonText={block.primaryButtonText}
                primaryButtonUrl={block.primaryButtonUrl}
                secondaryButtonText={block.secondaryButtonText}
                secondaryButtonUrl={block.secondaryButtonUrl}
              />
            )

          /* =========================================================================
             5. AUDIENCE GATEWAY BLOCK
             ========================================================================= */
          case 'audienceGateway':
            return (
              <AudienceGateway
                key={idx}
                title={block.title}
                options={block.options}
                buttonLabelPrefix={block.buttonLabelPrefix}
              />
            )

          /* =========================================================================
             6. TRENDING HIGHLIGHTS BLOCK
             ========================================================================= */
          case 'trendingHighlights': {
            const styleClasses = getStyleClasses(block)
            return (
              <div key={idx} className={`section ${styleClasses}`} id="trending-highlights">
                <div className="section__inner section__inner--small grid grid-col-12-sm gap-5 container">
                  <div className="section__text grid-col-span-8-sm">
                    <h2 className="section__heading">{block.heading || 'Trending at USF'}</h2>
                  </div>
                  <div className="section__columns grid-col-span-12-sm">
                    <div className="section__column">
                      <div className="card-group animate-group">
                        {block.cards?.map((card: any, cIdx: number) => (
                          <div key={cIdx} className="card card--usfgreen animate animate--stagger animate--slide-in">
                            <div className="card__image">
                              <img
                                loading="lazy"
                                src={card.imageMedia?.url || card.imageUrl || '/assets/images/tour.jpeg'}
                                alt={card.title}
                              />
                            </div>
                            <div className="card__content">
                              {card.badge && <div className="card__category">{card.badge}</div>}
                              <h3 className="card__heading">
                                <Link href={card.linkUrl || '#'} className="card__link">
                                  {card.title}
                                </Link>
                              </h3>
                              {card.excerpt && (
                                <div className="card__description">
                                  <p>{card.excerpt}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             7. BUILT FOR YOUR FUTURE BLOCK
             ========================================================================= */
          case 'builtForFuture': {
            const styleClasses = getStyleClasses(block) || 'section--usfgreen section--dark section--connected-lines-left section--top-desc-tint'
            const imgSrc = block.imageMedia?.url || block.imageUrl || '/assets/images/student.jpeg'
            const links = block.links || [
              { label: 'Find Your Major', url: 'https://catalog.usf.edu/' },
              { label: 'Calculate Cost of Attendance', url: '/financial-aid/cost-of-attendance' },
              { label: 'Plan Your Visit', url: '/admissions/visit' },
              { label: 'Request More Information', url: 'https://discover.usf.edu/register/undergraduate-admissions-info' },
            ]

            return (
              <div key={idx} className={`section ${styleClasses}`}>
                <div className="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container">
                  <div className="section__media grid-col-span-8-sm">
                    <img
                      loading="lazy"
                      className="section__media-image"
                      src={imgSrc}
                      alt="USF student engaged in academic discovery"
                    />
                  </div>
                  <div className="section__text grid-col-span-4-sm">
                    <h2 className="section__heading">{block.headline || 'Built for Your Future'}</h2>
                    <div className="section__description">
                      <p>{block.body || 'At the University of South Florida, your goals fuel everything we do.'}</p>
                    </div>
                    <div className="section__cta">
                      <ul className="link-list link-list--alt chevrons-list chevrons-list_apple" role="list">
                        {links.map((link: any, lIdx: number) => (
                          <li key={lIdx}>
                            {link.url.startsWith('http') ? (
                              <a href={link.url} target="_blank" rel="noopener noreferrer">
                                {link.label}
                              </a>
                            ) : (
                              <Link href={link.url}>{link.label}</Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             8. STATS COUNTER BLOCK
             ========================================================================= */
          case 'statsCounter': {
            const styleClasses = getStyleClasses(block) || 'section--sand section--top-desc-solid section--bottom-desc-solid'
            return (
              <div key={idx} className={`section ${styleClasses}`}>
                <div className="section__inner grid grid-col-12-sm gap-5 container">
                  {block.heading && (
                    <div className="section__text grid-col-span-12-sm text-center">
                      <h2 className="section__heading">{block.heading}</h2>
                    </div>
                  )}
                  <div className="section__columns grid-col-span-12-sm">
                    <div className="section__column">
                      <div className="stat-group stat-group--4 animate-group">
                        {block.stats?.map((stat: any, sIdx: number) => (
                          <div key={sIdx} className="stat animate animate--stagger animate--slide-in">
                            <span className="stat__value">{stat.value}</span>
                            <span className="stat__text">{stat.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             9. LIVE THE BULLS LIFE BLOCK (VIDEO GRID + MODAL)
             ========================================================================= */
          case 'liveLife': {
            const defaultLifeCards = [
              {
                title: 'Watch Homecoming at USF',
                imageUrl: '/assets/images/hoco-26-tb.jpeg',
                videoUrl: 'https://www.youtube.com/embed/X7c-1-Kvaxk',
              },
              {
                title: 'Watch USF Week of Welcome',
                imageUrl: '/assets/images/wow-2026-live-the-bulls-life.jpeg',
                videoUrl: 'https://www.youtube.com/embed/HaSybFYvVoE',
              },
              {
                title: 'Watch Campus Scenes',
                imageUrl: '/assets/images/campus-2026-live-the-bulls-life.jpeg',
                videoUrl: 'https://www.youtube.com/embed/HaSybFYvVoE',
              },
              {
                title: 'Watch What Being a Bull Means',
                imageUrl: '/assets/images/what-bulls-mean-tbnl.jpeg',
                videoUrl: 'https://www.youtube.com/embed/X7c-1-Kvaxk',
              },
            ]
            const lifeCards = block.cards && block.cards.length > 0 ? block.cards : defaultLifeCards
            const lifeButtonText = block.buttonText || 'Watch more videos'
            const lifeButtonUrl = block.buttonUrl || 'https://www.youtube.com/usfchannel'
            const watermark = block.bgImageUrl || '/assets/images/bull-statue-cropped.jpg'

            return (
              <div
                key={idx}
                className="section section--white section--image section--image-contain-bl"
                style={{ backgroundImage: `url('${watermark}')` }}
              >
                <div className="section__inner grid grid-col-12-sm gap-5 container">
                  <div className="section__text grid-col-span-8-sm grid-col-start-3-sm text-center">
                    <h2 className="section__heading">{block.heading || 'Live the Bulls Life'}</h2>
                    <p className="section__lead">
                      {block.subtitle ||
                        'From sunny campus lawns and championship athletics to vibrant arts and over 600 student organizations, there’s never a dull moment at USF.'}
                    </p>
                  </div>
                  <div className="section__columns grid-col-span-12-sm">
                    <div className="section__column">
                      <div className="video-grid animate-group">
                        {lifeCards.map((card: any, cIdx: number) => {
                          const cImg = card.imageMedia?.url || card.imageUrl || defaultLifeCards[cIdx % 4].imageUrl
                          const cTitle = card.title || defaultLifeCards[cIdx % 4].title
                          const cVideo = card.videoUrl || defaultLifeCards[cIdx % 4].videoUrl
                          return (
                            <div key={cIdx} className="video-grid__item animate animate--stagger animate--slide-in">
                              <button
                                type="button"
                                className="dialog-button"
                                onClick={() => setActiveVideoModal(cVideo)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  width: '100%',
                                  textAlign: 'left',
                                  display: 'block',
                                }}
                                aria-label={cTitle}
                              >
                                <img loading="lazy" src={cImg} alt={cTitle} />
                                <span className="video-grid-icon u-icon">
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                                    <path
                                      fill="currentColor"
                                      d="M187.2 100.9C174.8 94.1 159.8 94.4 147.6 101.6C135.4 108.8 128 121.9 128 136L128 504C128 518.1 135.5 531.2 147.6 538.4C159.7 545.6 174.8 545.9 187.2 539.1L523.2 355.1C536 348.1 544 334.6 544 320C544 305.4 536 291.9 523.2 284.9L187.2 100.9z"
                                    />
                                  </svg>
                                </span>
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="section__link grid-col-span-4-sm grid-col-start-5-sm text-center">
                    <p>
                      <a
                        href={lifeButtonUrl}
                        className="button button--primary"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {lifeButtonText}
                      </a>
                    </p>
                  </div>
                </div>

                {/* Video Modal Overlay */}
                {activeVideoModal && (
                  <div className="dialog" aria-modal="true" role="dialog" style={{ display: 'block' }}>
                    <div className="dialog__overlay" onClick={() => setActiveVideoModal(null)} />
                    <div className="dialog__container" role="document">
                      <button
                        type="button"
                        className="dialog-button-close"
                        onClick={() => setActiveVideoModal(null)}
                        aria-label="Close overlay"
                      >
                        <span className="dialog-button-close-icon u-icon">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                            <path
                              fill="currentColor"
                              d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
                            />
                          </svg>
                        </span>
                      </button>
                      <div className="dialog__content">
                        <div className="dialog__embed--yt-shorts">
                          <iframe
                            src={activeVideoModal}
                            frameBorder="0"
                            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          }

          /* =========================================================================
             10. WE ARE ONE USF BLOCK
             ========================================================================= */
          case 'oneUsf': {
            const styleClasses = getStyleClasses(block) || 'section--usfgreen section--dark section--gradient-left'
            const links = block.links || [
              { label: 'Tampa', url: '/locations/tampa-campus.html' },
              { label: 'St. Petersburg', url: '/locations/stpetersburg-campus.html' },
              { label: 'USF Health', url: 'https://health.usf.edu/' },
            ]

            return (
              <div key={idx} className={`section ${styleClasses}`}>
                <div className="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container">
                  <div className="section__media grid-col-span-8-sm">
                    <div className="image-grid grid">
                      <div className="image-grid__item">
                        <img loading="lazy" src="/assets/images/usftpa.jpeg" alt="USF Tampa campus" />
                      </div>
                      <div className="image-grid__item">
                        <img loading="lazy" src="/assets/images/usfsp-campus.jpeg" alt="USF St. Petersburg campus" />
                      </div>
                      <div className="image-grid__item">
                        <img loading="lazy" src="/assets/images/one-usf-3.jpg" alt="University of South Florida sign" />
                      </div>
                      <div className="image-grid__item">
                        <img loading="lazy" src="/assets/images/one-usf-health.jpg" alt="USF Health" />
                      </div>
                    </div>
                  </div>
                  <div className="section__text grid-col-span-4-sm">
                    <h2 className="section__heading">{block.heading || 'We are One USF'}</h2>
                    <div className="section__description">
                      <p>
                        {block.quote ||
                          "Located in the vibrant Tampa Bay region, USF's campuses and USF Health connect to serve nearly 50,000 students."}
                      </p>
                    </div>
                    <div className="section__cta">
                      <ul className="link-list link-list--alt chevrons-list chevrons-list_apple" role="list">
                        {links.map((link: any, lIdx: number) => (
                          <li key={lIdx}>
                            {link.url.startsWith('http') ? (
                              <a href={link.url} target="_blank" rel="noopener noreferrer">
                                {link.label}
                              </a>
                            ) : (
                              <Link href={link.url}>{link.label}</Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             11. EVENTS FEED BLOCK
             ========================================================================= */
          case 'eventsFeed': {
            const displayEvents =
              upcomingEvents.length > 0
                ? upcomingEvents.slice(0, block.maxEvents || 3)
                : [
                    {
                      title: 'Spring 2027 registration begins for degree-seeking students',
                      dateString: 'Nov 2',
                      url: '/calendar',
                    },
                    {
                      title: "USF Women's and Men's Basketball Doubleheader",
                      dateString: 'Nov 2',
                      timeString: '5 - 9 p.m.',
                      url: '/calendar',
                    },
                    { title: 'University Closed - Veterans Day', dateString: 'Nov 11', url: '/calendar' },
                  ]

            const bgImg = block.bgImageUrl || '/assets/images/events-background.jpg'

            return (
              <div
                key={idx}
                className="section section--evergreen section--dark section--events section--image section--image-cover-cc section--image-overlay flex align-ai-center-sm flex-row-sm"
                style={{ backgroundImage: `url('${bgImg}')` }}
              >
                <div className="section__inner container">
                  <div className="section__text section__text--overlay-left flex-col-6-sm flex-col-4-md">
                    <h2 className="section__heading">{block.heading || 'Events'}</h2>
                    <div className="section__description">
                      <ol className="calendar-feed" role="list">
                        {displayEvents.map((evt: any, eIdx: number) => {
                          const eventUrl = evt.url || (evt.slug ? `/events/${evt.slug}` : '/calendar')
                          const eventDate =
                            evt.dateString ||
                            (evt.startDate
                              ? new Date(evt.startDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : 'Nov 2')
                          return (
                            <li key={eIdx} className="calendar-feed__item">
                              <Link className="calendar-feed__link" href={eventUrl}>
                                <div className="calendar-feed__date">{eventDate}</div>
                                <p className="calendar-feed__details">
                                  <span className="calendar-feed__title">{evt.title}</span>
                                  {evt.timeString && (
                                    <>
                                      <br />
                                      <span className="calendar-feed__time">{evt.timeString}</span>
                                    </>
                                  )}
                                </p>
                              </Link>
                            </li>
                          )
                        })}
                      </ol>
                    </div>
                    <div className="section__cta">
                      <ul className="link-list link-list--inline chevrons-list chevrons-list_apple" role="list">
                        <li>
                          <Link href={block.viewAllUrl || '/calendar'}>More events</Link>
                        </li>
                        <li>
                          <a href="https://bullsconnect.usf.edu/events" target="_blank" rel="noopener">
                            Student Events Calendar
                          </a>
                        </li>
                        <li>
                          <Link href="/registrar/calendars">Registrar Dates and Deadlines</Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             12. FEATURED NEWS BLOCK
             ========================================================================= */
          case 'featuredNews': {
            const defaultArticles = [
              {
                title:
                  'USF reaches record $775 million in research funding, leading to more real-world impact and solutions',
                category: 'Research',
                imageUrl: '/assets/images/research-homepage.jpg',
                url: '/news/2026/federal-support-private-investment-drive-usfs-record-775-million-in-research-funding.html',
              },
              {
                title: 'How USF’s partnership with Embarc Collective is opening doors for students',
                category: 'Student Success',
                imageUrl: '/assets/images/embarc-homepage.jpg',
                url: '/news/2026/how-usfs-partnership-with-embarc-collective-is-opening-doors-for-students.html',
              },
              {
                title: 'New AI-powered mosquito trap could help curb dengue outbreaks',
                category: 'Innovation',
                imageUrl: '/assets/images/homepage.jpg',
                url: '/news/2026/new-ai-powered-mosquito-trap-could-help-curb-dengue-outbreaks.html',
              },
              {
                title: 'USF-founded startup tests personalized hydration tracker with student-athletes',
                category: 'Research',
                imageUrl: '/assets/images/syp-homepage.jpg',
                url: '/news/2026/usf-founded-startup-tests-personalized-hydration-tracker-with-student-athletes.html',
                isExternal: true,
              },
            ]

            const configuredCards = block.cards && block.cards.length > 0 ? block.cards : null
            const newsItems =
              configuredCards ||
              (latestNews && latestNews.length > 0
                ? latestNews.slice(0, block.maxArticles || 4)
                : defaultArticles)

            const firstArticle = newsItems[0] || defaultArticles[0]
            const restArticles = newsItems.slice(1, 4)

            const getImg = (item: any, fallback: string) =>
              item?.imageMedia?.url || item?.featuredImage?.url || item?.imageUrl || fallback
            const getLink = (item: any, fallback: string) =>
              item?.url || (item?.slug ? `/news/${item.slug}` : fallback)

            const styleClasses = getStyleClasses(block)

            return (
              <div key={idx} className={`section ${styleClasses}`}>
                <div className="section__inner section__inner--small grid grid-col-12-sm gap-5 container">
                  <div className="section__text grid-col-span-8-sm">
                    <h2 className="section__heading">{block.heading || 'Featured News'}</h2>
                  </div>
                  <div className="section__link grid-col-span-4-sm grid-col-start-9-sm align-js-end-sm align-as-end-sm">
                    <p>
                      <Link className="arrow-link" href={block.viewAllUrl || '/news'}>
                        <span className="arrow-link__content">
                          <span className="arrow-link__text">{block.viewAllText || 'Read more news'}</span>
                          <span className="arrow-link__icon u-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                              <path
                                fill="currentColor"
                                d="M566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L406.6 137.3C394.1 124.8 373.8 124.8 361.3 137.3C348.8 149.8 348.8 170.1 361.3 182.6L466.7 288L96 288C78.3 288 64 302.3 64 320C64 337.7 78.3 352 96 352L466.7 352L361.3 457.4C348.8 469.9 348.8 490.2 361.3 502.7C373.8 515.2 394.1 515.2 406.6 502.7L566.6 342.7z"
                              />
                            </svg>
                          </span>
                        </span>
                      </Link>
                    </p>
                  </div>
                  <div className="section__columns grid-col-span-12-sm">
                    <div className="section__column">
                      <div className="card-group card-group--featured animate-group">
                        {/* 1. Large Featured Card */}
                        <div className="card card--featured card--usfgreen">
                          <div className="card__image">
                            <img
                              loading="lazy"
                              src={getImg(firstArticle, defaultArticles[0].imageUrl)}
                              alt={firstArticle.title}
                            />
                          </div>
                          <div className="card__content">
                            {firstArticle.category && <div className="card__category">{firstArticle.category}</div>}
                            <h3 className="card__heading">
                              <Link
                                href={getLink(firstArticle, defaultArticles[0].url)}
                                className="card__link"
                                target={firstArticle.isExternal ? '_blank' : '_self'}
                              >
                                {firstArticle.title}
                              </Link>
                            </h3>
                          </div>
                        </div>

                        {/* 2, 3, 4. Three Regular Cards */}
                        {restArticles.map((item: any, aIdx: number) => {
                          const fallbackItem = defaultArticles[aIdx + 1] || defaultArticles[1]
                          const itemImg = getImg(item, fallbackItem.imageUrl)
                          const itemUrl = getLink(item, fallbackItem.url)
                          const itemCat = item.category || fallbackItem.category
                          const itemTitle = item.title || fallbackItem.title
                          const isExt = item.isExternal || fallbackItem.isExternal

                          return (
                            <div key={aIdx} className="card card--usfgreen animate animate--stagger animate--slide-in">
                              <div className="card__image">
                                <img loading="lazy" src={itemImg} alt={itemTitle} />
                              </div>
                              <div className="card__content">
                                {itemCat && <div className="card__category">{itemCat}</div>}
                                <h3 className="card__heading">
                                  <Link
                                    href={itemUrl}
                                    className="card__link"
                                    target={isExt ? '_blank' : '_self'}
                                    rel={isExt ? 'noopener noreferrer' : undefined}
                                  >
                                    {itemTitle}
                                  </Link>
                                </h3>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             13. CALL TO ACTION BLOCK (MOMENT STARTS NOW)
             ========================================================================= */
          case 'momentStartsNow': {
            const collageImg =
              block.collageImageMedia?.url ||
              block.collageImageUrl ||
              '/assets/images/moment-starts-now-collage.jpg'
            const collageAlt =
              block.collageAlt ||
              'A vibrant collage depicting university life: kayaking, discussions, gardening, cooking, city skyline, mascot cheering, research, and celebrations.'

            const defaultSocial = [
              { label: 'Instagram', url: 'https://www.instagram.com/usouthflorida/?hl=en' },
              { label: 'YouTube', url: 'https://www.youtube.com/usfchannel' },
              { label: 'Facebook', url: 'https://www.facebook.com/USouthFlorida/' },
              { label: 'LinkedIn', url: 'https://www.linkedin.com/school/usouthflorida/posts/?feedView=all' },
              { label: 'X', url: 'https://x.com/USouthFlorida' },
            ]

            const socialLinks =
              block.socialLinks && block.socialLinks.length > 0 ? block.socialLinks : defaultSocial

            const bgClass = block.backgroundColor ? `section--${block.backgroundColor}` : 'section--evergreen'
            const isDark = block.textColor !== 'dark'
            const overlayClass =
              block.backgroundOverlay === 'none'
                ? ''
                : block.backgroundOverlay === 'dark'
                ? 'section--image-overlay'
                : 'section--top-desc-tint'

            return (
              <div
                key={idx}
                className={`section ${bgClass} ${isDark ? 'section--dark' : ''} ${overlayClass}`}
              >
                <div className="section__inner grid grid-col-12-sm align-ai-center-sm gap-6 gap-7-sm container">
                  <div className="section__media grid-col-span-8-sm">
                    <img loading="lazy" className="section__media-image" src={collageImg} alt={collageAlt} />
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
                      <ul className="link-list link-list--alt chevrons-list chevrons-list_apple" role="list">
                        {socialLinks.map((item: any, sIdx: number) => (
                          <li key={sIdx}>
                            <a
                              href={item.url}
                              target={item.isExternal !== false ? '_blank' : '_self'}
                              rel={item.isExternal !== false ? 'noopener noreferrer' : undefined}
                            >
                              {item.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          /* =========================================================================
             14. COLLAPSIBLE ACCORDION BLOCK
             ========================================================================= */
          case 'accordion':
            return (
              <div key={idx} className="section section--white">
                <div className="section__inner container">
                  {block.sectionTitle && <h2 className="section__heading">{block.sectionTitle}</h2>}
                  <div className="accordion-group">
                    {block.items?.map((item: any, aIdx: number) => {
                      const isAccOpen = !!openAccordions[`${idx}-${aIdx}`]
                      return (
                        <div key={aIdx} className="collapsible-group mb-4">
                          <button
                            type="button"
                            className={`collapsible-button ${isAccOpen ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
                            onClick={() =>
                              setOpenAccordions((prev) => ({
                                ...prev,
                                [`${idx}-${aIdx}`]: !prev[`${idx}-${aIdx}`],
                              }))
                            }
                            aria-expanded={isAccOpen}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '16px 20px',
                              backgroundColor: '#ECE8DF',
                              border: '1px solid #CFC096',
                              fontWeight: 'bold',
                              display: 'flex',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                            }}
                          >
                            <span>{item.title}</span>
                            <span>{isAccOpen ? '−' : '+'}</span>
                          </button>
                          {isAccOpen && (
                            <div
                              className="collapsible-content js-collapsible-content-expanded"
                              style={{ padding: '16px 20px', border: '1px solid #ECE8DF', borderTop: 'none' }}
                            >
                              <p>{typeof item.content === 'string' ? item.content : JSON.stringify(item.content)}</p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )

          default:
            return null
        }
      })}
    </>
  )
}
