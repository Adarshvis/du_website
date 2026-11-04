import React from 'react'
import { BlockRenderer } from '@/components/BlockRenderer'
import { getPageBySlug, getLatestNews, getUpcomingEvents } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [pageDoc, latestNews, upcomingEvents] = await Promise.all([
    getPageBySlug('home'),
    getLatestNews(4),
    getUpcomingEvents(3),
  ])

  // If page is configured in Payload CMS, use its blocks
  const blocks = pageDoc?.layout || [
    {
      blockType: 'heroBanner',
      badge: '70 Years of Bold',
      headline: '70 Years of Bold',
      subheadline: 'Celebrating how far we’ve come while building a bolder future',
      videoUrl: '/assets/videos/hoco-26-hero.mp4',
      posterImageUrl: '/assets/images/hoco-26.jpeg',
      primaryButtonText: 'Explore our story',
      primaryButtonUrl: '/campaigns/bold70',
    },
    {
      blockType: 'audienceGateway',
      title: 'Start your journey:',
      options: [
        { label: 'Undergraduate Majors', url: 'https://www.usf.edu/undergrad-catalog-programs-a-z' },
        { label: 'Cost Calculator', url: 'https://tup-ofa.forest.usf.edu/cost_calculator' },
        { label: 'Financial Aid', url: '/financial-aid/getstarted.html' },
        { label: 'Check Application Status', url: 'https://discover.usf.edu/apply/status' },
        { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms' },
        { label: 'Future Freshman Students', url: '/admissions/freshmen' },
        { label: 'Future Transfer Students', url: '/admissions/transfer' },
        { label: 'Future International Students', url: '/admissions/international' },
        { label: 'Future Medical Students', url: 'https://health.usf.edu/education' },
      ],
    },
    {
      blockType: 'trendingHighlights',
      heading: 'Trending at USF',
      cards: [
        {
          badge: '',
          title: 'Visit USF',
          excerpt: 'Take a guided tour for an up-close look at each USF campus.',
          imageUrl: '/assets/images/tour.jpeg',
          linkUrl: '/admissions/visit',
        },
        {
          badge: '',
          title: 'Apply Now',
          excerpt: 'Ready to become a Bull? Our application is open!',
          imageUrl: '/assets/images/700x525-student-go-bulls.jpeg',
          linkUrl: '/admissions',
        },
        {
          badge: '',
          title: 'The FAFSA Is Open',
          excerpt: 'Apply early to maximize your financial aid opportunities.',
          imageUrl: '/assets/images/msc.jpg',
          linkUrl: '/financial-aid/apply',
        },
      ],
    },
    {
      blockType: 'builtForFuture',
      headline: 'Built for Your Future',
      body: 'At the University of South Florida, your goals fuel everything we do. Explore a community driven by innovation, and the power to shape what comes next.',
    },
    {
      blockType: 'statsCounter',
      stats: [
        { value: '#46', label: 'Among all Public Universities' },
        { value: 'Top 16', label: 'Medical School in the Nation' },
        { value: 'Top 30', label: 'Best Value Among all Public Universities' },
        { value: '$775M', label: 'in Research Funding (2026)' },
      ],
    },
    {
      blockType: 'liveLife',
      heading: 'Live the Bulls Life',
    },
    {
      blockType: 'oneUsf',
      heading: 'We are One USF',
      quote: "Located in the vibrant Tampa Bay region, USF's campuses and USF Health connect to serve nearly 50,000 students. Explore each location below.",
    },
    {
      blockType: 'eventsFeed',
      heading: 'Events',
      maxEvents: 3,
      viewAllUrl: '/calendar',
    },
    {
      blockType: 'featuredNews',
      heading: 'Featured News',
      maxArticles: 4,
      viewAllUrl: '/news',
    },
    {
      blockType: 'momentStartsNow',
      headline: 'Your Moment Starts Now',
      subtitle: 'Connect with us on social media to stay inspired by campus moments, student stories, and the people who make USF extraordinary.',
    },
  ]

  return (
    <div id="content" className="page" role="main">
      <BlockRenderer
        blocks={blocks}
        latestNews={latestNews}
        upcomingEvents={upcomingEvents}
      />
    </div>
  )
}

