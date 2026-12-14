/**
 * Built-in interior views for Template 5 (du): Search results, News listing, News article detail,
 * Event detail, Help (with the Accessibility card), and 404 Not Found. Styled via .du-pagehead /
 * .du-prose / .du-search / .du-help / .a11y-card / .du-404 in du.css.
 */
import React from 'react'
import Link from 'next/link'
import { A, arr, isExternalUrl, str, type Any } from './lib'
import { Accessibility, Icon } from './DuIcons'
import { ExtIcon } from './ExtIcon'
import { DuBlocks } from './DuBlocks'
import { Breadcrumb } from './DuPage'
import { DuRichText } from './DuRichText'
import { DuRuntime } from './DuRuntime'
import { mediaOf } from '@/lib/payload'
import type { SupportPortalConfig } from '@/lib/supportConfig'
import { SupportPortalCta } from '../SupportPortalCta'

function formatDate(iso?: string | null) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return {
    day: String(d.getUTCDate()).padStart(2, '0'),
    month: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    full: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  }
}

export type DuSearchHit = { title: string; url: string; meta?: string; summary?: string }

export function DuSearchView({
  query,
  scope,
  programmes = [],
  directories = [],
  syllabi = [],
  pages,
  news,
  events,
}: {
  query: string
  scope?: string
  programmes?: DuSearchHit[]
  directories?: DuSearchHit[]
  syllabi?: DuSearchHit[]
  pages: DuSearchHit[]
  news: DuSearchHit[]
  events: DuSearchHit[]
}) {
  const total = programmes.length + directories.length + syllabi.length + pages.length + news.length + events.length
  const scopes: { heading: string; hits: DuSearchHit[] }[] = [
    { heading: 'Programmes', hits: programmes },
    { heading: 'Colleges, Departments & Centres', hits: directories },
    { heading: 'Syllabi', hits: syllabi },
    { heading: 'Pages', hits: pages },
    { heading: 'Notices & News', hits: news },
    { heading: 'Events', hits: events },
  ].filter((g) => g.hits.length > 0)

  return (
    <>
      <main id="main" tabIndex={-1} className="du-interior">
        <section className="du-pagehead">
          <div className="wrap">
            <p className="du-pagehead__kicker">Search</p>
            <h1>{query ? `Results for “${query}”` : 'Search University of Delhi'}</h1>
            {query ? (
              <p className="du-pagehead__lead">
                {total ? `Showing ${total} matching result${total === 1 ? '' : 's'}${scope === 'courses' ? ' (programmes & syllabi)' : ''}.` : 'No matching pages, notices, or events were found.'}
              </p>
            ) : (
              <p className="du-pagehead__lead">Search programmes, syllabi, departments, notices, news, and events across DU.</p>
            )}
            <form className="du-search__form" action="/search" method="get" role="search">
              <div className="findbar__box">
                <fieldset className="seg seg--sm">
                  <legend className="sr">Search in</legend>
                  <label>
                    <input type="radio" name="scope" value="courses" defaultChecked={scope === 'courses'} />
                    <span>Programmes</span>
                  </label>
                  <label>
                    <input type="radio" name="scope" value="site" defaultChecked={scope !== 'courses'} />
                    <span>Whole website</span>
                  </label>
                </fieldset>
                <div className="find__field">
                  <Icon name="search" size={20} />
                  <label className="sr" htmlFor="du-search-q">
                    Search query
                  </label>
                  <input
                    id="du-search-q"
                    name="q"
                    type="search"
                    defaultValue={query}
                    placeholder="e.g. B.Com, Admissions, Hindu College…"
                  />
                </div>
                <button type="submit" className="btn btn--dark">
                  Search
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            {!query ? (
              <p className="findbar__pop" style={{ marginTop: 0 }}>
                <span>Popular:</span>{' '}
                <Link href="/search?q=undergraduate&scope=courses">Undergraduate</Link>
                <Link href="/search?q=postgraduate&scope=courses">Postgraduate</Link>
                <Link href="/search?q=colleges">Colleges</Link>
                <Link href="/search?q=admissions">Admissions</Link>
                <Link href="/search?q=academic+calendar">Academic calendar</Link>
              </p>
            ) : scopes.length ? (
              scopes.map((g, i) => (
                <div key={i} className="du-search__group">
                  <h2>
                    {g.heading} <span className="h-hi">({g.hits.length})</span>
                  </h2>
                  <ul className="du-search__list">
                    {g.hits.map((h, j) => (
                      <li key={j}>
                        <A href={h.url}>
                          {h.title}
                          {isExternalUrl(h.url) ? (
                            <>
                              <ExtIcon />
                              <span className="sr"> (opens external site)</span>
                            </>
                          ) : null}
                        </A>
                        {h.meta || h.summary ? (
                          <p>{[h.meta, h.summary].filter(Boolean).join(' · ')}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <div>
                <p>Try a shorter keyword or browse key sections of the University website:</p>
                <div className="du-404__actions">
                  <Link href="/about-du" className="btn btn--outline">
                    About DU
                  </Link>
                  <Link href="/news" className="btn btn--outline">
                    News &amp; Notices
                  </Link>
                  <Link href="/" className="btn btn--primary">
                    Home page
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <DuRuntime />
    </>
  )
}

export function DuNewsListing({ articles }: { articles: Any[] }) {
  const list = arr(articles)
  return (
    <>
      <nav className="du-breadcrumb" aria-label="Breadcrumb">
        <div className="wrap">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <span aria-current="page">News &amp; Notices</span>
            </li>
          </ol>
        </div>
      </nav>
      <main id="main" tabIndex={-1} className="du-interior">
        <section className="du-pagehead">
          <div className="wrap">
            <p className="du-pagehead__kicker">University of Delhi</p>
            <h1>News, Notifications &amp; Updates</h1>
            <p className="du-pagehead__lead">Latest announcements, press releases, examination notices, and campus stories.</p>
          </div>
        </section>
        <section className="section section--tint">
          <div className="wrap">
            <ol className="notices">
              {list.map((item: Any, i: number) => {
                const d = formatDate(item.publishedAt)
                const href = str(item.externalUrl) || `/news/${item.slug}`
                return (
                  <li key={item.id || i} className="notice">
                    <span className="date" aria-hidden="true">
                      <b>{d?.day || '--'}</b>
                      {d?.month || ''}
                    </span>
                    <div className="notice__text">
                      <A href={href}>{item.title}</A>
                      <span className="notice__meta">
                        {d?.full ? `${d.full}` : null}
                        {str(item.category) ? <span className="tag">{item.category}</span> : null}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      </main>
      <DuRuntime />
    </>
  )
}

export function DuNewsArticle({ article }: { article: Any }) {
  const d = formatDate(article.publishedAt)
  const hero = mediaOf(article.featuredImage)
  return (
    <>
      <nav className="du-breadcrumb" aria-label="Breadcrumb">
        <div className="wrap">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/news">News</Link>
            </li>
            <li>
              <span aria-current="page">{article.title}</span>
            </li>
          </ol>
        </div>
      </nav>
      <main id="main" tabIndex={-1} className="du-interior">
        <section className="du-pagehead">
          <div className="wrap">
            {str(article.category) ? <p className="du-pagehead__kicker">{article.category}</p> : null}
            <h1>{article.title}</h1>
            {str(article.excerpt) ? <p className="du-pagehead__lead">{article.excerpt}</p> : null}
            {(d?.full || str(article.author)) ? (
              <div className="du-meta">
                {d?.full ? <span>Published {d.full}</span> : null}
                {str(article.author) ? <span>By {article.author}</span> : null}
              </div>
            ) : null}
          </div>
        </section>
        <section className="section">
          <div className="wrap">
            {hero?.url ? (
              <figure className="du-article__media">
                <img src={hero.url} alt={hero.alt || article.title} />
                {str(article.heroCaption) ? <figcaption className="du-article__cap">{article.heroCaption}</figcaption> : null}
              </figure>
            ) : null}
            {article.content ? <DuRichText data={article.content} /> : null}
            <p style={{ marginTop: '2rem' }}>
              <Link href="/news" className="textlink">
                Back to all news <Icon name="arrow-right" size={16} />
              </Link>
            </p>
          </div>
        </section>
      </main>
      <DuRuntime />
    </>
  )
}

export function DuEventDetail({ event }: { event: Any }) {
  const d = formatDate(event.startDate || event.date)
  const img = mediaOf(event.featuredImage || event.image)
  const href = str(event.externalUrl) || str(event.registrationUrl)
  return (
    <>
      <nav className="du-breadcrumb" aria-label="Breadcrumb">
        <div className="wrap">
          <ol>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/events">Events</Link>
            </li>
            <li>
              <span aria-current="page">{event.title}</span>
            </li>
          </ol>
        </div>
      </nav>
      <main id="main" tabIndex={-1} className="du-interior">
        <section className="du-pagehead">
          <div className="wrap">
            {str(event.category) ? <p className="du-pagehead__kicker">{event.category}</p> : <p className="du-pagehead__kicker">Event</p>}
            <h1>{event.title}</h1>
            <div className="du-meta">
              {d?.full ? <span>{d.full}</span> : null}
              {str(event.timeText) ? <span>{event.timeText}</span> : null}
              {str(event.location) ? <span>{event.location}</span> : null}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="wrap">
            {img?.url ? (
              <figure className="du-article__media">
                <img src={img.url} alt={img.alt || event.title} />
              </figure>
            ) : null}
            {event.body ? (
              <DuRichText data={event.body} />
            ) : str(event.description) ? (
              <div className="du-prose">
                <p>{event.description}</p>
              </div>
            ) : null}
            {href ? (
              <p style={{ marginTop: '1.5rem' }}>
                <A href={href} className="btn btn--primary">
                  Event details <Icon name="chevron-right" size={18} />
                </A>
              </p>
            ) : null}
          </div>
        </section>
      </main>
      <DuRuntime />
    </>
  )
}

/**
 * Accessibility card (/help#accessibility; the header "Accessibility options" link points here).
 * Keep the claims true: skip link + focus outline + reduced motion live in du.css, Escape / focus handling in du.js.
 */
export function DuAccessibilityCard() {
  return (
    <section id="accessibility" className="a11y-card" aria-labelledby="accessibility-h">
      <span className="a11y-card__badge" aria-hidden="true">
        <Accessibility size={20} />
      </span>
      <h2 id="accessibility-h">Accessibility</h2>
      <p>
        This website can be used with a keyboard alone and with assistive technology. Every interactive element can be reached with
        the Tab key, keyboard focus is always visible, and a “Skip to main content” link appears on the first Tab press.
      </p>
      <ul>
        <li>
          <span className="a11y-card__dot" aria-hidden="true" />
          <span>
            Text size can be increased with browser zoom (<kbd>Ctrl</kbd> and <kbd>+</kbd>) without the layout breaking.
          </span>
        </li>
        <li>
          <span className="a11y-card__dot" aria-hidden="true" />
          <span>Images have text alternatives, and decorative images are hidden from screen readers.</span>
        </li>
        <li>
          <span className="a11y-card__dot" aria-hidden="true" />
          <span>Animation is reduced automatically when the system asks for reduced motion.</span>
        </li>
        <li>
          <span className="a11y-card__dot" aria-hidden="true" />
          <span>
            The accessibility button at the top of every page opens Accessibility Adjustments: ready-made profiles, text size and
            spacing, a readable font, contrast and colours, a reading guide, read mode and more. Your choices are saved in this
            browser.
          </span>
        </li>
      </ul>
      {/* also the way back after "Hide Interface" hides the header button for the visit */}
      <button type="button" className="btn btn--primary a11y-card__open" data-a11y-open aria-haspopup="dialog" aria-expanded="false" aria-controls="a11y-panel">
        <Accessibility size={18} />
        Open accessibility adjustments
      </button>
    </section>
  )
}

/**
 * /help: page header "Help", then the CMS help page (du-pages "help", when there is one) and the Accessibility
 * card in a centred column. A leading heading block that only repeats the title is skipped (the header shows it).
 */
export function DuHelpView({ page, supportPortal }: { page?: Any; supportPortal?: SupportPortalConfig | null }) {
  const title = str(page?.title) || 'Help'
  const crumbs = arr<{ label: string; url?: string }>(page?.breadcrumbs).filter((c) => str(c?.label))
  const blocks = arr(page?.layout)
  const first = blocks[0]
  const body =
    first?.blockType === 'duHeading' && str(first.text).trim().toLowerCase() === title.trim().toLowerCase() ? blocks.slice(1) : blocks
  return (
    <>
      <Breadcrumb items={crumbs.length ? crumbs : [{ label: 'Home', url: '/' }, { label: title }]} />
      <main id="main" tabIndex={-1}>
        <section className="du-pagehead">
          <div className="wrap du-help__col">
            <h1>{title}</h1>
          </div>
        </section>
        <div className="du-help">
          <DuBlocks blocks={body} />
          <SupportPortalCta config={supportPortal} />
          <DuAccessibilityCard />
        </div>
      </main>
      <DuRuntime />
    </>
  )
}

export function DuNotFound() {
  return (
    <>
      <main id="main" tabIndex={-1} className="du-interior">
        <section className="du-404">
          <div className="wrap">
            <span className="du-404__code">404 · Page not found</span>
            <h1>We couldn’t find that page</h1>
            <p className="du-pagehead__lead">
              The page you asked for may have moved, been renamed, or no longer exists. Try searching below or return to the University of Delhi home page.
            </p>
            <div className="du-404__actions">
              <Link href="/" className="btn btn--primary">
                Back to Home
              </Link>
              <Link href="/search" className="btn btn--outline">
                Search du.ac.in
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DuRuntime />
    </>
  )
}
