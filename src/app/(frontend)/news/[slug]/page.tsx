import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getNewsBySlug, getSiteSettingsData, mediaOf } from '@/lib/payload'
import { UbNewsArticle } from '@/components/ub/UbDetail'
import { OxNewsArticle } from '@/components/ox/OxNewsArticle'
import { UqNewsArticle } from '@/components/unique/UqNewsArticle'
import { DuNewsArticle } from '@/components/du/DuBuiltIn'
import CatchAllPage, { generateMetadata as catchAllMetadata } from '../../[...slug]/page'

type ArticleProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const cleanSlug = (s: string) => decodeURIComponent(s).replace(/\.html?$/i, '')
/**
 * No News doc with this slug: a page at news/<slug> in any template (own page first, else translated
 * through the content bridge) via the catch-all route, which renders the active template's 404 when
 * there is none.
 */
const asCatchAll = async (props: ArticleProps) => ({
  params: Promise.resolve({ slug: ['news', (await props.params).slug] }),
  searchParams: props.searchParams,
})

export async function generateMetadata(props: ArticleProps): Promise<Metadata> {
  const slug = cleanSlug((await props.params).slug)
  const article = await getNewsBySlug(slug)
  if (!article) return catchAllMetadata(await asCatchAll(props))
  const img = mediaOf(article.featuredImage)
  return {
    title: article.title,
    description: article.excerpt || undefined,
    openGraph: img?.url ? { images: [img.url] } : undefined,
  }
}

export default async function NewsArticlePage(props: ArticleProps) {
  const slug = cleanSlug((await props.params).slug)
  const [article, settings] = await Promise.all([getNewsBySlug(slug), getSiteSettingsData()])
  if (!article) return CatchAllPage(await asCatchAll(props))
  if (settings?.siteTemplate === 'du') return <DuNewsArticle article={article} />
  if (settings?.siteTemplate === 'unique') return <UqNewsArticle article={article} searchParams={await props.searchParams} />
  if (settings?.siteTemplate === 'ub') return <UbNewsArticle article={article} />
  // Template 2: News doc → proto-ox news-article design.
  if (settings?.siteTemplate === 'ox') return <OxNewsArticle article={article} searchParams={await props.searchParams} />
  const cfg = settings?.newsListing
  const split = (s?: string | null) => (s || '').split(',').map((t) => t.trim()).filter(Boolean)
  const cats = split(article.category)
  const tags = split((article as any).tags)

  const hero = mediaOf(article.featuredImage)
  const date = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : null

  return (
    <div id="content" className="content" role="main">
      <div className="mainContent mainContent--news">
        {(article.heroVideoUrl || hero?.url) && (
          <div className="articleHero u-wrapper">
            <div className="u-media">
              {article.heroVideoUrl ? (
                <iframe id="hero_iframe" src={article.heroVideoUrl} title={article.title} />
              ) : (
                <img src={hero!.url!} alt={hero!.alt || article.title} />
              )}
            </div>
            {article.heroCaption && (
              <div className="article-hero-caption">
                <p>
                  <em>{article.heroCaption}</em>
                </p>
              </div>
            )}
          </div>
        )}
        <div className="articleContent u-wrapper">
          <h1 id="content-title" className="mainContent_heading">
            {article.title}
          </h1>
          <div className="article-enhanced-byline-social">
            <ul className="article-byline u-list u-clearfix">
              {date && <li className="article-publish-date">{date}</li>}
              {article.category && (
                <li className="article-category">
                  <Link className="article-category-link" href="/news">
                    {article.category}
                  </Link>
                </li>
              )}
              {article.author && <li className="article-author">By {article.author}</li>}
            </ul>
          </div>
          <div className="article-body u-clearfix">
            {article.content && <RichText data={article.content} />}
          </div>
          {cfg?.returnLabel && (
            <p>
              <Link className="u-more widget_moreLink article-return-to-listing" href="/news">
                {cfg.returnLabel}
              </Link>
            </p>
          )}
        </div>
      </div>
      <div className="newsFooter u-wrapper">
        <div className="newsFooter_items u-flex--large">
          <div className="u-flexItem--large">
            {[
              ['Category', cats, 'article-category-link'],
              ['Tags', tags, 'article-tag-link'],
            ].map(
              ([title, list, cn]: any) =>
                list.length > 0 && (
                  <div className="newsWidget" key={title}>
                    <h2 className="newsWidget_heading">{title}</h2>
                    <p className="newsWidget_text">
                      {list.map((c: string, i: number) => (
                        <React.Fragment key={c}>
                          {i > 0 && ', '}
                          <Link className={cn} href="/news">
                            {c}
                          </Link>
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                ),
            )}
            {(cfg?.archiveText || cfg?.archiveYears?.length) && (
              <div className="newsWidget">
                <h2 className="newsWidget_heading">News Archive</h2>
                {cfg?.archiveText && <p className="newsWidget_text">{cfg.archiveText}</p>}
                <ul className="newsWidget_list--h u-list">
                  {cfg?.archiveYears?.map((y) => (
                    <li key={y.id}>
                      <Link href={y.url}>{y.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {cfg?.inTheNews?.length ? (
            <div className="u-flexItem--large">
              <div className="newsWidget">
                <h2 className="newsWidget_heading">{cfg.inTheNewsHeading}</h2>
                <div className="newsItems newsWidget_text">
                  <div className="newsItems_list newsItems_feed">
                    {cfg.inTheNews.map((n) => (
                      <div className="newsItem" key={n.id}>
                        <h3 className="newsItem_headline">
                          <a href={n.url} target="_blank" rel="noopener">
                            {n.title}
                          </a>
                        </h3>
                        {n.date && (
                          <p className="newsItem_details">
                            <span className="newsItem_date">{n.date}</span>
                          </p>
                        )}
                      </div>
                    ))}
                    {cfg.inTheNewsMoreUrl && (
                      <p className="more-usf-itn">
                        <a className="more-usf-itn-link u-more" href={cfg.inTheNewsMoreUrl}>
                          {cfg.inTheNewsMoreLabel}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
