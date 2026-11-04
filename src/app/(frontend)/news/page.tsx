import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getLatestNews, getSiteSettingsData, mediaOf } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettingsData()
  return {
    title: s?.newsListing?.heading || undefined,
    description: s?.newsListing?.metaDescription || undefined,
  }
}

export default async function NewsListingPage() {
  const [settings, articles] = await Promise.all([getSiteSettingsData(), getLatestNews(50)])
  const cfg = settings?.newsListing

  return (
    <div id="content" className="content" role="main">
      <div className="mainContent mainContent--news u-wrapper">
        {cfg?.heading && (
          <h1 id="content-title" className="mainContent_heading">
            {cfg.heading}
          </h1>
        )}
        {cfg?.intro && <p>{cfg.intro}</p>}
        <div className="newsItems">
          <div className="newsItems_grid">
            {articles.map((item) => {
              const img = mediaOf(item.listingImage) || mediaOf(item.featuredImage)
              const href = item.externalUrl || `/news/${item.slug}`
              const external = Boolean(item.externalUrl)
              const date = item.publishedAt
                ? new Date(item.publishedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })
                : null
              const linkProps = external ? { target: '_blank', rel: 'noopener' } : {}
              return (
                <div key={item.id} className="newsItem">
                  {img?.url && (
                    <Link className="newsItem_imageLink" href={href} {...linkProps}>
                      <img src={img.url} alt={img.alt || ''} />
                    </Link>
                  )}
                  <h2 className="newsItem_headline">
                    <Link href={href} {...linkProps}>
                      {item.title}
                    </Link>
                  </h2>
                  {item.excerpt && <p className="newsItem_summary">{item.excerpt}</p>}
                  <p className="newsItem_details">
                    {date && <span className="newsItem_date">{date}</span>}
                    {item.category && (
                      <span className="newsItem_category">
                        <Link href="/news">{item.category}</Link>
                      </span>
                    )}
                  </p>
                </div>
              )
            })}
          </div>
          {articles.length === 0 && cfg?.emptyText && <p>{cfg.emptyText}</p>}
        </div>
      </div>
    </div>
  )
}
