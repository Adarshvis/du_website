import React from 'react'
import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getSafePayload } from '@/lib/payload'

type ArticleProps = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: ArticleProps): Promise<Metadata> {
  const { slug } = await params
  const payload = await getSafePayload()

  if (payload) {
    try {
      const res = await payload.find({
        collection: 'news',
        where: { slug: { equals: slug } },
        limit: 1,
      })
      if (res.docs[0]) {
        return {
          title: `${res.docs[0].title} | USF News`,
          description: res.docs[0].excerpt || undefined,
        }
      }
    } catch (e) {
      // fallback
    }
  }

  const title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${title} | USF News`,
  }
}

export default async function NewsArticlePage({ params }: ArticleProps) {
  const { slug } = await params

  // 1. Check Payload CMS News collection
  const payload = await getSafePayload()
  if (payload) {
    try {
      const res = await payload.find({
        collection: 'news',
        where: { slug: { equals: slug } },
        limit: 1,
      })
      const article = res.docs[0]
      if (article) {
        return (
          <article className="section section--white py-12">
            <div className="container" style={{ maxWidth: '860px', margin: '0 auto' }}>
              <nav className="breadcrumbs mb-6">
                <ul className="breadcrumb_menu u-list">
                  <li className="breadcrumb_item"><Link href="/">Home</Link></li>
                  <li className="breadcrumb_item"><Link href="/news">News</Link></li>
                  <li className="breadcrumb_item">{article.category || 'Story'}</li>
                </ul>
              </nav>

              <header className="article__header mb-8">
                {article.category && (
                  <span className="card__category mb-2 inline-block">{article.category}</span>
                )}
                <h1 className="mainContent_heading" style={{ fontSize: '2.5rem', lineHeight: 1.2 }}>
                  {article.title}
                </h1>
                <div className="article__meta text-muted mt-2" style={{ color: '#555' }}>
                  {article.author && <span>By {article.author} &bull; </span>}
                  {article.publishedAt && <span>{new Date(article.publishedAt).toLocaleDateString()}</span>}
                </div>
              </header>

              {(article.featuredImage || article.fallbackImageUrl) && (
                <div className="article__media mb-8">
                  <img
                    src={(article.featuredImage as any)?.url || article.fallbackImageUrl}
                    alt={article.title}
                    style={{ width: '100%', height: 'auto', borderRadius: '4px' }}
                  />
                </div>
              )}

              {article.excerpt && (
                <div className="article__lead mb-6" style={{ fontSize: '1.25rem', fontWeight: 500 }}>
                  <p>{article.excerpt}</p>
                </div>
              )}

              <div className="article__body content-area">
                {/* Rich text / body */}
                {article.content && typeof article.content === 'string' ? (
                  <div dangerouslySetInnerHTML={{ __html: article.content }} />
                ) : (
                  <p>Full article details available in admin.</p>
                )}
              </div>
            </div>
          </article>
        )
      }
    } catch (e) {
      // Continue to check proto fallback
    }
  }

  // 2. Check proto/news directory for pre-existing articles
  const protoDir = path.join(process.cwd(), 'proto', 'news')
  const possiblePaths = [
    path.join(protoDir, '2026', `${slug}.html`),
    path.join(protoDir, `${slug}.html`),
  ]

  let matchedFile: string | null = null
  for (const p of possiblePaths) {
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      matchedFile = p
      break
    }
  }

  if (matchedFile) {
    const rawHtml = fs.readFileSync(matchedFile, 'utf8')
    const contentMatch = rawHtml.match(/<div id="content"[^>]*>([\s\S]*?)<\/div>\s*<footer/i) ||
      rawHtml.match(/<div id="content"[^>]*>([\s\S]*?)<\/body>/i)

    let contentHtml = contentMatch ? contentMatch[1] : ''
    contentHtml = contentHtml
      .replace(/(\.\.\/)+assets\//g, '/assets/')
      .replace(/assets\//g, '/assets/')
      .replace(/(\.\.\/)+/g, '/')
      .replace(/href="([^":]+)\.html"/g, 'href="/$1"')

    return (
      <div
        className="content-imported"
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
    )
  }

  notFound()
}

