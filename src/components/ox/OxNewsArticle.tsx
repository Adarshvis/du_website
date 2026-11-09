/**
 * Template 2 news article (proto-ox/layouts/news/article/index.html) from a News doc + its `ox`
 * group: breadcrumb (Home › News › title) → stacked page hero (title, excerpt standfirst, Published +
 * reading-time badge, byline, topics, ox.image + caption) → watermark → `ox.layout` blocks →
 * feedback. Without `ox.layout` the article body falls back to the Content field in the proto
 * article layout (prose 7 cols + sticky share/topics panel) followed by related stories.
 */
import React from 'react'
import { PageRuntime } from './PageRuntime'
import { getOxNews, getOxPageBySlug, getOxThemeSettings } from '@/lib/payload'
import { Icon, Tags, arr, lexicalParas, str, type Any } from './lib'
import { OxRich } from './OxRichText'
import { Breadcrumb, type SearchParams } from './parts'
import { OxWatermark } from './OxWatermark'
import { OxFeedback } from './OxFeedback'
import { OxPageHero } from './blocks/heroes'
import { CardGrid } from './blocks/lists'
import { ShareButtons } from './blocks/layout'
import { OxBlocks } from './OxBlockRenderer'
import { fromNews, newsBadges, newsImage, newsTagItems, newsTags } from './data'

const SITE = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')

const shareItems = (url: string, title: string) => {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    { icon: 'x', label: 'Share on X', url: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { icon: 'facebook', label: 'Share on Facebook', url: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { icon: 'linkedin', label: 'Share on LinkedIn', url: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { icon: 'mail', label: 'Share by email', url: `mailto:?subject=${t}&body=${u}` },
  ]
}

export async function OxNewsArticle({ article: n, searchParams = {} }: { article: Any; searchParams?: SearchParams }) {
  const [theme, newsPage] = await Promise.all([getOxThemeSettings(), getOxPageBySlug('news')])
  const ox = n.ox || {}
  const title = str(n.title)
  const path = `/news/${n.slug}`
  const tags = newsTagItems(n).map((t) => ({ label: t.label, url: t.url || '/news' }))
  const image = newsImage({ ox: { image: ox.image }, featuredImage: n.featuredImage })
  const byline = ox.byline?.name || ox.byline?.role ? ox.byline : n.author ? { name: `By ${n.author}` } : null
  const hero = {
    blockType: 'oxPageHero',
    variant: 'stacked',
    title,
    intro: n.excerpt ? lexicalParas(str(n.excerpt)) : null,
    image,
    caption: str(ox.caption) || str(n.heroCaption),
    badges: newsBadges(n),
    byline,
    tags,
    tagsLabel: str(ox.tagsLabel) || 'Topics',
    sec: {},
  }
  const layout = arr(ox.layout)
  const heroEl = <OxPageHero block={hero} ctx={{ index: 0, uid: 'article', searchParams, path }} as="header" titleId="article-title" />

  let body: React.ReactNode
  if (layout.length) {
    // proto: the hero + the article columns sit in <article>; related stories follow outside it.
    const [first, ...rest] = layout
    const inArticle = first?.blockType === 'oxColumns'
    body = (
      <>
        <article aria-labelledby="article-title">
          {heroEl}
          <OxWatermark settings={theme} />
          {inArticle && <OxBlocks blocks={[first]} searchParams={searchParams} path={path} pageTitle={title} />}
        </article>
        <OxBlocks blocks={inArticle ? rest : layout} searchParams={searchParams} path={path} pageTitle={title} uidPrefix={inArticle ? 'r' : 'b'} />
      </>
    )
  } else {
    const all = await getOxNews(50)
    const cats = newsTags(n).map((t) => t.toLowerCase())
    const others = all.filter((x: Any) => x.id !== n.id)
    const shares = (x: Any) => newsTags(x).some((t) => cats.includes(t.toLowerCase()))
    const related = [...others.filter(shares), ...others.filter((x: Any) => !shares(x))].slice(0, 4).map(fromNews)
    const share = shareItems(`${SITE}${path}`, title)
    body = (
      <>
        <article aria-labelledby="article-title">
          {heroEl}
          <OxWatermark settings={theme} />
          <section className="l-section" aria-label="Article">
            <div className="l-container">
              <div className="l-grid l-grid--gap-lg">
                <div className="lg-col-7">
                  <OxRich data={n.content} className="c-prose" />
                  <div className="c-share c-share--rule u-hide-lg-up">
                    <h2 className="c-share__title">Share this story</h2>
                    <ShareButtons items={share} />
                  </div>
                </div>
                <aside className="lg-col-4 lg-col-start-9" aria-label="About this story">
                  <div className="c-info-panel c-info-panel--sticky">
                    <div className="u-hide-md-down">
                      <h2 className="c-info-panel__heading">Share this story</h2>
                      <ShareButtons items={share} />
                    </div>
                    {tags.length > 0 && (
                      <div>
                        <h2 className="c-info-panel__heading">{str(ox.tagsLabel) || 'Topics'}</h2>
                        <Tags tags={tags} />
                      </div>
                    )}
                    {n.externalUrl && (
                      <div>
                        <h2 className="c-info-panel__heading">Related links</h2>
                        <ul className="c-link-list c-link-list--rules">
                          <li>
                            <a href={n.externalUrl} target="_blank" rel="noopener noreferrer">
                              <span className="u-ul">Original source</span>
                              <Icon name="external" />
                            </a>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </article>
        {related.length > 0 && (
          <div className="s-surface">
            <section className="l-section" aria-labelledby="article-related">
              <div className="l-container">
                <div className="c-section-head c-section-head--stretch" data-reveal="">
                  <h2 className="c-section-head__title" id="article-related">
                    Related stories
                  </h2>
                  <a className="c-btn c-btn--secondary" href="/news">
                    Read all news <Icon name="chevron-right" />
                  </a>
                </div>
                <CardGrid items={related} tight reveal />
              </div>
            </section>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'Home', url: '/' }, { label: str(newsPage?.title) || 'News', url: '/news' }, { label: title }]} />
      <main id="main-content" tabIndex={-1}>
        {body}
      </main>
      <OxFeedback settings={theme} />
      <PageRuntime />
    </>
  )
}
