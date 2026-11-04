import React from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { getPageBySlug } from '@/lib/payload'
import { findPrototypeFile, parsePrototypeHtmlFile } from '@/lib/prototypeLoader'

type PageProps = {
  params: Promise<{
    slug: string[]
  }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const slugPath = slug.join('/')

  // 1. Check Payload CMS
  const pageDoc = await getPageBySlug(slugPath)
  if (pageDoc?.title) {
    return {
      title: `${pageDoc.title} | University of South Florida`,
      description: pageDoc.metaDescription || undefined,
    }
  }

  // 2. Check Prototype File
  const protoMatch = findPrototypeFile(slugPath)
  if (protoMatch) {
    const parsed = parsePrototypeHtmlFile(protoMatch.filePath, protoMatch.slug)
    if (parsed) {
      return {
        title: `${parsed.title} | University of South Florida`,
        description: parsed.metaDescription || undefined,
      }
    }
  }

  const formattedTitle = slug[slug.length - 1]
    .replace(/-/g, ' ')
    .replace(/\.html$/, '')
    .replace(/\b\w/g, (c) => c.toUpperCase())

  return {
    title: `${formattedTitle} | University of South Florida`,
  }
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params
  const slugPath = slug.join('/')

  // 1. Load from Payload CMS Pages collection
  const pageDoc = await getPageBySlug(slugPath)

  if (pageDoc?.layout && pageDoc.layout.length > 0) {
    return <BlockRenderer blocks={pageDoc.layout} />
  }

  // 2. Fallback: If not yet seeded in CMS, build structured blocks from prototype
  const protoMatch = findPrototypeFile(slugPath)
  if (protoMatch) {
    const parsed = parsePrototypeHtmlFile(protoMatch.filePath, protoMatch.slug)
    if (parsed) {
      const fallbackBlocks: any[] = [
        {
          blockType: 'interiorHero',
          title: parsed.title,
          tagline: parsed.metaDescription || 'University of South Florida',
          bgImageUrl: '/assets/images/about-hero.jpg',
          backgroundColor: 'evergreen',
          overlay: 'overlay',
          alignment: 'left',
        },
        {
          blockType: 'sidebarPageLayout',
          sidebarTitle: 'Secondary Navigation',
          sidebarLinks: [
            { label: 'Overview', url: '/about-usf', isActive: slugPath === 'about-usf' },
            { label: 'Mission', url: '/about-usf/mission-vision.html', isActive: slugPath.includes('mission') },
            { label: 'History and Traditions', url: '/about-usf/history-traditions.html', isActive: slugPath.includes('history') },
            { label: 'Facts and Statistics', url: '/about-usf/facts-statistics.html', isActive: slugPath.includes('facts') },
            { label: 'Student Consumer Information', url: '/about-usf/student-consumer-information.html', isActive: slugPath.includes('consumer') },
            { label: 'Leadership', url: '/about-usf/leadership.html', isActive: slugPath.includes('leadership') },
            { label: 'Accreditation', url: '/about-usf/accreditation.html', isActive: slugPath.includes('accreditation') },
            { label: 'Visit USF', url: '/about-usf/visit-usf.html', isActive: slugPath.includes('visit') },
          ],
          mainHeading: parsed.title,
          leadParagraph: parsed.metaDescription,
          sections: [
            {
              heading: 'About This Program & Department',
              body: 'The University of South Florida is dedicated to student success and empowering individuals to maximize their potential for lifelong achievement.',
              linkText: 'Explore More at USF',
              linkUrl: '/about-usf',
            },
          ],
          calloutBanner: {
            showCallout: true,
            calloutHeading: 'USF joins prestigious AAU',
            calloutDescription:
              'Being an AAU member formalizes USF’s position as a leading research university and Florida’s fastest-rising institution of higher learning.',
            calloutImageUrl: '/assets/images/about-aau-400x400.jpg',
            calloutLinkUrl: 'https://www.usf.edu/news/2024/aau-membership-helping-accelerate-usfs-impact.aspx',
            calloutLinkText: 'Read Announcement',
          },
        },
      ]
      return <BlockRenderer blocks={fallbackBlocks} />
    }
  }

  notFound()
}
