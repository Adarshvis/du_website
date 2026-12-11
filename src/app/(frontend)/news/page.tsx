import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLatestNews, getSiteSettingsData, mediaOf, resolvePage } from '@/lib/payload'
import { OxPage } from '@/components/ox/OxPage'
import { UbPage } from '@/components/ub/UbPage'
import { UqPage } from '@/components/unique/UqPage'
import { DuPage } from '@/components/du/DuPage'
import { DuNewsListing } from '@/components/du/DuBuiltIn'
import { withDuNoticeFeeds } from '@/lib/du-notices-data'

type ListingProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettingsData()
  if (s?.siteTemplate === 'du') {
    const page = await resolvePage('news', 'du')
    return page && !page.bridgedFrom ? { title: page.title, description: page.metaDescription || undefined } : { title: 'News & Notices' }
  }
  if (s?.siteTemplate === 'unique') {
    const page = await resolvePage('news', 'unique')
    return page ? { title: page.title, description: page.metaDescription || undefined } : { title: 'News' }
  }
  if (s?.siteTemplate === 'ub') {
    const page = await resolvePage('news', 'ub')
    return page ? { title: page.title, description: page.metaDescription || undefined } : { title: 'News' }
  }
  if (s?.siteTemplate === 'ox') {
    const oxPage = await resolvePage('news', 'ox')
    return oxPage ? { title: oxPage.title, description: oxPage.metaDescription || undefined } : { title: 'Page not found' }
  }
  return {
    title: s?.newsListing?.heading || undefined,
    description: s?.newsListing?.metaDescription || undefined,
  }
}

export default async function NewsListingPage({ searchParams }: ListingProps) {
  const siteSettings = await getSiteSettingsData()
  if (siteSettings?.siteTemplate === 'du') {
    const page = await resolvePage('news', 'du')
    if (page && !page.bridgedFrom) return <DuPage page={await withDuNoticeFeeds(page)} path="/news" />
    return <DuNewsListing articles={await getLatestNews(50)} />
  }
  if (siteSettings?.siteTemplate === 'unique') {
    // Template 4: a "news" page (own or translated); else a built-in news listing with filters + pager.
    const page = (await resolvePage('news', 'unique')) || {
      title: 'News',
      layout: [
        { id: 'h', blockType: 'uqPageHero', variant: 'compact', title: 'News' },
        { id: 'n', blockType: 'uqNewsList', source: 'news', featuredFirst: true, pager: { enabled: true, pageSize: 10 }, filters: { enabled: true } },
      ],
    }
    return <UqPage page={page} searchParams={await searchParams} path="/news" />
  }
  if (siteSettings?.siteTemplate === 'ub') {
    // Template 3: a "news" page (own or translated); else a built-in news grid.
    const page = (await resolvePage('news', 'ub')) || {
      title: 'News',
      layout: [
        { id: 'h', blockType: 'ubPageHeader', heading: 'News' },
        { id: 'g', blockType: 'ubNewsGrid', feature: 3, pageSize: 8 },
      ],
    }
    return <UbPage page={page} path="/news" searchParams={await searchParams} />
  }
  if (siteSettings?.siteTemplate === 'ox') {
    // Template 2: the news landing is the ox-pages "news" doc (feature hero, lists, filters…), else
    // another template's "news" page translated (content bridge, Template 4 first).
    const oxPage = await resolvePage('news', 'ox')
    if (!oxPage) notFound()
    return <OxPage page={oxPage} searchParams={await searchParams} path="/news" />
  }
  // Template 1 keeps its built-in news listing (Site Settings → News listing) at /news: that listing is
  // its own page for this slug, so another template's "news" page never replaces it.
  const [settings, articles] = await Promise.all([Promise.resolve(siteSettings), getLatestNews(50)])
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
