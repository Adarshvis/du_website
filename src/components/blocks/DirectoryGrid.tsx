'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'

export interface DirectoryItem {
  label: string
  url: string
  isExternal?: boolean
  category?: string
  description?: string
}

export interface DirectoryGroup {
  badge: string
  badgeShape?: 'rounded-square' | 'circle' | 'square'
  customBadgeBg?: string
  customBadgeText?: string
  showViewAll?: boolean
  viewAllText?: string
  viewAllUrl?: string
  viewAllNewTab?: boolean
  customCardBg?: string
  items: DirectoryItem[]
}

export interface DirectoryGridProps {
  heading?: string
  headingAlignment?: 'left' | 'center' | 'right'
  subheading?: string
  enableSearch?: boolean
  searchPlaceholder?: string
  enableFilter?: boolean
  filterAllLabel?: string
  filterCategories?: { label: string; value?: string }[]
  columns?: '2' | '3' | '4'
  cardRadius?: string
  cardShadow?: 'none' | 'subtle' | 'medium'
  groups?: DirectoryGroup[]
  // Color & typography customization
  itemTextColor?: string
  itemHoverColor?: string
  itemFontSize?: 'small' | 'base' | 'large'
  showExternalIcon?: boolean
  iconColor?: string
  defaultBadgeBg?: string
  defaultBadgeText?: string
  defaultBadgeShape?: 'rounded-square' | 'circle' | 'square'
  viewAllColor?: string
  viewAllHoverColor?: string
  cardBgColor?: string
  cardBorderColor?: string
  cardHeaderBg?: string
  searchBarBg?: string
  searchBarBorder?: string
  searchBarTextColor?: string
  filterBtnBg?: string
  filterBtnTextColor?: string
  filterBorderColor?: string
  sectionBgColor?: string
  headingColor?: string
  subheadingColor?: string
}

// Fallback sample data matching the reference screenshot
const DEFAULT_SAMPLE_GROUPS: DirectoryGroup[] = [
  {
    badge: 'A',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Acharya Narendra Dev College', url: 'http://andcollege.du.ac.in', isExternal: true },
      { label: 'Aditi Mahavidyalaya', url: 'http://aditi.du.ac.in', isExternal: true },
      { label: 'Ahilya Bai College of Nursing', url: 'https://abcon.du.ac.in', isExternal: true },
      { label: 'Amar Jyoti Institute of Physiotherapy', url: 'https://ajipt.org', isExternal: true },
      { label: 'Aryabhatta College', url: 'https://aryabhattacollege.ac.in', isExternal: true },
      { label: 'Atma Ram Sanatan Dharma College', url: 'https://arsdcollege.ac.in', isExternal: true },
      { label: 'Ayurvedic & Unani Tibia College', url: 'http://autmc.delhigovt.nic.in', isExternal: true },
    ],
  },
  {
    badge: 'B',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Bhagini Nivedita College', url: 'http://bhagininiveditacollege.in', isExternal: true },
      { label: 'Bharati College', url: 'https://bharaticollege.du.ac.in', isExternal: true },
      { label: 'Bhaskaracharya College of Applied Sciences', url: 'https://bcas.du.ac.in', isExternal: true },
      { label: 'Bhim Rao Ambedkar College', url: 'https://brambedkarcollege.org', isExternal: true },
    ],
  },
  {
    badge: 'C',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'College of Art', url: 'http://colart.delhigovt.nic.in', isExternal: true },
      { label: 'College of Nursing at Army Hospital (R&R)', url: 'https://indianarmy.nic.in', isExternal: true },
      { label: 'College of Vocational Studies', url: 'https://cvs.edu.in', isExternal: true },
    ],
  },
  {
    badge: 'D',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Daulat Ram College', url: 'https://dr.du.ac.in', isExternal: true },
      { label: 'Deen Dayal Upadhyaya College', url: 'https://dducollegedu.ac.in', isExternal: true },
      { label: 'Delhi College of Arts & Commerce', url: 'https://dcac.du.ac.in', isExternal: true },
      { label: 'Delhi Institute of Pharmaceutical Sciences and Research', url: 'https://dipsar.du.ac.in', isExternal: true },
      { label: 'Deshbandhu College (Morning)', url: 'https://deshbandhucollege.ac.in', isExternal: true },
      { label: 'Durga Bai Deshmukh College of Special Edu.(Vi)', url: 'https://dbdcollege.org', isExternal: true },
      { label: 'Dyal Singh College', url: 'https://dsc.du.ac.in', isExternal: true },
      { label: 'Dyal Singh College (Evening)', url: 'https://dsce.du.ac.in', isExternal: true },
    ],
  },
  {
    badge: 'F',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Florence Nightingale College of Nursing', url: 'https://fncon.in', isExternal: true },
    ],
  },
  {
    badge: 'I',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Indraprastha College for Women', url: 'https://ipcollege.ac.in', isExternal: true },
      { label: 'Institute of Home Economics', url: 'https://ihe.du.ac.in', isExternal: true },
    ],
  },
  {
    badge: 'G',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Gargi College', url: 'https://gargicollege.in', isExternal: true },
    ],
  },
  {
    badge: 'H',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Hans Raj College', url: 'https://hansrajcollege.ac.in', isExternal: true },
      { label: 'Hindu College', url: 'https://hinducollege.ac.in', isExternal: true },
      { label: 'Holy Family College of Nursing', url: 'https://holyfamilyhospitaldelhi.org', isExternal: true },
    ],
  },
  {
    badge: 'J',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Janki Devi Memorial College', url: 'https://jdm.du.ac.in', isExternal: true },
      { label: 'Jesus & Mary College', url: 'https://jmc.ac.in', isExternal: true },
    ],
  },
  {
    badge: 'K',
    badgeShape: 'rounded-square',
    showViewAll: true,
    viewAllText: 'View All →',
    viewAllUrl: '#',
    items: [
      { label: 'Kalindi College for Women', url: 'https://kalindi.du.ac.in', isExternal: true },
      { label: 'Kamla Nehru College for Women', url: 'https://knc.edu.in', isExternal: true },
    ],
  },
]

export const DirectoryGrid: React.FC<DirectoryGridProps> = (props) => {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  const filterDropdownRef = useRef<HTMLDivElement>(null)

  const groups = props.groups && props.groups.length > 0 ? props.groups : DEFAULT_SAMPLE_GROUPS
  const showSearch = props.enableSearch !== false
  const showFilter = props.enableFilter !== false
  const showExternalIcon = props.showExternalIcon !== false

  // Close filter menu when clicked outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target as Node)) {
        setFilterMenuOpen(false)
      }
    }
    if (filterMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick)
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [filterMenuOpen])

  // Extract categories for filter dropdown
  const categories = useMemo(() => {
    if (props.filterCategories && props.filterCategories.length > 0) {
      return props.filterCategories.map((c) => ({
        label: c.label,
        value: (c.value || c.label).toLowerCase().trim(),
      }))
    }
    const catSet = new Set<string>()
    for (const group of groups) {
      if (group.items) {
        for (const item of group.items) {
          if (item.category && item.category.trim()) {
            catSet.add(item.category.trim())
          }
        }
      }
    }
    return Array.from(catSet).map((c) => ({ label: c, value: c.toLowerCase() }))
  }, [props.filterCategories, groups])

  // Filter groups and items
  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return groups
      .map((group) => {
        const matchingItems = (group.items || []).filter((item) => {
          const matchesQuery =
            !q ||
            item.label.toLowerCase().includes(q) ||
            (item.category && item.category.toLowerCase().includes(q)) ||
            (item.description && item.description.toLowerCase().includes(q))

          const matchesCategory =
            selectedCategory === 'all' ||
            (item.category && item.category.toLowerCase().trim() === selectedCategory)

          return matchesQuery && matchesCategory
        })

        return {
          ...group,
          items: matchingItems,
        }
      })
      .filter((group) => group.items.length > 0)
  }, [groups, query, selectedCategory])

  const currentCategoryLabel = useMemo(() => {
    if (selectedCategory === 'all') return props.filterAllLabel || 'All Colleges'
    const found = categories.find((c) => c.value === selectedCategory)
    return found ? found.label : selectedCategory
  }, [selectedCategory, categories, props.filterAllLabel])

  // Font size mapping
  const fontSize =
    props.itemFontSize === 'small'
      ? '0.875rem'
      : props.itemFontSize === 'large'
      ? '1.05rem'
      : '0.9375rem'

  const customStyle: React.CSSProperties = {
    ['--dg-item-color' as any]: props.itemTextColor || '#2D3748',
    ['--dg-item-hover' as any]: props.itemHoverColor || '#5B1425',
    ['--dg-item-font-size' as any]: fontSize,
    ['--dg-icon-color' as any]: props.iconColor || props.itemHoverColor || '#8B1E3F',
    ['--dg-badge-bg' as any]: props.defaultBadgeBg || '#5B1425',
    ['--dg-badge-text' as any]: props.defaultBadgeText || '#FFFFFF',
    ['--dg-view-all-color' as any]: props.viewAllColor || '#5B1425',
    ['--dg-view-all-hover' as any]: props.viewAllHoverColor || '#8B1E3F',
    ['--dg-card-bg' as any]: props.cardBgColor || '#FAF3F3',
    ['--dg-card-border' as any]: props.cardBorderColor || '#F0D5D8',
    ['--dg-card-radius' as any]: props.cardRadius || '16px',
    ['--dg-card-header-bg' as any]: props.cardHeaderBg || 'transparent',
    ['--dg-search-bg' as any]: props.searchBarBg || '#FFFFFF',
    ['--dg-search-border' as any]: props.searchBarBorder || '#E2E8F0',
    ['--dg-search-text' as any]: props.searchBarTextColor || '#1E293B',
    ['--dg-filter-bg' as any]: props.filterBtnBg || '#FFFFFF',
    ['--dg-filter-text' as any]: props.filterBtnTextColor || '#5B1425',
    ['--dg-filter-border' as any]: props.filterBorderColor || '#E2E8F0',
    ['--dg-section-bg' as any]: props.sectionBgColor || 'transparent',
    ['--dg-heading-color' as any]: props.headingColor || '#1E293B',
    ['--dg-subheading-color' as any]: props.subheadingColor || '#64748B',
  }

  const columnsClass = `cols-${props.columns || '3'}`
  const shadowClass = `shadow-${props.cardShadow || 'subtle'}`

  return (
    <div className="directory-grid-section" style={customStyle}>
      {/* Section Header */}
      {(props.heading || props.subheading) && (
        <div className={`directory-section-header text-${props.headingAlignment || 'left'}`}>
          {props.heading && <h2 className="directory-heading">{props.heading}</h2>}
          {props.subheading && <p className="directory-subheading">{props.subheading}</p>}
        </div>
      )}

      {/* Top Search & Filter Bar */}
      {(showSearch || showFilter) && (
        <div className="directory-controls-bar">
          {showSearch && (
            <div className="directory-search-wrapper">
              <span className="directory-search-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </span>
              <input
                type="text"
                className="directory-search-input"
                placeholder={props.searchPlaceholder || 'Search for a college...'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search directory"
              />
              {query && (
                <button
                  type="button"
                  className="directory-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
            </div>
          )}

          {showFilter && (
            <div className="directory-filter-wrapper" ref={filterDropdownRef}>
              <button
                type="button"
                className="directory-filter-button"
                onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                aria-expanded={filterMenuOpen}
                aria-haspopup="listbox"
              >
                <span className="directory-filter-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                  </svg>
                </span>
                <span className="directory-filter-label">{currentCategoryLabel}</span>
                <span className={`directory-filter-chevron ${filterMenuOpen ? 'is-open' : ''}`} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>

              {filterMenuOpen && (
                <ul className="directory-filter-menu" role="listbox">
                  <li
                    className={`directory-filter-item ${selectedCategory === 'all' ? 'is-selected' : ''}`}
                    role="option"
                    aria-selected={selectedCategory === 'all'}
                    onClick={() => {
                      setSelectedCategory('all')
                      setFilterMenuOpen(false)
                    }}
                  >
                    {props.filterAllLabel || 'All Colleges'}
                  </li>
                  {categories.map((c) => (
                    <li
                      key={c.value}
                      className={`directory-filter-item ${selectedCategory === c.value ? 'is-selected' : ''}`}
                      role="option"
                      aria-selected={selectedCategory === c.value}
                      onClick={() => {
                        setSelectedCategory(c.value)
                        setFilterMenuOpen(false)
                      }}
                    >
                      {c.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Directory Grid */}
      {filteredGroups.length > 0 ? (
        <div className={`directory-grid ${columnsClass} ${shadowClass}`}>
          {filteredGroups.map((group, groupIdx) => {
            const badgeShape = group.badgeShape || props.defaultBadgeShape || 'rounded-square'
            const badgeStyle: React.CSSProperties = {
              backgroundColor: group.customBadgeBg || undefined,
              color: group.customBadgeText || undefined,
            }
            const cardStyle: React.CSSProperties = {
              backgroundColor: group.customCardBg || undefined,
            }

            return (
              <div key={groupIdx} className="directory-card" style={cardStyle}>
                {/* Card Header with Badge & View All */}
                <div className="directory-card-header">
                  <div className={`directory-badge shape-${badgeShape}`} style={badgeStyle}>
                    {group.badge}
                  </div>
                  {group.showViewAll !== false && (
                    <a
                      href={group.viewAllUrl || '#'}
                      className="directory-view-all"
                      target={group.viewAllNewTab ? '_blank' : undefined}
                      rel={group.viewAllNewTab ? 'noopener noreferrer' : undefined}
                    >
                      {group.viewAllText || 'View All →'}
                    </a>
                  )}
                </div>

                {/* Items List */}
                <ul className="directory-list">
                  {group.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="directory-item">
                      <a
                        href={item.url}
                        className="directory-item-link"
                        target={item.isExternal !== false ? '_blank' : undefined}
                        rel={item.isExternal !== false ? 'noopener noreferrer' : undefined}
                      >
                        <span className="directory-item-label">{item.label}</span>
                        {showExternalIcon && item.isExternal !== false && (
                          <span className="directory-item-icon" aria-hidden="true">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                              <polyline points="15 3 21 3 21 9"></polyline>
                              <line x1="10" y1="14" x2="21" y2="3"></line>
                            </svg>
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="directory-empty-state">
          <p className="directory-empty-text">
            No matching items found{query ? ` for "${query}"` : ''}.
          </p>
          {(query || selectedCategory !== 'all') && (
            <button
              type="button"
              className="directory-reset-button"
              onClick={() => {
                setQuery('')
                setSelectedCategory('all')
              }}
            >
              Reset Search & Filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
export default DirectoryGrid
