'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'

interface TabOption {
  label: string
  category?: string
  sourceType?: 'latest_news' | 'news_category' | 'events' | 'link'
  isLink?: boolean
  linkUrl?: string
  newTab?: boolean
}

interface NewsItem {
  id?: string
  title: string
  date?: string
  url?: string
  newTab?: boolean
  metaText?: string
  category?: string
}

export interface NewsUpdatesProps {
  block: any
  uid?: string
  initialNews?: any[]
  initialEvents?: any[]
}

const DEFAULT_LEFT_TABS: TabOption[] = [
  { label: 'Spotlight', category: 'Spotlight' },
  { label: 'Lecture Series', category: 'Lecture Series' },
  { label: 'In Media', category: 'In Media' },
  { label: 'View All', isLink: true, linkUrl: '/news' },
]

const DEFAULT_RIGHT_TABS: TabOption[] = [
  { label: 'Latest', sourceType: 'latest_news' },
  { label: 'Press Release', sourceType: 'news_category', category: 'Press Release' },
  { label: 'Events', sourceType: 'events' },
  { label: 'Notifications', sourceType: 'news_category', category: 'Notifications' },
]

const SAMPLE_LEFT_ITEMS: NewsItem[] = [
  {
    title: 'Notification regarding the extension of last date for Inter College Migration for Academic Session 2026-2027',
    date: '2026-10-07T00:00:00.000Z',
    metaText: 'posted on Oct 7, 2026',
    category: 'Spotlight',
    url: '/news/inter-college-migration-2026',
  },
  {
    title: 'Notification regarding implementation of revised rates of licence fee for commercial rates within the University Campus',
    date: '2026-10-01T00:00:00.000Z',
    metaText: 'posted on Oct 1, 2026',
    category: 'Spotlight',
    url: '/news/revised-rates-licence-fee',
  },
  {
    title: "Notification regarding Revision of Booking Payment Policy for University's Venues to Recoveries Ensure Timely Procedure - Estate Section",
    date: '2026-09-30T00:00:00.000Z',
    metaText: 'posted on Sep 30, 2026',
    category: 'Spotlight',
    url: '/news/booking-payment-policy-estate',
  },
  {
    title: 'Vice-Chancellor Internship Scheme (Part-time 2026)',
    date: '2026-09-29T00:00:00.000Z',
    metaText: 'posted on Sep 29, 2026',
    category: 'Spotlight',
    url: '/news/vc-internship-scheme-2026',
  },
  {
    title: 'Distinguished Lecture Series: Advances in Quantum Computing and AI Architectures',
    date: '2026-09-22T00:00:00.000Z',
    metaText: 'posted on Sep 22, 2026',
    category: 'Lecture Series',
    url: '/news/lecture-quantum-ai',
  },
  {
    title: 'University of Delhi featured in Global Higher Education Review 2026',
    date: '2026-09-18T00:00:00.000Z',
    metaText: 'posted on Sep 18, 2026',
    category: 'In Media',
    url: '/news/global-higher-ed-review',
  },
]

const SAMPLE_RIGHT_ITEMS: Record<string, NewsItem[]> = {
  Latest: [
    {
      title: '103rd Annual Convocation',
      date: '2026-11-17T00:00:00.000Z',
      url: '/news/103rd-annual-convocation',
    },
    {
      title: 'NEP: UGCF 2022 Syllabi of Courses of UGCF 2022 & related Notifications',
      date: '2026-11-17T00:00:00.000Z',
      url: '/news/nep-ugcf-2022-syllabi',
    },
    {
      title: 'DUSU Election 2026–2027',
      date: '2026-11-16T00:00:00.000Z',
      url: '/news/dusu-election-2026-2027',
    },
    {
      title: 'Academic calendar notification for undergraduate semester 1 students',
      date: '2026-11-12T00:00:00.000Z',
      url: '/news/academic-calendar-ug',
    },
    {
      title: 'International Youth Leadership Conclave announced at North Campus',
      date: '2026-11-09T00:00:00.000Z',
      url: '/news/youth-leadership-conclave',
    },
  ],
  Events: [
    {
      title: 'International Conference on Sustainable Development & Global Innovation',
      date: '2026-11-22T00:00:00.000Z',
      url: '/events/sustainable-dev-conf',
    },
    {
      title: 'Annual Cultural Festival - Antardhwani 2026',
      date: '2026-11-28T00:00:00.000Z',
      url: '/events/antardhwani-2026',
    },
    {
      title: 'Distinguished Alumni Lecture Series - Prof. Amartya Sen',
      date: '2026-12-05T00:00:00.000Z',
      url: '/events/alumni-lecture-series',
    },
    {
      title: 'National Seminar on Constitutional Law and Democratic Heritage',
      date: '2026-12-12T00:00:00.000Z',
      url: '/events/constitutional-law-seminar',
    },
  ],
  'Press Release': [
    {
      title: 'DU signs landmark MoU with premier European research institutions for academic exchange',
      date: '2026-11-15T00:00:00.000Z',
      url: '/news/press-release-european-mou',
    },
    {
      title: 'University launches comprehensive green campus solar grid initiative',
      date: '2026-11-08T00:00:00.000Z',
      url: '/news/press-release-solar-initiative',
    },
  ],
  Notifications: [
    {
      title: 'Schedule for odd semester examinations 2026 released by Examination Branch',
      date: '2026-11-14T00:00:00.000Z',
      url: '/news/notification-exam-schedule-2026',
    },
    {
      title: 'Notice regarding hostel re-allotment for postgraduate scholars',
      date: '2026-11-02T00:00:00.000Z',
      url: '/news/notification-hostel-reallotment',
    },
  ],
}

function parseDate(dateVal?: string | Date | null): { day: string; month: string; full: string } {
  if (!dateVal) {
    return { day: '01', month: 'OCT', full: 'Oct 1, 2026' }
  }
  const d = new Date(dateVal)
  if (isNaN(d.getTime())) {
    return { day: '01', month: 'OCT', full: 'Oct 1, 2026' }
  }
  const day = String(d.getDate()).padStart(2, '0')
  const month = d.toLocaleDateString('en-US', { month: 'short' })
  const full = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  return { day, month, full }
}

export const NewsUpdates: React.FC<NewsUpdatesProps> = ({
  block = {},
  uid = 'news-updates',
  initialNews = [],
  initialEvents = [],
}) => {
  // Tabs configuration
  const leftTabs: TabOption[] =
    Array.isArray(block.leftTabs) && block.leftTabs.length > 0 ? block.leftTabs : DEFAULT_LEFT_TABS
  const rightTabs: TabOption[] =
    Array.isArray(block.rightTabs) && block.rightTabs.length > 0 ? block.rightTabs : DEFAULT_RIGHT_TABS

  // Active tab state
  const defaultLeftLabel = block.leftDefaultTab || leftTabs[0]?.label || 'Spotlight'
  const defaultRightLabel = block.rightDefaultTab || rightTabs[0]?.label || 'Latest'

  const [activeLeftTab, setActiveLeftTab] = useState<string>(defaultLeftLabel)
  const [activeRightTab, setActiveRightTab] = useState<string>(defaultRightLabel)

  // Remote data states for dynamic loading
  const [fetchedNews, setFetchedNews] = useState<any[]>(initialNews)
  const [fetchedEvents, setFetchedEvents] = useState<any[]>(initialEvents)
  const [loadingLeft, setLoadingLeft] = useState<boolean>(false)
  const [loadingRight, setLoadingRight] = useState<boolean>(false)

  // Fetch collections on mount or tab changes if needed
  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        if (!initialNews || initialNews.length === 0) {
          const res = await fetch('/api/news?where[status][equals]=published&sort=-publishedAt&limit=20')
          if (res.ok) {
            const data = await res.json()
            if (active && data?.docs?.length) {
              setFetchedNews(data.docs)
            }
          }
        }
      } catch (err) {
        // Fallbacks remain available
      }

      try {
        if (!initialEvents || initialEvents.length === 0) {
          const res = await fetch('/api/events?sort=startDate&limit=15')
          if (res.ok) {
            const data = await res.json()
            if (active && data?.docs?.length) {
              setFetchedEvents(data.docs)
            }
          }
        }
      } catch (err) {
        // Fallbacks remain available
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [initialNews, initialEvents])

  // Resolve left tab definition
  const currentLeftTab = useMemo(() => {
    return leftTabs.find((t) => t.label === activeLeftTab) || leftTabs[0]
  }, [leftTabs, activeLeftTab])

  // Resolve left column items
  const leftItems = useMemo<NewsItem[]>(() => {
    const maxItems = block.leftMaxItems || 8
    const manualItems = (block.leftManualItems || []).map((m: any) => ({
      title: m.title,
      date: m.date,
      url: m.url || '#',
      newTab: m.newTab,
      metaText: m.metaText,
      category: m.category,
    }))

    // Filter manual items by category if provided
    const manualFiltered = currentLeftTab?.category
      ? manualItems.filter(
          (m: NewsItem) =>
            m.category && m.category.toLowerCase().includes(currentLeftTab.category!.toLowerCase()),
        )
      : manualItems

    if (manualFiltered.length > 0) {
      return manualFiltered.slice(0, maxItems)
    }

    // Filter fetched news
    const cat = currentLeftTab?.category?.trim().toLowerCase()
    let pool = fetchedNews
    if (cat) {
      pool = fetchedNews.filter(
        (n: any) =>
          typeof n.category === 'string' && n.category.toLowerCase().includes(cat),
      )
    }

    if (pool && pool.length > 0) {
      return pool.slice(0, maxItems).map((n: any) => {
        const d = parseDate(n.publishedAt)
        return {
          id: n.id,
          title: n.title,
          date: n.publishedAt,
          url: n.externalUrl || `/news/${n.slug}.html`,
          newTab: Boolean(n.externalUrl),
          metaText: `posted on ${d.full}`,
        }
      })
    }

    // Filter sample fallback items
    if (cat) {
      const filteredSamples = SAMPLE_LEFT_ITEMS.filter((s) =>
        s.category?.toLowerCase().includes(cat),
      )
      if (filteredSamples.length > 0) return filteredSamples.slice(0, maxItems)
    }

    return SAMPLE_LEFT_ITEMS.slice(0, maxItems)
  }, [block.leftMaxItems, block.leftManualItems, currentLeftTab, fetchedNews])

  // Resolve right tab definition
  const currentRightTab = useMemo(() => {
    return rightTabs.find((t) => t.label === activeRightTab) || rightTabs[0]
  }, [rightTabs, activeRightTab])

  // Resolve right column items
  const rightItems = useMemo<NewsItem[]>(() => {
    const maxItems = block.rightMaxItems || 8
    const manualItems = (block.rightManualItems || []).map((m: any) => ({
      title: m.title,
      date: m.date,
      url: m.url || '#',
      newTab: m.newTab,
      tabLabel: m.tabLabel,
    }))

    // Manual items matched by tab label
    const manualFiltered = manualItems.filter(
      (m: any) => !m.tabLabel || m.tabLabel.toLowerCase() === activeRightTab.toLowerCase(),
    )
    if (manualFiltered.length > 0) {
      return manualFiltered.slice(0, maxItems)
    }

    const sType = currentRightTab?.sourceType || 'latest_news'

    if (sType === 'events') {
      if (fetchedEvents && fetchedEvents.length > 0) {
        return fetchedEvents.slice(0, maxItems).map((e: any) => ({
          id: e.id,
          title: e.title,
          date: e.startDate,
          url: e.link || `/events/${e.slug}.html`,
        }))
      }
      return (SAMPLE_RIGHT_ITEMS['Events'] || []).slice(0, maxItems)
    }

    if (sType === 'news_category' && currentRightTab?.category) {
      const cat = currentRightTab.category.toLowerCase()
      const filtered = (fetchedNews || []).filter(
        (n: any) => typeof n.category === 'string' && n.category.toLowerCase().includes(cat),
      )
      if (filtered.length > 0) {
        return filtered.slice(0, maxItems).map((n: any) => ({
          id: n.id,
          title: n.title,
          date: n.publishedAt,
          url: n.externalUrl || `/news/${n.slug}.html`,
          newTab: Boolean(n.externalUrl),
        }))
      }
      const sampleMatch = SAMPLE_RIGHT_ITEMS[currentRightTab.label] || SAMPLE_RIGHT_ITEMS['Latest']
      return (sampleMatch || []).slice(0, maxItems)
    }

    // Default 'latest_news'
    if (fetchedNews && fetchedNews.length > 0) {
      return fetchedNews.slice(0, maxItems).map((n: any) => ({
        id: n.id,
        title: n.title,
        date: n.publishedAt,
        url: n.externalUrl || `/news/${n.slug}.html`,
        newTab: Boolean(n.externalUrl),
      }))
    }

    const samples = SAMPLE_RIGHT_ITEMS[activeRightTab] || SAMPLE_RIGHT_ITEMS['Latest'] || []
    return samples.slice(0, maxItems)
  }, [
    block.rightMaxItems,
    block.rightManualItems,
    currentRightTab,
    activeRightTab,
    fetchedNews,
    fetchedEvents,
  ])

  // Custom CSS variables for runtime styling
  const customStyles: React.CSSProperties = {
    ['--nu-section-bg' as any]: block.sectionBgColor || 'transparent',
    ['--nu-card-bg' as any]: block.cardBgColor || '#ffffff',
    ['--nu-card-border' as any]: block.cardBorderColor || '#f1f5f9',
    ['--nu-active-pill-bg' as any]: block.activePillBg || '#f3e8ff',
    ['--nu-active-pill-text' as any]: block.activePillTextColor || '#581c87',
    ['--nu-inactive-pill-text' as any]: block.inactivePillTextColor || '#475569',
    ['--nu-date-day' as any]: block.dateDayColor || '#1e293b',
    ['--nu-date-month' as any]: block.dateMonthColor || '#64748b',
    ['--nu-title' as any]: block.itemTitleColor || '#1e293b',
    ['--nu-title-hover' as any]: block.itemTitleHoverColor || '#741f47',
    ['--nu-meta-bg' as any]: block.metaBadgeBg || '#f8fafc',
    ['--nu-meta-border' as any]: block.metaBadgeBorder || '#e2e8f0',
    ['--nu-meta-text' as any]: block.metaBadgeTextColor || '#64748b',
    ['--nu-scrollbar' as any]: block.scrollbarColor || '#d946ef',
    ['--nu-radius' as any]: `${block.cardBorderRadius ?? 16}px`,
    ['--nu-padding-y' as any]: `${block.sectionPaddingY ?? 48}px`,
    ['--nu-scroll-height' as any]: `${block.cardHeight ?? 420}px`,
  }

  // Heading setup
  const heading = block.heading ?? 'Latest @DU'
  const headingAlign = block.headingAlignment || 'center'
  const headingColor = block.headingColor || '#4a044e'
  const headingSize = block.headingSize || 'h2'
  const subheading = block.subheading

  // Container width
  const containerClass =
    block.containerWidth === 'wide'
      ? 'nu-container nu-container--wide'
      : block.containerWidth === 'full'
        ? 'nu-container nu-container--full'
        : 'nu-container'

  // Ratio class
  const ratioClass =
    block.columnRatio === '50-50'
      ? 'nu-grid--50-50'
      : block.columnRatio === '70-30'
        ? 'nu-grid--70-30'
        : 'nu-grid--62-38'

  // Shadow class
  const shadowClass =
    block.cardShadow === 'none'
      ? 'nu-card--shadow-none'
      : block.cardShadow === 'light'
        ? 'nu-card--shadow-light'
        : block.cardShadow === 'strong'
          ? 'nu-card--shadow-strong'
          : 'nu-card--shadow-medium'

  const showMetaBadge = block.leftShowMetaBadge !== false
  const enableScrollbar = block.enableScrollbar !== false

  const inlineResetCss = `
    .content #${uid} *,
    .content #${uid} * + *,
    #${uid} *,
    #${uid} * + * {
      margin-top: 0 !important;
    }
    #${uid} .nu-heading-wrap {
      margin-bottom: 2rem !important;
    }
    #${uid} .nu-subheading {
      margin-top: 0.5rem !important;
    }
    #${uid} .nu-top-bar {
      margin-bottom: 1rem !important;
    }
    #${uid} .nu-grid {
      margin-top: 0 !important;
    }
    #${uid} .nu-card {
      margin-top: 0 !important;
    }
    #${uid} .nu-card--left {
      height: calc(${block.cardHeight ?? 420}px + 52px) !important;
      margin-top: 0 !important;
    }
    #${uid} .nu-card--right {
      height: calc(${block.cardHeight ?? 420}px + 52px) !important;
      margin-top: 0 !important;
    }
    #${uid} .nu-item {
      margin-top: 0 !important;
    }
    #${uid} .nu-content-box {
      margin-top: 0 !important;
    }
    #${uid} .nu-item-title {
      margin: 0 !important;
      color: ${block.itemTitleColor || '#1e293b'} !important;
    }
    #${uid} .nu-item-link {
      color: ${block.itemTitleColor || '#1e293b'} !important;
    }
    #${uid} .nu-date-month {
      margin-top: 3px !important;
    }
    #${uid} .nu-meta-badge {
      margin-top: 6px !important;
    }
    #${uid} .nu-card-scrollable::-webkit-scrollbar-button {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  `

  return (
    <section
      id={uid}
      className={`nu-section ${containerClass}`}
      style={customStyles}
      aria-label={heading || 'News and Updates'}
    >
      <style dangerouslySetInnerHTML={{ __html: inlineResetCss }} />

      {/* Section Heading */}
      {heading && (
        <div className={`nu-heading-wrap nu-heading-wrap--${headingAlign}`}>
          {headingSize === 'h1' && (
            <h1 className="nu-heading" style={{ color: headingColor }}>
              {heading}
            </h1>
          )}
          {headingSize === 'h2' && (
            <h2 className="nu-heading" style={{ color: headingColor }}>
              {heading}
            </h2>
          )}
          {headingSize === 'h3' && (
            <h3 className="nu-heading" style={{ color: headingColor }}>
              {heading}
            </h3>
          )}
          {subheading && <p className="nu-subheading">{subheading}</p>}
        </div>
      )}

      {/* Top Filter Pills Row (aligned with left column) */}
      <div className={`nu-top-bar ${ratioClass}`}>
        <div className="nu-pills-nav" role="tablist" aria-label="News categories">
          {leftTabs.map((tab, idx) => {
            if (tab.isLink && tab.linkUrl) {
              return (
                <Link
                  key={idx}
                  href={tab.linkUrl}
                  target={tab.newTab ? '_blank' : undefined}
                  rel={tab.newTab ? 'noopener noreferrer' : undefined}
                  className="nu-pill nu-pill--link"
                >
                  {tab.label}
                </Link>
              )
            }
            const isActive = activeLeftTab === tab.label
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`nu-pill ${isActive ? 'nu-pill--active' : ''}`}
                onClick={() => setActiveLeftTab(tab.label)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
        <div className="nu-top-bar-spacer" aria-hidden="true" />
      </div>

      {/* Main Dual-Column Grid */}
      <div className={`nu-grid ${ratioClass}`}>
        {/* LEFT CARD */}
        <div className={`nu-card nu-card--left ${shadowClass}`}>
          <div
            className={`nu-card-scrollable ${enableScrollbar ? 'nu-custom-scroll' : ''}`}
            role="feed"
            aria-busy={loadingLeft}
          >
            <ul className="nu-items-list" role="list">
              {leftItems.map((item, idx) => {
                const d = parseDate(item.date)
                const meta = item.metaText || `posted on ${d.full}`
                const href = item.url || '#'
                const isExternal = Boolean(item.newTab || href.startsWith('http'))

                return (
                  <li key={item.id || idx} className="nu-item">
                    {/* Date Block */}
                    <div className="nu-date-box" aria-hidden="true">
                      <span className="nu-date-day">{d.day}</span>
                      <span className="nu-date-month">{d.month}</span>
                    </div>

                    {/* Content Block */}
                    <div className="nu-content-box">
                      <div className="nu-item-title">
                        {isExternal ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nu-item-link"
                          >
                            {item.title}
                          </a>
                        ) : (
                          <Link href={href} className="nu-item-link">
                            {item.title}
                          </Link>
                        )}
                      </div>

                      {showMetaBadge && meta && (
                        <div className="nu-meta-badge">
                          <span>{meta}</span>
                        </div>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* RIGHT CARD */}
        <div className={`nu-card nu-card--right ${shadowClass}`}>
          {/* Header Tabs */}
          <div className="nu-card-header" role="tablist" aria-label="Updates filter">
            {rightTabs.map((tab, idx) => {
              if (tab.sourceType === 'link' && tab.linkUrl) {
                return (
                  <Link
                    key={idx}
                    href={tab.linkUrl}
                    target={tab.newTab ? '_blank' : undefined}
                    rel={tab.newTab ? 'noopener noreferrer' : undefined}
                    className="nu-card-tab nu-card-tab--link"
                  >
                    {tab.label}
                  </Link>
                )
              }
              const isActive = activeRightTab === tab.label
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`nu-card-tab ${isActive ? 'nu-card-tab--active' : ''}`}
                  onClick={() => setActiveRightTab(tab.label)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Right Card Content */}
          <div
            className={`nu-card-scrollable ${enableScrollbar ? 'nu-custom-scroll' : ''}`}
            role="feed"
            aria-busy={loadingRight}
          >
            <ul className="nu-items-list" role="list">
              {rightItems.map((item, idx) => {
                const d = parseDate(item.date)
                const href = item.url || '#'
                const isExternal = Boolean(item.newTab || href.startsWith('http'))

                return (
                  <li key={item.id || idx} className="nu-item nu-item--compact">
                    {/* Date Block */}
                    <div className="nu-date-box" aria-hidden="true">
                      <span className="nu-date-day">{d.day}</span>
                      <span className="nu-date-month">{d.month}</span>
                    </div>

                    {/* Content Block */}
                    <div className="nu-content-box">
                      <div className="nu-item-title">
                        {isExternal ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nu-item-link"
                          >
                            {item.title}
                          </a>
                        ) : (
                          <Link href={href} className="nu-item-link">
                            {item.title}
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
