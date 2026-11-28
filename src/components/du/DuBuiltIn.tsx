/**
 * Built-in interior views for Template 5 (du): Search results, News listing, News article detail,
 * Event detail, and 404 Not Found. Styled via .du-pagehead / .du-prose / .du-search / .du-404 in du.css.
 */
import React from 'react'
import Link from 'next/link'
import { A, arr, str, type Any } from './lib'
import { Icon } from './DuIcons'
import { DuRichText } from './DuRichText'
import { DuRuntime } from './DuRuntime'
import { mediaOf } from '@/lib/payload'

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
  pages,
  news,
  events,
}: {
  query: string
  scope?: string
  pages: DuSearchHit[]
  news: DuSearchHit[]
  events: DuSearchHit[]
}) {
  const total = pages.length + news.length + events.length
  const scopes: { heading: string; hits: DuSearchHit[] }[] = [
    { heading: 'Pages & Programmes', hits: pages },
    { heading: 'News & Notices', hits: news },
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
                {total ? `Showing ${total} matching result${total === 1 ? '' : 's'}${scope === 'courses' ? ' (courses & curricula)' : ''}.` : 'No matching pages, notices, or events were found.'}
              </p>
            ) : (
              <p className="du-pagehead__lead">Search courses, curricula, departments, notices, news, and events across DU.</p>
            )}
            <form className="du-search__form" action="/search" method="get" role="search">
              <div className="findbar__box">
                <fieldset className="seg seg--sm">
                  <legend className="sr">Search in</legend>
                  <label>
                    <input type="radio" name="scope" value="courses" defaultChecked={scope === 'courses'} />
                    <span>Courses</span>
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
                        <A href={h.url}>{h.title}</A>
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
