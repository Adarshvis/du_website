'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Header as HeaderType } from '@/payload-types'
import { cleanHref, isExternalHref } from '@/lib/url'
import { isLucideIcon } from '@/lib/lucideIcons'
import { LucideIcon } from './LucideIcon'

export type NavSubItem = {
  label: string
  url: string
  newTab?: boolean | null
  id?: string | null
}

export type NavItem = {
  label: string
  url: string
  newTab?: boolean | null
  id?: string | null
  subItems?: NavSubItem[] | null
}

export type HeaderProps = {
  headerData?: HeaderType | Partial<HeaderType> | null
  logo?: { url?: string | null; alt?: string | null } | null
}

type LinkLike = { label?: string | null; url: string; newTab?: boolean | null }

const NavLink: React.FC<{
  link: LinkLike
  className?: string
  onClick?: () => void
  children?: React.ReactNode
}> = ({ link, className, onClick, children }) => {
  const href = cleanHref(link.url) || '#'
  const external = link.newTab || isExternalHref(href)
  const content = children ?? link.label
  return external ? (
    <a href={href} className={className} onClick={onClick} {...(link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>
      {content}
    </Link>
  )
}

export const HeaderNav: React.FC<HeaderProps> = ({ headerData, logo }) => {
  const pathname = usePathname()
  const isHomepage = pathname === '/' || pathname === ''

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<string | null>(null)
  const [navMenuStyles, setNavMenuStyles] = useState<{ [key: string]: React.CSSProperties }>({})
  const [activeMobileMenu, setActiveMobileMenu] = useState<string | null>(null)
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [activeUtilityMenu, setActiveUtilityMenu] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)

  // Close menus on Escape or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDesktopMenu(null)
        setActiveMobileMenu(null)
        setDesktopSearchOpen(false)
        setMobileSearchOpen(false)
        setActiveUtilityMenu(null)
        setMobileDrawerOpen(false)
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDesktopMenu(null)
        setDesktopSearchOpen(false)
        setActiveUtilityMenu(null)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('click', handleClickOutside)
    }
  }, [])

  // Close menus on route change
  useEffect(() => {
    setActiveDesktopMenu(null)
    setActiveMobileMenu(null)
    setDesktopSearchOpen(false)
    setMobileSearchOpen(false)
    setActiveUtilityMenu(null)
    setMobileDrawerOpen(false)
  }, [pathname])

  // Lock mobile body scroll when drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.classList.add('mobile-remove-scroll')
    } else {
      document.body.classList.remove('mobile-remove-scroll')
    }
    return () => {
      document.body.classList.remove('mobile-remove-scroll')
    }
  }, [mobileDrawerOpen])

  // Dropdown toggles with mutual exclusivity (opening one closes all others)
  const toggleDesktopNav = (label: string) => {
    setActiveDesktopMenu((prev) => {
      const next = prev === label ? null : label
      if (next) {
        setActiveUtilityMenu(null)
        setDesktopSearchOpen(false)
      }
      return next
    })
  }

  const toggleUtilityMenu = (key: 'info' | 'quick') => {
    setActiveUtilityMenu((prev) => {
      const next = prev === key ? null : key
      if (next) {
        setActiveDesktopMenu(null)
        setDesktopSearchOpen(false)
      }
      return next
    })
  }

  const toggleDesktopSearch = () => {
    setDesktopSearchOpen((prev) => {
      const next = !prev
      if (next) {
        setActiveDesktopMenu(null)
        setActiveUtilityMenu(null)
      }
      return next
    })
  }

  const closeAllDesktopMenus = () => {
    setActiveDesktopMenu(null)
    setActiveUtilityMenu(null)
    setDesktopSearchOpen(false)
  }

  const toggleMobileNav = (label: string) => {
    setActiveMobileMenu((prev) => {
      const next = prev === label ? null : label
      if (next) {
        setMobileSearchOpen(false)
      }
      return next
    })
  }

  const toggleMobileSearch = () => {
    setMobileSearchOpen((prev) => {
      const next = !prev
      if (next) {
        setActiveMobileMenu(null)
      }
      return next
    })
  }

  const mainNav = (headerData?.mainNavItems || []) as NavItem[]
  const quickLinks = headerData?.quickLinks || []
  const audienceLinks = headerData?.quickAudienceLinks || []
  const ctas = headerData?.ctaButtons || []
  const searchAction = cleanHref(headerData?.searchActionUrl)
  const hasSearch = Boolean(searchAction)
  const searchName = headerData?.searchQueryParam || 'q'
  const searchPlaceholder = headerData?.searchPlaceholder || ''

  // Dynamically position dropdown beneath selected item ensuring it stays within viewport
  useEffect(() => {
    if (!activeDesktopMenu) return

    const updateMenuPosition = () => {
      const activeIdx = mainNav.findIndex((item) => item.label === activeDesktopMenu)
      if (activeIdx === -1) return

      const btn = document.getElementById(`desktop-nav-button-${activeIdx}`)
      if (!btn) return

      const rect = btn.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const menuWidth = 620 // Preferred width of dropdown panel

      // If left-aligned would overflow off the right edge of viewport:
      if (rect.left + menuWidth > viewportWidth - 20) {
        // If right-aligned would also overflow off the left edge of viewport:
        if (rect.right - menuWidth < 20) {
          // Clamp to stay within viewport with 20px padding
          const offsetLeft = -(rect.left - 20)
          setNavMenuStyles((prev) => ({
            ...prev,
            [activeDesktopMenu]: { left: `${offsetLeft}px`, right: 'auto' },
          }))
        } else {
          // Align right edge of menu directly with right edge of button
          setNavMenuStyles((prev) => ({
            ...prev,
            [activeDesktopMenu]: { left: 'auto', right: '0px' },
          }))
        }
      } else {
        // Align left edge of menu directly with left edge of button
        setNavMenuStyles((prev) => ({
          ...prev,
          [activeDesktopMenu]: { left: '0px', right: 'auto' },
        }))
      }
    }

    updateMenuPosition()
    window.addEventListener('resize', updateMenuPosition)
    return () => window.removeEventListener('resize', updateMenuPosition)
  }, [activeDesktopMenu, mainNav])

  
  // Shared Logo Component
  const logoAlt = [headerData?.universityName, headerData?.anniversaryLogoTag].filter(Boolean).join(' - ')
  const logoPos = (headerData as any)?.logoPosition || 'left'
  const logoMaxWidth = (headerData as any)?.logoMaxWidth || 320
  const logoMarginTop = (headerData as any)?.logoMarginTop || 0
  const logoMarginBottom = (headerData as any)?.logoMarginBottom || 0
  const logoMarginLeft = (headerData as any)?.logoMarginLeft || 0
  const logoMarginRight = (headerData as any)?.logoMarginRight !== undefined ? (headerData as any)?.logoMarginRight : 24
  const logoVAlign = (headerData as any)?.logoVerticalAlign || 'middle'

  // Sticky Header Configuration
  const isSticky = Boolean((headerData as any)?.isSticky)
  const stickyBehavior = ((headerData as any)?.stickyBehavior || 'always') as 'always' | 'scroll-up'
  const stickyBlur = (headerData as any)?.stickyBlur !== false
  const stickyBg = (headerData as any)?.stickyBackgroundColor

  const [isScrolled, setIsScrolled] = useState(false)
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up')
  const lastScrollY = useRef(0)

  useEffect(() => {
    if (!isSticky) return

    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY
          setIsScrolled(currentY > 30)

          if (currentY > lastScrollY.current && currentY > 100) {
            setScrollDirection('down')
          } else if (currentY < lastScrollY.current) {
            setScrollDirection('up')
          }
          lastScrollY.current = currentY
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [isSticky])

  const logoLinkStyle: React.CSSProperties = {
    maxWidth: `${logoMaxWidth}px`,
    width: '100%',
    display: 'inline-block',
  }

  const logoWrapperStyle: React.CSSProperties = {
    marginTop: logoMarginTop ? `${logoMarginTop}px` : undefined,
    marginBottom: logoMarginBottom ? `${logoMarginBottom}px` : undefined,
    marginLeft: logoMarginLeft ? `${logoMarginLeft}px` : undefined,
    marginRight: logoMarginRight ? `${logoMarginRight}px` : undefined,
    alignSelf: logoVAlign === 'top' ? 'flex-start' : logoVAlign === 'bottom' ? 'flex-end' : 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: logoPos === 'center' ? 'center' : logoPos === 'right' ? 'flex-end' : 'flex-start',
  }

  const renderLogo = (onClick?: () => void) => (
    <h2 className="header__title" style={{ margin: 0 }}>
      <Link
        href="/"
        className="header__global-logo-link header__global-logo-link--70"
        style={logoLinkStyle}
        aria-label={headerData?.universityName || undefined}
        onClick={onClick}
      >
        <span className="header__global-logo u-icon" style={{ display: 'block', maxWidth: '100%' }}>
          {logo?.url ? (
            <img
              src={logo.url}
              alt={logoAlt}
              style={{ display: 'block', maxWidth: '100%', width: '100%', height: 'auto' }}
            />
          ) : (
            <span className="u-hidden">{logoAlt}</span>
          )}
        </span>
      </Link>
    </h2>
  )

  // Shared Mobile Drawer Component
  const renderMobileDrawer = () => (
    <nav className="mobile-drawer">
      <button
        type="button"
        className="mobile-drawer__open-button"
        onClick={() => setMobileDrawerOpen(true)}
        aria-label="Open main navigation"
      >
        <span className="menu-icon u-icon">
          <svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 11H9V13H3z" />
            <path d="M3 6H10V8H3z" />
            <path d="M3 16H12V18H3z" />
            <path d="m20,10.5c0-2.48-2.02-4.5-4.5-4.5s-4.5,2.02-4.5,4.5,2.02,4.5,4.5,4.5c.88,0,1.69-.26,2.39-.7l2.41,2.41,1.41-1.41-2.41-2.41c.44-.69.7-1.51.7-2.39Zm-7,0c0-1.38,1.12-2.5,2.5-2.5s2.5,1.12,2.5,2.5-1.12,2.5-2.5,2.5-2.5-1.12-2.5-2.5Z" />
          </svg>
        </span>
      </button>

      {/* Mobile Drawer Panel */}
      <div
        className={`mobile-drawer__content ${mobileDrawerOpen ? 'is-open' : ''}`}
        style={{ display: mobileDrawerOpen ? 'block' : 'none' }}
        role="dialog"
        aria-modal="true"
        aria-label="Main Navigation"
      >
        <div role="document">
          <div className="mobile-drawer__header">
            <div className="header__global-name">
              {renderLogo(() => setMobileDrawerOpen(false))}
            </div>

            {/* Search toggle mobile */}
            {hasSearch && (<>
            <button
              type="button"
              id="mobile-search-button"
              className={`collapsible-button search-button ${mobileSearchOpen ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
              onClick={toggleMobileSearch}
              aria-label="Toggle mobile search"
              aria-expanded={mobileSearchOpen}
              aria-controls="mobile-search-content"
            >
              <span className="search-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z" />
                </svg>
              </span>
            </button>

            {mobileSearchOpen && (
              <div id="mobile-search-content" className="collapsible-content js-collapsible-content-expanded">
                <form className="search-form" method="get" action={searchAction} role="search">
                  <input id="mobile-search-input" type="text" name={searchName} placeholder={searchPlaceholder} autoFocus />
                  <button type="submit" aria-label="Submit search">
                    <span className="search-icon u-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                        <path fill="currentColor" d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z" />
                      </svg>
                    </span>
                  </button>
                </form>
              </div>
            )}

            </>)}

            <button
              className="mobile-drawer__close-button"
              type="button"
              aria-label="Close main navigation"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <span className="menu-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z" />
                </svg>
              </span>
            </button>
          </div>

          {/* Mobile Navigation List */}
          <ul className="mobile-drawer__nav" role="list">
            {mainNav.map((item, idx) => {
              const hasSubs = Boolean(item.subItems && item.subItems.length > 0)
              const isExpanded = activeMobileMenu === item.label
              if (!hasSubs) {
                return (
                  <li key={idx} className="mobile-drawer__nav-list-item">
                    <NavLink
                      link={item}
                      className="mobile-drawer__nav-link"
                      onClick={() => setMobileDrawerOpen(false)}
                    >
                      <span className="mobile-drawer__link-text">
                        <span>{item.label}</span>
                      </span>
                    </NavLink>
                  </li>
                )
              }
              return (
                <li key={idx} className="mobile-drawer__nav-list-item">
                  <button
                    type="button"
                    id={`mobile-nav-button-${idx}`}
                    className={`mobile-drawer__nav-link collapsible-button ${isExpanded ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
                    onClick={() => toggleMobileNav(item.label)}
                    aria-expanded={isExpanded}
                    aria-controls={`mobile-nav-menu-${idx}`}
                  >
                    <span className="mobile-drawer__link-text">
                      <span>{item.label}</span>
                      <span className="dropdown-icon u-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                          <path fill="currentColor" d="M297.4 438.6C309.9 451.1 330.2 451.1 342.7 438.6L502.7 278.6C515.2 266.1 515.2 245.8 502.7 233.3C490.2 220.8 469.9 220.8 457.4 233.3L320 370.7L182.6 233.4C170.1 220.9 149.8 220.9 137.3 233.4C124.8 245.9 124.8 266.2 137.3 278.7L297.3 438.7z" />
                        </svg>
                      </span>
                    </span>
                  </button>
                  {isExpanded && item.subItems && (
                    <div id={`mobile-nav-menu-${idx}`} className="mobile-drawer__nav-menu collapsible-content js-collapsible-content-expanded">
                      <div className="container">
                        <h3 className="header__nav-heading"><span>{item.label}</span></h3>
                        <ul role="list">
                          {item.subItems.map((sub, sIdx) => (
                            <li key={sIdx}>
                              <NavLink link={sub} onClick={() => setMobileDrawerOpen(false)} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {/* Mobile Drawer Utilities */}
          <ul className="mobile-drawer__utilities" role="list">
            {headerData?.giveUrl && (
              <li className="mobile-drawer__utilities-list-item">
                <NavLink link={{ url: headerData.giveUrl, label: headerData.giveLabel || '', newTab: true }} className="mobile-drawer__utilities-link" />
              </li>
            )}
            {ctas.map((b, i) => (
              <li key={i} className="mobile-drawer__utilities-list-item">
                <NavLink link={b} className={`mobile-drawer__utilities-link button button--${b.variant || 'primary'}`} onClick={() => setMobileDrawerOpen(false)}>
                  <span className="button__content">
                    <span>{b.label}</span>
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  )

  // Shared Desktop Utilities Component
  const renderUtilities = () => (
    <nav className="header__utilities">
      <ul className="header__utilities-list" role="list">
        {/* Info For Dropdown */}
        {audienceLinks.length > 0 && <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-info-button"
            className={`header__utilities-link collapsible-button ${activeUtilityMenu === 'info' ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              toggleUtilityMenu('info')
            }}
            aria-expanded={activeUtilityMenu === 'info'}
          >
            <span className="header__utilities-link-text">
              <span>{headerData?.infoForLabel}</span>
              <span className="dropdown-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M297.4 438.6C309.9 451.1 330.2 451.1 342.7 438.6L502.7 278.6C515.2 266.1 515.2 245.8 502.7 233.3C490.2 220.8 469.9 220.8 457.4 233.3L320 370.7L182.6 233.4C170.1 220.9 149.8 220.9 137.3 233.4C124.8 245.9 124.8 266.2 137.3 278.7L297.3 438.7z" />
                </svg>
              </span>
            </span>
          </button>
          {activeUtilityMenu === 'info' && (
            <div
              id="header-info-content"
              className="header__utilities-menu collapsible-content js-collapsible-content-expanded"
              style={{ display: 'block' }}
            >
              <ul className="link-list link-list--alt chevrons-list chevrons-list_teal" role="list">
                {audienceLinks.map((link, idx) => (
                  <li key={idx}>
                    <NavLink link={link} onClick={closeAllDesktopMenus} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>}

        {/* Quick Links Dropdown */}
        {quickLinks.length > 0 && <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-quick-links-button"
            className={`header__utilities-link collapsible-button ${activeUtilityMenu === 'quick' ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              toggleUtilityMenu('quick')
            }}
            aria-expanded={activeUtilityMenu === 'quick'}
          >
            <span className="header__utilities-link-text">
              <span>{headerData?.quickLinksLabel}</span>
              <span className="dropdown-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M297.4 438.6C309.9 451.1 330.2 451.1 342.7 438.6L502.7 278.6C515.2 266.1 515.2 245.8 502.7 233.3C490.2 220.8 469.9 220.8 457.4 233.3L320 370.7L182.6 233.4C170.1 220.9 149.8 220.9 137.3 233.4C124.8 245.9 124.8 266.2 137.3 278.7L297.3 438.7z" />
                </svg>
              </span>
            </span>
          </button>
          {activeUtilityMenu === 'quick' && (
            <div
              id="header-quick-links-content"
              className="header__utilities-menu collapsible-content js-collapsible-content-expanded"
              style={{ display: 'block' }}
            >
              <ul className="link-list link-list--alt square-arrow-list square-arrow-list_teal" role="list">
                {quickLinks.map((link, idx) => (
                  <li key={idx}>
                    <NavLink link={link} onClick={closeAllDesktopMenus} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>}

        {/* Give Link */}
        {headerData?.giveUrl && (
          <li className="header__utilities-list-item">
            <NavLink link={{ url: headerData.giveUrl, label: headerData.giveLabel || '', newTab: true }} className="header__utilities-link" />
          </li>
        )}

        {/* Desktop Search Toggle */}
        {hasSearch && <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-search-button"
            className={`header__utilities-link search-button collapsible-button ${desktopSearchOpen ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              toggleDesktopSearch()
            }}
            aria-label="Toggle search"
          >
            <span className="search-icon u-icon">
              <span className="u-hidden">Search</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                <path fill="currentColor" d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z" />
              </svg>
            </span>
          </button>
          {desktopSearchOpen && (
            <div
              id="header-search-content"
              className="header__search collapsible-content js-collapsible-content-expanded"
              style={{ display: 'block' }}
            >
              <form className="search-form" method="get" action={searchAction} role="search">
                <label className="u-hidden" htmlFor="desktop-search-input">{searchPlaceholder}</label>
                <input id="desktop-search-input" type="text" name={searchName} placeholder={searchPlaceholder} autoFocus />
                <button id="search-submit" type="submit" aria-label="Search">
                  <span className="search-icon u-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                      <path fill="currentColor" d="M480 272C480 317.9 465.1 360.3 440 394.7L566.6 521.4C579.1 533.9 579.1 554.2 566.6 566.7C554.1 579.2 533.8 579.2 521.3 566.7L394.7 440C360.3 465.1 317.9 480 272 480C157.1 480 64 386.9 64 272C64 157.1 157.1 64 272 64C386.9 64 480 157.1 480 272zM272 416C351.5 416 416 351.5 416 272C416 192.5 351.5 128 272 128C192.5 128 128 192.5 128 272C128 351.5 192.5 416 272 416z" />
                    </svg>
                  </span>
                </button>
              </form>
            </div>
          )}
        </li>}

        {/* Action Buttons */}
        {ctas.map((b, i) => (
          <li key={i} className="header__utilities-list-item">
            <NavLink link={b} className={`header__utilities-link button button--${b.variant || 'primary'}`}>
              <span className="button__content">
                {b.icon === 'lock' && (
                  <span className="lock-icon u-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                      <path fill="currentColor" d="M256 160L256 224L384 224L384 160C384 124.7 355.3 96 320 96C284.7 96 256 124.7 256 160zM192 224L192 160C192 89.3 249.3 32 320 32C390.7 32 448 89.3 448 160L448 224C483.3 224 512 252.7 512 288L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 288C128 252.7 156.7 224 192 224z" />
                    </svg>
                  </span>
                )}
                {isLucideIcon(b.icon) && (
                  <span className="u-icon">
                    <LucideIcon name={b.icon} size={16} strokeWidth={2} />
                  </span>
                )}
                <span>{b.label}</span>
                {b.icon === 'chevron' && (
                  <span className="chevron-right u-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                      <path fill="currentColor" d="M471.1 297.4C483.6 309.9 483.6 330.2 471.1 342.7L279.1 534.7C266.6 547.2 246.3 547.2 233.8 534.7C221.3 522.2 221.3 501.9 233.8 489.4L403.2 320L233.9 150.6C221.4 138.1 221.4 117.8 233.9 105.3C246.4 92.8 266.7 92.8 279.2 105.3L471.2 297.3z" />
                    </svg>
                  </span>
                )}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )

  // Shared Desktop Main Navigation Component
  const renderDesktopNav = () => (
    <nav className="header__nav">
      <ul className={`header__nav-list header__nav-list--${mainNav.length || 6} container`} role="list">
        {mainNav.map((item, idx) => {
          const hasSubs = Boolean(item.subItems && item.subItems.length > 0)
          const isExpanded = activeDesktopMenu === item.label
          const isRightHalf = idx >= Math.ceil(mainNav.length / 2)
          const dynamicStyle = navMenuStyles[item.label]
          const isAlignRight = dynamicStyle?.right === '0px' || (!dynamicStyle && isRightHalf)

          if (!hasSubs) {
            return (
              <li key={idx} className="header__nav-list-item">
                <NavLink link={item} className="header__nav-link" onClick={closeAllDesktopMenus}>
                  <span className="header__nav-link-text">
                    <span>{item.label}</span>
                  </span>
                </NavLink>
              </li>
            )
          }

          return (
            <li key={idx} className="header__nav-list-item">
              <button
                type="button"
                id={`desktop-nav-button-${idx}`}
                className={`header__nav-link collapsible-button ${isExpanded ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleDesktopNav(item.label)
                }}
                aria-expanded={isExpanded}
                aria-controls={`desktop-nav-menu-${idx}`}
              >
                <span className="header__nav-link-text">
                  <span>{item.label}</span>
                  <span className="dropdown-icon u-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                      <path fill="currentColor" d="M297.4 438.6C309.9 451.1 330.2 451.1 342.7 438.6L502.7 278.6C515.2 266.1 515.2 245.8 502.7 233.3C490.2 220.8 469.9 220.8 457.4 233.3L320 370.7L182.6 233.4C170.1 220.9 149.8 220.9 137.3 233.4C124.8 245.9 124.8 266.2 137.3 278.7L297.3 438.7z" />
                    </svg>
                  </span>
                </span>
              </button>
              {isExpanded && item.subItems && (
                <div
                  id={`desktop-nav-menu-${idx}`}
                  className={`header__nav-menu collapsible-content js-collapsible-content-expanded ${isAlignRight ? 'header__nav-menu--align-right' : 'header__nav-menu--align-left'}`}
                  aria-hidden="false"
                  style={{
                    display: 'block',
                    ...(dynamicStyle || {}),
                  }}
                >
                  <div className="container">
                    <h3 className="header__nav-heading"><span>{item.label}</span></h3>
                    <ul role="list">
                      {item.subItems.map((sub, sIdx) => (
                        <li key={sIdx}>
                          <NavLink link={sub} onClick={closeAllDesktopMenus} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )

  const posClass = `header-logo-pos-${logoPos}`
  const isMenuOpen = Boolean(activeDesktopMenu || activeUtilityMenu || desktopSearchOpen || mobileDrawerOpen)
  const isHidden = isSticky && stickyBehavior === 'scroll-up' && scrollDirection === 'down' && isScrolled && !isMenuOpen
  const stickyClass = isSticky ? 'header--sticky' : ''
  const scrolledClass = isSticky && isScrolled ? 'header--scrolled' : ''
  const blurClass = isSticky && stickyBlur ? 'header--sticky-blur' : ''
  const slideClass = isSticky && stickyBehavior === 'scroll-up'
    ? (isHidden ? 'header--slide-up' : 'header--slide-down')
    : ''

  const stickyHeaderClasses = [posClass, stickyClass, scrolledClass, blurClass, slideClass].filter(Boolean).join(' ')
  const stickyStyle: React.CSSProperties = stickyBg && isScrolled
    ? ({ '--header-sticky-bg': stickyBg } as React.CSSProperties)
    : {}

  // 1. Homepage Header (Transparent hero video overlay)
  if (isHomepage) {
    return (
      <header className={`header--overlay ${stickyHeaderClasses}`} ref={headerRef} style={stickyStyle}>
        <div className="header--overlay-inner">
          <div className="header__skip container">
            <a href="#content" className="skip-link button button--primary">
              {headerData?.skipLinkText}
            </a>
          </div>

          <div className="header__inner container">
            <div className="header__name grid-row-start-2-lg" style={logoWrapperStyle}>
              {renderLogo()}
            </div>
            {renderMobileDrawer()}
            {renderUtilities()}
            {renderDesktopNav()}
          </div>
        </div>
      </header>
    )
  }

  // 2. Secondary Pages Header (Solid evergreen bar with white dropdowns, in document flow)
  return (
    <header className={`header--dropdown-white ${stickyHeaderClasses}`} ref={headerRef} style={stickyStyle}>
      <div className="header__skip container">
        <a href="#content" className="skip-link button button--primary">
          {headerData?.skipLinkText}
        </a>
      </div>

      <div className="header__global">
        <div className="header__global-inner container">
          <div className="header__global-name" style={logoWrapperStyle}>
            {renderLogo()}
          </div>
          {renderMobileDrawer()}
          {renderUtilities()}
        </div>
      </div>

      {renderDesktopNav()}
    </header>
  )
}
