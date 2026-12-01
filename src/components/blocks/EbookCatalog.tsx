'use client'

import React, { useState, useMemo } from 'react'
import { LucideIcon } from '../LucideIcon'
import { isLucideIcon } from '@/lib/lucideIcons'

export interface EbookItem {
  id?: string
  title: string
  category?: string
  description?: string
  coverImage?: any
  coverTheme?: 'auto' | 'navy' | 'cream' | 'wine' | 'green' | 'slate' | 'beige' | 'custom'
  customCoverBg?: string
  customCoverText?: string
  coverIcon?: string
  readUrl?: string
  readButtonText?: string
  readNewTab?: boolean
  downloadUrl?: string
  showDownload?: boolean
}

export interface EbookCatalogProps {
  heading?: string
  headingAlignment?: 'left' | 'center' | 'right'
  subheading?: string
  enableSearch?: boolean
  searchPlaceholder?: string
  searchButtonText?: string
  enableViewToggle?: boolean
  defaultView?: 'grid' | 'list'
  enablePagination?: boolean
  itemsPerPage?: number
  columns?: '2' | '3' | '4'
  cardRadius?: string
  cardShadow?: 'none' | 'subtle' | 'medium'
  items?: EbookItem[]
  // Color & typography customization
  buttonBgColor?: string
  buttonTextColor?: string
  buttonHoverBg?: string
  tagBgColor?: string
  tagTextColor?: string
  titleColor?: string
  descriptionColor?: string
  cardBgColor?: string
  cardBorderColor?: string
  searchBarBg?: string
  searchBarBorder?: string
  searchBarTextColor?: string
  sectionBgColor?: string
  headingColor?: string
  subheadingColor?: string
}

// 8 Sample books matching the screenshot
const DEFAULT_SAMPLE_BOOKS: EbookItem[] = [
  {
    title: 'Data Science Essentials',
    category: 'Computer Science',
    description: 'A beginner-friendly guide to data science concepts and tools.',
    coverTheme: 'navy',
    coverIcon: 'network',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Modern Physics',
    category: 'Science',
    description: 'Explore the fundamentals of modern physics.',
    coverTheme: 'cream',
    coverIcon: 'atom',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Indian History',
    category: 'Social Sciences',
    description: "A comprehensive look into India's rich history.",
    coverTheme: 'wine',
    coverIcon: 'monument',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Machine Learning',
    category: 'Computer Science',
    description: 'Understand ML concepts and algorithms.',
    coverTheme: 'navy',
    coverIcon: 'circuit',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Environmental Science',
    category: 'Science',
    description: 'Learn about our planet and sustainable future.',
    coverTheme: 'green',
    coverIcon: 'earth',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Database Systems',
    category: 'Computer Science',
    description: 'A complete guide to database management.',
    coverTheme: 'slate',
    coverIcon: 'database',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Competitive Exam Guide',
    category: 'Exam Preparation',
    description: 'Your ultimate guide for competitive exams.',
    coverTheme: 'beige',
    coverIcon: 'trophy',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
  {
    title: 'Research Methodology',
    category: 'Research',
    description: 'Learn research methods and techniques.',
    coverTheme: 'wine',
    coverIcon: 'chart',
    readUrl: '#',
    readButtonText: 'Read Now',
    readNewTab: true,
    showDownload: true,
    downloadUrl: '#',
  },
]

// Cover Theme Color Palettes
const THEME_STYLES: Record<string, { bg: string; text: string; accent: string }> = {
  navy: { bg: 'linear-gradient(145deg, #0b1e36 0%, #0d2847 60%, #061527 100%)', text: '#ffffff', accent: '#38bdf8' },
  cream: { bg: 'linear-gradient(145deg, #fdf6ec 0%, #f7ebdb 70%, #ebd8c3 100%)', text: '#1e293b', accent: '#0284c7' },
  wine: { bg: 'linear-gradient(145deg, #7c1d2e 0%, #631522 70%, #4a0d17 100%)', text: '#ffffff', accent: '#f59e0b' },
  green: { bg: 'linear-gradient(145deg, #1d522f 0%, #174225 70%, #0e2b17 100%)', text: '#ffffff', accent: '#86efac' },
  slate: { bg: 'linear-gradient(145deg, #1e293b 0%, #152238 70%, #0d1524 100%)', text: '#ffffff', accent: '#38bdf8' },
  beige: { bg: 'linear-gradient(145deg, #fbf2e9 0%, #f4e3d3 70%, #e9ceb7 100%)', text: '#1e293b', accent: '#eab308' },
}

export const EbookCatalog: React.FC<EbookCatalogProps> = (props) => {
  const [searchInput, setSearchInput] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(props.defaultView || 'grid')
  const [currentPage, setCurrentPage] = useState(1)

  const items = props.items && props.items.length > 0 ? props.items : DEFAULT_SAMPLE_BOOKS
  const showSearch = props.enableSearch !== false
  const showViewToggle = props.enableViewToggle !== false
  const showPagination = props.enablePagination !== false
  const itemsPerPage = Number(props.itemsPerPage) || 8

  // Filter items
  const filteredItems = useMemo(() => {
    const q = activeQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter((book) => {
      const matchTitle = book.title?.toLowerCase().includes(q)
      const matchCat = book.category?.toLowerCase().includes(q)
      const matchDesc = book.description?.toLowerCase().includes(q)
      return matchTitle || matchCat || matchDesc
    })
  }, [items, activeQuery])

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage))
  const displayedItems = useMemo(() => {
    if (!showPagination) return filteredItems
    const start = (currentPage - 1) * itemsPerPage
    return filteredItems.slice(start, start + itemsPerPage)
  }, [filteredItems, showPagination, currentPage, itemsPerPage])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setActiveQuery(searchInput)
    setCurrentPage(1)
  }

  const handleClearSearch = () => {
    setSearchInput('')
    setActiveQuery('')
    setCurrentPage(1)
  }

  // CSS variables for full configurability
  const customStyles: React.CSSProperties = {
    ['--eb-btn-bg' as any]: props.buttonBgColor || '#5B1425',
    ['--eb-btn-text' as any]: props.buttonTextColor || '#FFFFFF',
    ['--eb-btn-hover' as any]: props.buttonHoverBg || '#7B1D34',
    ['--eb-tag-bg' as any]: props.tagBgColor || '#FDE8E8',
    ['--eb-tag-text' as any]: props.tagTextColor || '#5B1425',
    ['--eb-title-color' as any]: props.titleColor || '#1E293B',
    ['--eb-desc-color' as any]: props.descriptionColor || '#64748B',
    ['--eb-card-bg' as any]: props.cardBgColor || '#FFFFFF',
    ['--eb-card-border' as any]: props.cardBorderColor || '#EBE4E5',
    ['--eb-card-radius' as any]: props.cardRadius || '16px',
    ['--eb-search-bg' as any]: props.searchBarBg || '#FFFFFF',
    ['--eb-search-border' as any]: props.searchBarBorder || '#E2E8F0',
    ['--eb-search-text' as any]: props.searchBarTextColor || '#1E293B',
    ['--eb-section-bg' as any]: props.sectionBgColor || 'transparent',
    ['--eb-heading-color' as any]: props.headingColor || '#1E293B',
    ['--eb-subheading-color' as any]: props.subheadingColor || '#64748B',
  }

  const columnsClass = `cols-${props.columns || '4'}`
  const shadowClass = `shadow-${props.cardShadow || 'subtle'}`

  // Render SVG graphic for book covers
  const renderCoverGraphic = (theme: string, icon?: string) => {
    if (isLucideIcon(icon)) {
      return <LucideIcon name={icon} size={42} strokeWidth={1.65} />
    }
    switch (icon) {
      case 'atom':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="2.5" fill="#0284c7" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" />
            <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(90 12 12)" />
          </svg>
        )
      case 'monument':
        return (
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 21h16" />
            <path d="M6 21V11l6-5 6 5v10" />
            <path d="M10 21v-5a2 2 0 0 1 4 0v5" />
            <circle cx="12" cy="3.5" r="1.5" fill="#fbbf24" />
          </svg>
        )
      case 'circuit':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <rect x="9" y="9" width="6" height="6" fill="#38bdf8" fillOpacity="0.2" />
            <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
          </svg>
        )
      case 'earth':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#86efac" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8" />
            <path d="M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18" />
          </svg>
        )
      case 'database':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="8" ry="3" />
            <path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
            <path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
          </svg>
        )
      case 'trophy':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V18h4v-3.34" />
            <path d="M6 4h12v6a6 6 0 0 1-12 0V4z" fill="#eab308" fillOpacity="0.15" />
          </svg>
        )
      case 'chart':
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#f472b6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3v18h18" />
            <rect x="7" y="10" width="3" height="8" rx="1" fill="#f472b6" fillOpacity="0.4" />
            <rect x="12" y="6" width="3" height="12" rx="1" fill="#f472b6" fillOpacity="0.6" />
            <circle cx="18" cy="8" r="3" />
            <line x1="20.5" y1="10.5" x2="22.5" y2="12.5" />
          </svg>
        )
      case 'network':
      default:
        return (
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="5" cy="6" r="2" fill="#38bdf8" />
            <circle cx="19" cy="6" r="2" fill="#38bdf8" />
            <circle cx="12" cy="18" r="2" fill="#38bdf8" />
            <circle cx="12" cy="9" r="2" />
            <line x1="6.8" y1="7" x2="10.5" y2="8.5" />
            <line x1="17.2" y1="7" x2="13.5" y2="8.5" />
            <line x1="12" y1="11" x2="12" y2="16" />
            <line x1="6.5" y1="7.5" x2="10.5" y2="16.5" opacity="0.4" />
            <line x1="17.5" y1="7.5" x2="13.5" y2="16.5" opacity="0.4" />
          </svg>
        )
    }
  }

  return (
    <div className="ebook-catalog-section" style={customStyles}>
      <style>{`
        /* Neutralize legacy-global.css (.content * + * { margin-top: 1.5em }) */
        .content .ebook-catalog-section * + *,
        .ebook-catalog-section * + * {
          margin-top: 0;
        }

        .ebook-catalog-section .ebook-view-toggle,
        .ebook-catalog-section .ebook-view-toggle *,
        .ebook-catalog-section .ebook-view-toggle * + *,
        .ebook-catalog-section .ebook-btn-read,
        .ebook-catalog-section .ebook-btn-read *,
        .ebook-catalog-section .ebook-btn-read * + *,
        .ebook-catalog-section .ebook-btn-download,
        .ebook-catalog-section .ebook-btn-download *,
        .ebook-catalog-section .ebook-search-form,
        .ebook-catalog-section .ebook-search-form *,
        .ebook-catalog-section .ebook-search-form * + * {
          margin-top: 0 !important;
          margin-bottom: 0 !important;
        }

        .ebook-btn-read,
        .ebook-catalog-section a.ebook-btn-read,
        .mainContent .ebook-catalog-section a.ebook-btn-read {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 0.45rem !important;
          height: 2.25rem !important;
          line-height: 1 !important;
          white-space: nowrap !important;
          vertical-align: middle !important;
          box-sizing: border-box !important;
        }
        .ebook-btn-read svg,
        .ebook-catalog-section a.ebook-btn-read svg,
        .mainContent .ebook-catalog-section a.ebook-btn-read svg {
          display: inline-block !important;
          flex-shrink: 0 !important;
          vertical-align: middle !important;
          margin: 0 !important;
        }
        .ebook-btn-read span,
        .ebook-catalog-section a.ebook-btn-read span,
        .mainContent .ebook-catalog-section a.ebook-btn-read span {
          display: inline-block !important;
          white-space: nowrap !important;
          line-height: 1 !important;
          vertical-align: middle !important;
          margin: 0 !important;
        }
        .ebook-view-toggle {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          height: 2.85rem !important;
          box-sizing: border-box !important;
        }
        .ebook-view-btn {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 0.45rem !important;
          height: calc(2.85rem - 0.5rem) !important;
          line-height: 1 !important;
          white-space: nowrap !important;
          box-sizing: border-box !important;
          flex-shrink: 0 !important;
        }
        .ebook-view-btn svg {
          display: inline-block !important;
          flex-shrink: 0 !important;
          vertical-align: middle !important;
          margin: 0 !important;
        }
        .ebook-view-btn span {
          display: inline-block !important;
          white-space: nowrap !important;
          line-height: 1 !important;
          vertical-align: middle !important;
          margin: 0 !important;
        }
      `}</style>

      {/* Section Header */}
      {(props.heading || props.subheading) && (
        <div className={`ebook-section-header text-${props.headingAlignment || 'left'}`}>
          {props.heading && <h2 className="ebook-heading">{props.heading}</h2>}
          {props.subheading && <p className="ebook-subheading">{props.subheading}</p>}
        </div>
      )}

      {/* Top Search & View Toggle Bar */}
      {(showSearch || showViewToggle) && (
        <div className="ebook-controls-bar">
          {showSearch && (
            <form className="ebook-search-form" onSubmit={handleSearchSubmit}>
              <div className="ebook-search-wrapper">
                <span className="ebook-search-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
                <input
                  type="text"
                  className="ebook-search-input"
                  placeholder={props.searchPlaceholder || 'Search for e-books...'}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  aria-label="Search e-books"
                />
                {searchInput && (
                  <button
                    type="button"
                    className="ebook-search-clear"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                )}
              </div>
              <button type="submit" className="ebook-search-button">
                {props.searchButtonText || 'Search'}
              </button>
            </form>
          )}

          {showViewToggle && (
            <div className="ebook-view-toggle">
              <button
                type="button"
                className={`ebook-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
                style={{
                  display: 'inline-flex',
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  height: '100%',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  boxSizing: 'border-box',
                }}
              >
                <svg
                  style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', margin: 0 }}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
                <span style={{ display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap', verticalAlign: 'middle', margin: 0 }}>
                  Grid
                </span>
              </button>
              <button
                type="button"
                className={`ebook-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
                style={{
                  display: 'inline-flex',
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  height: '100%',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  boxSizing: 'border-box',
                }}
              >
                <svg
                  style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', margin: 0 }}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
                <span style={{ display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap', verticalAlign: 'middle', margin: 0 }}>
                  List
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Catalog Display */}
      {displayedItems.length > 0 ? (
        <div className={`ebook-catalog-container view-${viewMode} ${columnsClass} ${shadowClass}`}>
          {displayedItems.map((book, idx) => {
            const coverImgUrl =
              book.coverImage && typeof book.coverImage === 'object' && book.coverImage.url
                ? book.coverImage.url
                : undefined

            const themeKey = book.coverTheme && book.coverTheme !== 'auto' ? book.coverTheme : 'navy'
            const defaultTheme = THEME_STYLES[themeKey] || THEME_STYLES.navy
            const coverBg = book.customCoverBg || defaultTheme.bg
            const coverText = book.customCoverText || defaultTheme.text

            return (
              <div key={book.id || idx} className="ebook-card">
                {/* Book Cover (3D Realistic Spine Effect) */}
                <div className="ebook-cover-wrapper">
                  <div className="ebook-book-spine"></div>
                  <div
                    className="ebook-cover-inner"
                    style={{
                      background: coverImgUrl ? '#f8fafc' : coverBg,
                      color: coverText,
                    }}
                  >
                    {coverImgUrl ? (
                      <img src={coverImgUrl} alt={book.title} className="ebook-cover-image" />
                    ) : (
                      <div className="ebook-generated-cover">
                        <div className="ebook-cover-title">{book.title}</div>
                        <div className="ebook-cover-graphic">
                          {renderCoverGraphic(themeKey, book.coverIcon)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Book Metadata & Actions */}
                <div className="ebook-details-wrapper">
                  <div className="ebook-meta-header">
                    <h3 className="ebook-book-title">{book.title}</h3>
                    {book.category && <span className="ebook-category-tag">{book.category}</span>}
                  </div>

                  {book.description && <p className="ebook-book-desc">{book.description}</p>}

                  <div className="ebook-actions-row">
                    <a
                      href={book.readUrl || '#'}
                      className="ebook-btn-read"
                      target={book.readNewTab !== false ? '_blank' : undefined}
                      rel={book.readNewTab !== false ? 'noopener noreferrer' : undefined}
                      style={{
                        display: 'inline-flex',
                        flexDirection: 'row',
                        flexWrap: 'nowrap',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.45rem',
                        height: '2.25rem',
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                        boxSizing: 'border-box',
                      }}
                    >
                      <svg
                        style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', margin: 0 }}
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                      </svg>
                      <span style={{ display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap', verticalAlign: 'middle', margin: 0 }}>
                        {book.readButtonText || 'Read Now'}
                      </span>
                    </a>

                    {book.showDownload !== false && (
                      <a
                        href={book.downloadUrl || '#'}
                        className="ebook-btn-download"
                        download
                        aria-label={`Download ${book.title}`}
                        title="Download"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '2.25rem',
                          height: '2.25rem',
                          boxSizing: 'border-box',
                        }}
                      >
                        <svg
                          style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', margin: 0 }}
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="7 10 12 15 17 10"></polyline>
                          <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="ebook-empty-state">
          <p className="ebook-empty-text">No e-books found matching &quot;{activeQuery}&quot;.</p>
          <button type="button" className="ebook-reset-button" onClick={handleClearSearch}>
            View All E-Books
          </button>
        </div>
      )}

      {/* Bottom Pagination */}
      {showPagination && totalPages > 1 && (
        <nav className="ebook-pagination" aria-label="E-books pagination">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
            const isActive = pg === currentPage
            return (
              <button
                key={pg}
                type="button"
                className={`ebook-page-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setCurrentPage(pg)}
                aria-current={isActive ? 'page' : undefined}
              >
                {pg}
              </button>
            )
          })}
          {currentPage < totalPages && (
            <button
              type="button"
              className="ebook-page-btn ebook-page-next"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          )}
        </nav>
      )}
    </div>
  )
}
export default EbookCatalog
