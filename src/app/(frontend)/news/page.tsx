import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getLatestNews } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'News & Stories | University of South Florida',
  description: 'Stay updated with the latest university discoveries, student accomplishments, research impact, and community highlights.',
}

export default async function NewsListingPage() {
  const newsDocs = await getLatestNews(12)

  const articles = newsDocs.length > 0 ? newsDocs : [
    {
      title: 'USF reaches record $775 million in research funding, leading to more real-world impact and solutions',
      slug: 'record-775-million-research-funding',
      category: 'Research & Innovation',
      publishedAt: '2026-10-15',
      excerpt: 'Federal support and private investment power another historic year for university research initiatives.',
      imageUrl: '/assets/images/research-homepage.jpg',
    },
    {
      title: 'How USF’s partnership with Embarc Collective is opening doors for students',
      slug: 'embarc-collective-partnership',
      category: 'Student Life',
      publishedAt: '2026-10-12',
      excerpt: 'Internships and incubator mentoring give undergraduate entrepreneurs direct access to high-growth tech firms.',
      imageUrl: '/assets/images/embarc-homepage.jpg',
    },
    {
      title: 'New AI-powered mosquito trap could help curb dengue outbreaks',
      slug: 'ai-mosquito-trap-curbs-dengue',
      category: 'Research & Innovation',
      publishedAt: '2026-10-08',
      excerpt: 'Bioengineering researchers deploy machine learning sensors to track vector-borne disease vectors in real time.',
      imageUrl: '/assets/images/homepage.jpg',
    },
    {
      title: 'USF-founded startup tests personalized hydration tracker with student-athletes',
      slug: 'startup-tests-hydration-tracker',
      category: 'Athletics',
      publishedAt: '2026-09-28',
      excerpt: 'Wearable micro-sensor technology developed in USF laboratories enhances performance and player safety.',
      imageUrl: '/assets/images/syp-homepage.jpg',
    },
  ]

  return (
    <div className="section section--white py-10">
      <div className="container">
        <div className="sectionHero u-jumbotron u-jumbotron--overlay mb-8">
          <div className="u-wrapper">
            <div className="sectionHero_content u-jumbotron_content">
              <h1 className="sectionHero_heading u-jumbotron_heading">
                <span>USF News & Stories</span>
              </h1>
              <div className="sectionHero_text u-jumbotron_text">
                <p>Groundbreaking research, student achievements, and university momentum across Tampa Bay.</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="breadcrumbs u-wrapper u-clearfix mb-6">
          <ul className="breadcrumb_menu u-list">
            <li className="breadcrumb_item"><Link className="breadcrumb_link" href="/">Home</Link></li>
            <li className="breadcrumb_item">News</li>
          </ul>
        </nav>

        <div className="card-group card-group--featured animate-group">
          {articles.map((item: any, idx: number) => {
            const img = item.featuredImage?.url || item.imageUrl || '/assets/images/tour.jpeg'
            const linkHref = item.slug ? `/news/${item.slug}` : '#'
            return (
              <div key={idx} className="card card--usfgreen animate animate--stagger animate--slide-in">
                <div className="card__image">
                  <img loading="lazy" src={img} alt={item.title} />
                </div>
                <div className="card__content">
                  {item.category && <div className="card__category">{item.category}</div>}
                  <h3 className="card__heading">
                    <Link href={linkHref} className="card__link">
                      {item.title}
                    </Link>
                  </h3>
                  {item.excerpt && (
                    <div className="card__description">
                      <p>{item.excerpt}</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

