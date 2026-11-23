/** Template 3 news article, event detail and 404 — built from the shared News / Events fields. */
import React from 'react'
import { getUbPageBySlug } from '@/lib/payload'
import { UbIcon } from './icons'
import { UbPage } from './UbPage'
import { A, Btn, Crumbs, DateTile, Img, Rich, longDate, mediaDoc, str, type Any } from './parts'

export function UbNewsArticle({ article }: { article: Any }) {
  const img = mediaDoc(article.featuredImage)
  return (
    <main id="main" tabIndex={-1} className="ub-main">
      <div className="ub-wrap ub-crumbrow">
        <Crumbs items={[{ label: 'News', url: '/news' }, { label: article.title }]} />
      </div>
      <article className="ub-wrap ub-article">
        {article.category && <p className="ub-kicker">{article.category}</p>}
        <h1 className="ub-h1 ub-article__h">{article.title}</h1>
        {img && (
          <figure className="ub-fig">
            <Img media={img} size="hero" />
            {(article.heroCaption || img.caption) && <figcaption>{article.heroCaption || img.caption}</figcaption>}
          </figure>
        )}
        <div className="ub-article__meta">
          {article.author && (
            <p className="ub-article__by">
              By <strong>{article.author}</strong>
            </p>
          )}
          {article.publishedAt && <p className="ub-article__date">Published {longDate(article.publishedAt)}</p>}
        </div>
        <div className="ub-article__grid">
          <div>
            {article.excerpt && <p className="ub-lead">{article.excerpt}</p>}
            <Rich data={article.content} />
          </div>
          <aside className="ub-article__aside">
            <a href={`mailto:?subject=${encodeURIComponent(str(article.title))}`}>
              <UbIcon name="share" /> Share This
            </a>
            <button type="button" data-ub-print>
              <UbIcon name="print" /> Print
            </button>
          </aside>
        </div>
        <p>
          <A href="/news" className="ub-more">
            ‹ All news
          </A>
        </p>
      </article>
    </main>
  )
}

export function UbEventDetail({ event }: { event: Any }) {
  return (
    <main id="main" tabIndex={-1} className="ub-main">
      <div className="ub-wrap ub-crumbrow">
        <Crumbs items={[{ label: 'Events', url: '/events' }, { label: event.title }]} />
      </div>
      <article className="ub-wrap ub-article">
        {event.category && <p className="ub-kicker">{event.category}</p>}
        <h1 className="ub-h1 ub-article__h">{event.title}</h1>
        <div className="ub-event-feature ub-event-feature--detail">
          <div className="ub-event-feature__row">
            <DateTile date={event.startDate} big />
            <div className="ub-event__meta">
              <span>
                {longDate(event.startDate)}
                {event.endDate && longDate(event.endDate) !== longDate(event.startDate) ? ` – ${longDate(event.endDate)}` : ''}
              </span>
              {event.timeString && <span>{event.timeString}</span>}
              {event.location && <span>{event.location}</span>}
            </div>
          </div>
        </div>
        {event.description && <p className="ub-lead">{event.description}</p>}
        {event.link && <Btn l={{ label: 'Event details', url: event.link, newTab: /^https?:/.test(event.link) }} style="blue" />}
      </article>
    </main>
  )
}

/** ub-pages "not-found" doc when it exists, else the built-in Template 3 404. */
export async function UbNotFound() {
  const doc = await getUbPageBySlug('not-found')
  if (doc) return <UbPage page={doc} path="/not-found" searchParams={{}} />
  return (
    <main id="main" tabIndex={-1} className="ub-main">
      <div className="ub-wrap ub-wrap--narrow ub-404">
        <h1 className="ub-h1">
          We’re sorry, <small>but the page you are looking for is unavailable.</small>
        </h1>
        <p>The page may have been removed, had its name changed or is temporarily unavailable.</p>
        <h2 className="ub-h3">Please try one of the following:</h2>
        <ul>
          <li>If you typed the page address yourself, make sure it is spelled correctly.</li>
          <li>
            Start from the <A href="/">homepage</A> and try again.
          </li>
          <li>
            Use search to find what you’re looking for:
            <form className="ub-searchform ub-searchform--inline" action="/search" role="search">
              <label className="ub-sr" htmlFor="ub-404-q">
                Search
              </label>
              <input id="ub-404-q" name="q" placeholder="Search" />
              <button type="submit" aria-label="Search">
                <UbIcon name="search" />
              </button>
            </form>
          </li>
        </ul>
        <div className="ub-notice ub-notice--gold">
          <h2>Error details</h2>
          <p>404 Not Found</p>
        </div>
      </div>
    </main>
  )
}
