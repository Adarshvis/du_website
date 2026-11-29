import React from 'react'
import Link from 'next/link'

type Hit = {
  title: string
  url: string
  summary?: string
  meta?: string
}

export function UsfSearchResults({
  query,
  pages,
  news,
  events,
}: {
  query: string
  pages: Hit[]
  news: Hit[]
  events: Hit[]
}) {
  const total = pages.length + news.length + events.length
  return (
    <main className="main-content" id="main-content">
      <div className="container" style={{ paddingBlock: '3rem' }}>
        <h1 className="heading--2" style={{ marginBottom: '1rem' }}>
          {query ? `Search results for "${query}"` : 'Search University of Delhi'}
        </h1>
        <form
          action="/search"
          method="get"
          role="search"
          style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem', maxWidth: '640px' }}
        >
          <label className="u-hidden" htmlFor="usf-search-page-input">
            Search the site
          </label>
          <input
            id="usf-search-page-input"
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search pages, news, and events..."
            style={{
              flex: '1 1 280px',
              padding: '0.75rem 1rem',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              fontSize: '1rem',
            }}
          />
          <button type="submit" className="button button--primary">
            <span className="button__content">
              <span>Search</span>
            </span>
          </button>
        </form>

        {query && total === 0 && (
          <p>No pages, news, or events matched &ldquo;{query}&rdquo;. Try another keyword.</p>
        )}

        {pages.length > 0 && (
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 className="heading--3" style={{ marginBottom: '1rem' }}>
              Pages ({pages.length})
            </h2>
            <ul className="link-list" role="list">
              {pages.map((p, idx) => (
                <li key={idx} style={{ marginBottom: '0.85rem' }}>
                  <Link href={p.url} style={{ fontWeight: 600 }}>
                    {p.title}
                  </Link>
                  {p.summary && <p style={{ margin: '0.25rem 0 0', fontSize: '0.92rem' }}>{p.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {news.length > 0 && (
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 className="heading--3" style={{ marginBottom: '1rem' }}>
              News ({news.length})
            </h2>
            <ul className="link-list" role="list">
              {news.map((n, idx) => (
                <li key={idx} style={{ marginBottom: '0.85rem' }}>
                  <Link href={n.url} style={{ fontWeight: 600 }}>
                    {n.title}
                  </Link>
                  {n.summary && <p style={{ margin: '0.25rem 0 0', fontSize: '0.92rem' }}>{n.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {events.length > 0 && (
          <section>
            <h2 className="heading--3" style={{ marginBottom: '1rem' }}>
              Events ({events.length})
            </h2>
            <ul className="link-list" role="list">
              {events.map((ev, idx) => (
                <li key={idx} style={{ marginBottom: '0.85rem' }}>
                  <Link href={ev.url} style={{ fontWeight: 600 }}>
                    {ev.title}
                  </Link>
                  {ev.summary && <p style={{ margin: '0.25rem 0 0', fontSize: '0.92rem' }}>{ev.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
