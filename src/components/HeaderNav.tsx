'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Header as HeaderType } from '@/payload-types'

export type NavSubItem = {
  label: string
  url: string
  id?: string | null
}

export type NavItem = {
  label: string
  url: string
  id?: string | null
  subItems?: NavSubItem[] | null
}

export type HeaderProps = {
  headerData?: HeaderType | Partial<HeaderType> | null
}

export const HeaderNav: React.FC<HeaderProps> = ({ headerData }) => {
  const pathname = usePathname()
  const isHomepage = pathname === '/' || pathname === ''

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<string | null>(null)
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

  const mainNav: NavItem[] = (headerData?.mainNavItems as NavItem[]) || [
    {
      label: 'About USF',
      url: '/about-usf',
      subItems: [
        { label: 'Overview', url: '/about-usf' },
        { label: 'Mission', url: '/about-usf/mission-vision' },
        { label: 'History and Traditions', url: '/about-usf/history-traditions' },
        { label: 'Facts and Statistics', url: '/about-usf/facts-statistics' },
        { label: 'Locations', url: '/locations' },
        { label: 'Student Consumer Information', url: '/about-usf/student-consumer-information' },
        { label: 'Leadership', url: '/about-usf/leadership' },
        { label: 'Accreditation', url: '/about-usf/accreditation' },
        { label: 'Work at USF', url: 'https://jobs.usf.edu/' },
        { label: 'Visit USF', url: '/about-usf/visit-usf' },
      ],
    },
    {
      label: 'Academics',
      url: '/academics',
      subItems: [
        { label: 'Overview', url: '/academics' },
        { label: 'Colleges', url: '/academics/colleges' },
        { label: 'Undergraduate Majors', url: 'https://www.usf.edu/majors' },
        { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms' },
        { label: 'Courses and Calendars', url: '/academics/courses-calendar' },
        { label: 'Undergraduate and Graduate Studies', url: '/academics/undergraduate-graduate-studies' },
        { label: 'Continuing Education', url: '/continuing-education/lifelong-learning' },
        { label: 'Academic Resources', url: '/academics/academic-resources' },
        { label: 'Libraries', url: '/academics/libraries' },
      ],
    },
    {
      label: 'Admissions & Aid',
      url: '/admissions',
      subItems: [
        { label: 'Overview', url: '/admissions' },
        { label: 'Freshmen', url: '/admissions/freshmen' },
        { label: 'Transfer', url: '/admissions/transfer' },
        { label: 'Graduate', url: '/admissions/graduate' },
        { label: 'International', url: '/admissions/international' },
        { label: 'USF Health', url: 'https://health.usf.edu/education' },
        { label: 'Financial Aid', url: '/financial-aid' },
      ],
    },
    {
      label: 'Campus Life',
      url: '/campus-life',
      subItems: [
        { label: 'Overview', url: '/campus-life' },
        { label: 'Campus Resources and USF Bookstore', url: '/campus-life/campus-resources' },
        { label: 'Housing and Dining', url: '/campus-life/housing-dining' },
        { label: 'Technology Resources', url: '/campus-life/technology-resources' },
        { label: 'Financial Resources', url: '/campus-life/financial-resources' },
        { label: 'Health and Safety', url: '/campus-life/health-safety' },
        { label: 'Internships and Student Employment', url: '/campus-life/internships-student-employment' },
        { label: 'Activities and Programs', url: '/campus-life/activities-programs' },
        { label: 'Arts and Culture', url: '/campus-life/arts-culture' },
        { label: 'Intramurals and Fitness', url: '/campus-life/athletics-fitness' },
      ],
    },
    {
      label: 'Athletics',
      url: 'https://gousfbulls.com/',
      subItems: [
        { label: 'On-campus Stadium', url: 'https://usfbullsstadium.com/' },
        { label: 'GoUSFBulls.com', url: 'https://gousfbulls.com/' },
        { label: 'Student Tickets', url: 'https://am.ticketmaster.com/univsouthflorida/Student-Tickets' },
        { label: 'Buy Tickets', url: 'https://am.ticketmaster.com/univsouthflorida/buy' },
        { label: 'Iron Bulls', url: 'https://gousfbulls.com/sports/2021/6/2/bulls-club-iron-bulls.aspx' },
        { label: 'Staff Directory', url: 'https://gousfbulls.com/staff-directory' },
      ],
    },
    {
      label: 'Research',
      url: '/research',
      subItems: [
        { label: 'Overview', url: '/research' },
        { label: 'About Research & Innovation', url: '/research-innovation' },
        { label: 'Research Impact', url: '/research/impact' },
        { label: 'Student Research', url: '/research-innovation/undergraduate-research' },
        { label: 'Research & Innovation News', url: '/news' },
      ],
    },
  ]

  const quickLinks = [
    { label: 'Visit USF', url: '/about-usf/visit-usf' },
    { label: 'Parking Permits', url: '/parking/permits/permit-types' },
    { label: 'Activate USF NetID', url: 'https://profile.usf.edu/' },
    { label: 'Fall Academic Calendar', url: '/registrar/calendars' },
    { label: 'BullTracker®', url: 'https://www.usfbullrunner.com/' },
    { label: 'USF Athletics Student Tickets', url: 'https://am.ticketmaster.com/univsouthflorida/Student-Tickets' },
    { label: 'St. Petersburg Campus', url: 'https://www.stpetersburg.usf.edu/' },
    { label: 'USF Health', url: 'https://health.usf.edu/' },
  ]

  const audienceLinks = headerData?.quickAudienceLinks || [
    { label: 'Students', url: '/about-usf/students' },
    { label: 'Faculty & Staff', url: '/about-usf/faculty-staff' },
    { label: 'Alumni', url: '/about-usf/alumni' },
    { label: 'Parents & Family', url: '/about-usf/parents-family' },
    { label: 'Community', url: '/about-usf/community' },
  ]

  // Shared Logo Component
  const renderLogo = () => (
    <h2 className="header__title">
      <Link href="/" className="header__global-logo-link header__global-logo-link--70" aria-label="USF Home">
        <span className="header__global-logo u-icon">
          <span className="u-hidden">{headerData?.universityName || 'University of South Florida'}</span>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1827.49 313.71" aria-hidden="true">
            <line fill="none" style={{ stroke: '#fff', strokeMiterlimit: 10, strokeWidth: '2px' }} x1="1351.89" y1="276.83" x2="1351.53" y2="0" />
            <path fill="#fff" d="m1612.01,49.18h-136.45v-19.79h168.64v4.73l-124.92,255.89h-25.28l118.01-240.83Zm-56.41,33.38h-80.04v-19.79h114.01l-124,250.94h-22.12l112.16-231.15h-.01Zm73.81,37.02c0-55.28,43.63-98.9,99.18-98.9s98.9,43.63,98.9,98.9-43.63,98.9-98.9,98.9-99.18-43.62-99.18-98.9Zm181.28,0c0-46.06-36.04-82.1-82.1-82.1s-82.37,36.04-82.37,82.1,36.31,82.1,82.37,82.1,82.1-36.04,82.1-82.1Zm-153.1,0c0-39.56,31.16-70.72,70.99-70.72s70.72,31.16,70.72,70.72-31.16,70.72-70.72,70.72-70.99-31.16-70.99-70.72Zm124.92,0c0-30.08-23.84-53.92-53.92-53.92s-54.19,23.84-54.19,53.92,23.84,53.92,54.19,53.92,53.92-23.84,53.92-53.92Z" />
            <g>
              <path fill="#fff" d="m1585.43,285.04v-39.25h22.03v7.93h-12.9v7.33h9.68v7.71h-9.68v8.36h13.39v7.93h-22.53.01Z" />
              <path fill="#fff" d="m1631.51,256.88c-.66-2.41-1.86-4.32-4.21-4.32-1.8,0-2.95,1.04-2.95,2.68,0,6.94,15.64,6.01,15.64,19.13,0,7.11-4.98,11.15-12.68,11.15s-11.21-3.33-12.46-10.66l8.42-1.59c.38,3.06,1.64,4.92,4.43,4.92,2.02,0,3.55-1.04,3.55-3.17,0-7.27-15.69-6.29-15.69-19.46,0-6.12,4.43-10.28,11.59-10.28s10.72,3.77,12.19,9.95l-7.82,1.64h-.01Z" />
              <path fill="#fff" d="m1653.32,285.04v-31.33h-7.38v-7.93h23.89v7.93h-7.38v31.33h-9.13Z" />
              <path fill="#fff" d="m1674.37,285.04v-9.08h8.75v9.08h-8.75Z" />
              <path fill="#fff" d="m1709.47,285.04v-7.05h5.19v-24.17l-6.23.98v-6.12l8.64-2.9h6.29v32.2h5.3v7.05h-19.19Z" />
              <path fill="#fff" d="m1753.53,267.98c-2.24,2.41-4.81,3.01-6.89,3.01-5.85,0-9.24-4.1-9.24-12.19,0-8.53,4.81-13.5,12.25-13.5,8.91,0,12.79,7.05,12.79,18.15,0,14.16-4.7,22.09-13.89,22.09-4.87,0-8.26-1.75-10.44-6.94l5.52-3.72c1.48,2.3,2.84,3.55,4.92,3.55,2.79,0,4.76-2.35,5.08-10.44h-.11,0Zm-3.88-15.7c-2.35,0-3.55,2.3-3.55,6.18,0,3.66,1.26,5.36,3.61,5.36,1.48,0,2.9-1.09,3.88-2.73-.05-6.29-1.26-8.8-3.94-8.8h0Z" />
              <path fill="#fff" d="m1781.24,285.53c-5.63,0-9.9-1.7-11.97-9.4l7.54-2.24c.93,3.72,2.19,4.65,4.15,4.65,3.06,0,4.05-3.17,4.05-7.05,0-4.59-1.31-6.23-3.88-6.23-1.69,0-2.73,1.04-3.33,2.46l-7.05-.88,1.31-21.05h19.74v7.44h-13.5l-.49,7.27h.11c1.7-1.37,3.55-2.08,5.91-2.08,6.51,0,10.11,4.65,10.11,12.96,0,8.97-4.65,14.16-12.68,14.16h-.02Z" />
              <path fill="#fff" d="m1820.22,255.95c-1.42-2.3-2.84-3.55-4.87-3.55-2.84,0-4.81,2.35-5.14,10.44h.11c2.24-2.41,4.87-3.01,6.89-3.01,5.85,0,9.24,4.1,9.24,12.19,0,8.53-4.76,13.5-12.25,13.5-8.91,0-12.79-7.05-12.79-18.15,0-14.16,4.7-22.09,13.89-22.09,4.87,0,8.25,1.75,10.44,6.94l-5.52,3.72h0Zm-6.01,22.59c2.41,0,3.55-2.3,3.55-6.18,0-3.66-1.26-5.36-3.55-5.36-1.48,0-2.95,1.09-3.88,2.73.05,6.23,1.26,8.8,3.88,8.8h0Z" />
            </g>
            <g>
              <path fill="#fff" d="m337.44,56.36v30.69c0,4.19,1.82,6.38,5.89,6.38s5.95-2.19,5.95-6.38v-30.69h8.39v30.75c0,9.66-5.71,13.73-14.34,13.73s-14.28-4.07-14.28-13.73v-30.75h8.39,0Z" />
              <path fill="#fff" d="m375.29,100.23v-43.87h9.18l11.67,26.01h.12v-26.01h7.66v43.87h-8.02l-12.82-28.32h-.12v28.32h-7.67Z" />
              <path fill="#fff" d="m421.53,100.23v-43.87h8.39v43.87h-8.39Z" />
              <path fill="#fff" d="m444.2,56.36h8.26l7.72,31.36h.12l7.66-31.36h8.2l-11.18,43.87h-9.54l-11.24-43.87Z" />
              <path fill="#fff" d="m489.95,100.23v-43.87h22.97v7.41h-14.58v10.09h11.12v7.41h-11.12v11.55h15.19v7.41h-23.58,0Z" />
              <path fill="#fff" d="m549.14,100.23l-7.29-17.87h-4.01v17.87h-8.39v-43.87h12.15c10.09,0,14.89,4.86,14.89,13.13,0,5.47-1.94,9.42-6.62,11.18l8.26,19.57h-8.99Zm-11.3-24.8h4.31c3.71,0,5.96-1.82,5.96-6.08s-2.25-6.08-5.96-6.08h-4.31v12.15h0Z" />
              <path fill="#fff" d="m590.88,68.57c-1.4-4.13-3.22-5.89-6.14-5.89s-4.62,1.82-4.62,4.8c0,6.62,18.72,7.11,18.72,20.84,0,7.53-5.17,12.52-13.98,12.52-6.81,0-12.09-3.71-14.34-12.33l8.26-1.76c.97,5.29,4.01,7.17,6.5,7.17,2.92,0,5.17-1.95,5.17-5.23,0-8.27-18.72-8.39-18.72-20.66,0-7.53,4.5-12.27,13.19-12.27,7.47,0,12.03,4.44,13.49,10.63l-7.54,2.19h.01Z" />
              <path fill="#fff" d="m615.74,100.23v-43.87h8.39v43.87h-8.39Z" />
              <path fill="#fff" d="m666.66,56.36v7.41h-9.78v36.46h-8.39v-36.46h-9.78v-7.41h27.95Z" />
              <path fill="#fff" d="m694,74.04l7.11-17.68h8.93l-11.97,26.13v17.74h-8.39v-17.74l-11.97-26.13h8.93l7.35,17.68h.01Z" />
              <path fill="#fff" d="m740.72,100.82c-8.38,0-12.57-7.08-12.57-15.94s4.19-15.94,12.57-15.94,12.58,7.08,12.58,15.94-4.19,15.94-12.58,15.94Zm0-28.22c-5.08,0-8.32,4.37-8.32,12.28s3.25,12.28,8.32,12.28,8.32-4.37,8.32-12.28-3.25-12.28-8.32-12.28Z" />
              <path fill="#fff" d="m766.69,100.23v-27.04h-5.2v-3.66h5.2v-3.48c0-7.26,2.48-9.03,7.5-9.03,1.24,0,2.54.18,3.78.29v3.78c-1-.12-2.13-.41-3.07-.41-2.89,0-3.96.94-3.96,4.37v4.49h6.67v3.66h-6.67v27.04h-4.25Z" />
            </g>
            <g>
              <path fill="#fff" d="m367.77,157.07c-3.32-9.82-7.65-14.01-14.59-14.01s-10.98,4.33-10.98,11.41c0,15.74,44.49,16.9,44.49,49.54,0,17.91-12.28,29.75-33.22,29.75-16.18,0-28.74-8.81-34.09-29.32l19.64-4.19c2.31,12.57,9.53,17.04,15.45,17.04,6.93,0,12.28-4.62,12.28-12.42,0-19.64-44.49-19.93-44.49-49.11,0-17.91,10.69-29.18,31.34-29.18,17.77,0,28.6,10.54,32.06,25.28l-17.91,5.2h.02Z" />
              <path fill="#fff" d="m400.85,161.55c0-25.71,13.58-34.95,32.93-34.95s32.93,9.24,32.93,34.95v37.26c0,25.71-13.58,34.95-32.93,34.95s-32.93-9.25-32.93-34.95v-37.26Zm19.93,39.86c0,11.56,5.06,14.73,13,14.73s13-3.18,13-14.73v-42.46c0-11.56-5.06-14.73-13-14.73s-13,3.18-13,14.73v42.46Z" />
              <path fill="#fff" d="m502.53,128.04v72.94c0,9.97,4.33,15.17,14.01,15.17s14.16-5.2,14.16-15.17v-72.94h19.93v73.08c0,22.97-13.58,32.64-34.09,32.64s-33.94-9.68-33.94-32.64v-73.08h19.93Z" />
              <path fill="#fff" d="m631.52,128.04v17.62h-23.25v86.66h-19.93v-86.66h-23.25v-17.62h66.44-.01Z" />
              <path fill="#fff" d="m645.97,232.32v-104.28h19.93v41.6h28.16v-41.6h19.93v104.28h-19.93v-45.06h-28.16v45.06h-19.93Z" />
              <path fill="#fff" d="m766,232.32v-104.28h52v17.62h-32.06v23.98h25.13v17.62h-25.13v45.06h-19.94Z" />
              <path fill="#fff" d="m831.58,232.32v-104.28h19.93v86.66h32.06v17.62h-52,.01Z" />
              <path fill="#fff" d="m895.42,161.55c0-25.71,13.58-34.95,32.93-34.95s32.93,9.24,32.93,34.95v37.26c0,25.71-13.58,34.95-32.93,34.95s-32.93-9.25-32.93-34.95v-37.26Zm19.93,39.86c0,11.56,5.06,14.73,13,14.73s13-3.18,13-14.73v-42.46c0-11.56-5.06-14.73-13-14.73s-13,3.18-13,14.73v42.46Z" />
              <path fill="#fff" d="m1025.7,232.32l-17.33-42.46h-9.53v42.46h-19.93v-104.28h28.89c23.98,0,35.39,11.56,35.39,31.2,0,13-4.62,22.39-15.74,26.58l19.64,46.51h-21.39Zm-26.86-58.94h10.25c8.81,0,14.15-4.33,14.15-14.44s-5.34-14.44-14.15-14.44h-10.25v28.89h0Z" />
              <path fill="#fff" d="m1061.82,232.32v-104.28h19.93v104.28h-19.93Z" />
              <path fill="#fff" d="m1102.26,128.04h27.73c22.82,0,35.53,9.82,36.4,36.11v32.06c-.87,26.29-13.58,36.11-36.4,36.11h-27.73v-104.28Zm19.93,86.66h6.93c10.98,0,17.33-5.2,17.33-20.8v-27.44c0-14.73-4.91-20.8-17.33-20.8h-6.93v69.04Z" />
              <path fill="#fff" d="m1176.94,232.32l25.85-104.28h25.56l25.13,104.28h-19.07l-5.06-21.95h-27.59l-5.63,21.95h-19.21.02Zm28.45-39.57h19.79l-9.68-42.18h-.29l-9.82,42.18Z" />
            </g>
            <g>
              <path fill="#fff" d="m182.81,144.96l-14.07,22.9c-3.85,6.27-15.71,11.15-15.71,11.15l-15.41,26.93.5,6.95c.21,3.76-23.87,16.57-31.21,20.82H38.45c-2.5-4.26-14.21-20.98-12.04-25.19.85-1.63,4.22-4,7.75-6.8l16.68-26.79c-3.51-7.14-5.93-11.44-4.36-13.79l12.2-18.21c-13.73,0-48.45-3.31-48.45-23.55,0-37.41,52.88-35.61,61.41-64.3,0,0,3.11,4.73,3.11,9.94,0,19.16-26.48,27.97-26.48,35.79,0,10.92,36.79,13.31,64.62,13.31l-35.49,53.22,3.92,8.3-19.2,31.21h37.68l14.97-28.17,11.6-7.45,33.35-55.44c45.3,0,64.65-7.37,64.65-15.49,0-5.41-7.67-11.02-7.67-22.35s13.39-21.05,13.39-21.05c-6.82,25.66,25.29,25.65,25.29,46.16,0,28.87-38.63,41.91-72.58,41.91" />
              <path fill="#fff" d="m230.1,56.9s-13.39,9.82-13.39,21.05,7.67,16.94,7.67,22.35c0,8.12-19.35,15.49-64.65,15.49l-33.35,55.44-11.6,7.45-14.97,28.17h-37.68l19.2-31.21-3.92-8.3,35.49-53.22c-27.83,0-64.62-2.39-64.62-13.31,0-7.83,26.48-16.63,26.48-35.79,0-5.21-3.11-9.94-3.11-9.94-8.53,28.69-61.41,26.89-61.41,64.3,0,20.25,34.72,23.55,48.45,23.55l-12.2,18.21c-1.58,2.35.85,6.65,4.36,13.79l-16.68,26.79c-3.53,2.81-6.89,5.17-7.74,6.8-2.17,4.21,9.54,20.93,12.04,25.19h68.46c7.34-4.24,31.42-17.06,31.21-20.82l-.5-6.95,15.41-26.93s11.86-4.88,15.71-11.15l14.07-22.9c33.95,0,72.58-13.04,72.58-41.91,0-20.5-32.11-20.5-25.29-46.16" />
            </g>
          </svg>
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
              <h2 className="header__title">
                <Link href="/" className="header__global-logo-link header__global-logo-link--70" onClick={() => setMobileDrawerOpen(false)}>
                  <span className="header__global-logo u-icon">
                    <span className="u-hidden">USF</span>
                  </span>
                </Link>
              </h2>
            </div>

            {/* Search toggle mobile */}
            <button
              type="button"
              id="mobile-search-button"
              className={`collapsible-button search-button ${mobileSearchOpen ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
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
                <form className="search-form" method="get" action="/search" role="search">
                  <input id="mobile-search-input" type="text" name="q" placeholder="Search USF..." autoFocus />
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
              const isExpanded = activeMobileMenu === item.label
              return (
                <li key={idx} className="mobile-drawer__nav-list-item">
                  <button
                    type="button"
                    id={`mobile-nav-button-${idx}`}
                    className={`mobile-drawer__nav-link collapsible-button ${isExpanded ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
                    onClick={() => setActiveMobileMenu(isExpanded ? null : item.label)}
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
                              <Link href={sub.url || '#'} onClick={() => setMobileDrawerOpen(false)}>
                                {sub.label}
                              </Link>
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
            <li className="mobile-drawer__utilities-list-item">
              <a className="mobile-drawer__utilities-link button button--secondary" href="https://my.usf.edu/">
                <span className="button__content">
                  <span>MyUSF</span>
                </span>
              </a>
            </li>
            <li className="mobile-drawer__utilities-list-item">
              <Link className="mobile-drawer__utilities-link button button--primary" href="/admissions" onClick={() => setMobileDrawerOpen(false)}>
                <span className="button__content">
                  <span>Apply</span>
                </span>
              </Link>
            </li>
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
        <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-info-button"
            className={`header__utilities-link collapsible-button ${activeUtilityMenu === 'info' ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              setActiveUtilityMenu(activeUtilityMenu === 'info' ? null : 'info')
            }}
            aria-expanded={activeUtilityMenu === 'info'}
          >
            <span className="header__utilities-link-text">
              <span>Info For</span>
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
                    <Link href={link.url} onClick={() => setActiveUtilityMenu(null)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>

        {/* Quick Links Dropdown */}
        <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-quick-links-button"
            className={`header__utilities-link collapsible-button ${activeUtilityMenu === 'quick' ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              setActiveUtilityMenu(activeUtilityMenu === 'quick' ? null : 'quick')
            }}
            aria-expanded={activeUtilityMenu === 'quick'}
          >
            <span className="header__utilities-link-text">
              <span>Quick Links</span>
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
                    <Link href={link.url} onClick={() => setActiveUtilityMenu(null)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>

        {/* Give Link */}
        <li className="header__utilities-list-item">
          <a href="https://giving.usf.edu/" className="header__utilities-link" target="_blank" rel="noopener noreferrer">Give</a>
        </li>

        {/* Desktop Search Toggle */}
        <li className="header__utilities-list-item">
          <button
            type="button"
            id="header-search-button"
            className={`header__utilities-link search-button collapsible-button ${desktopSearchOpen ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
            onClick={(e) => {
              e.stopPropagation()
              setDesktopSearchOpen(!desktopSearchOpen)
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
              <form className="search-form" method="get" action="/search" role="search">
                <label className="u-hidden" htmlFor="desktop-search-input">Search USF:</label>
                <input id="desktop-search-input" type="text" name="q" placeholder="Search USF..." autoFocus />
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
        </li>

        {/* Action Buttons */}
        <li className="header__utilities-list-item">
          <a className="header__utilities-link button button--secondary" href="https://my.usf.edu/">
            <span className="button__content">
              <span className="lock-icon u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M256 160L256 224L384 224L384 160C384 124.7 355.3 96 320 96C284.7 96 256 124.7 256 160zM192 224L192 160C192 89.3 249.3 32 320 32C390.7 32 448 89.3 448 160L448 224C483.3 224 512 252.7 512 288L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 288C128 252.7 156.7 224 192 224z" />
                </svg>
              </span>
              <span>MyUSF</span>
            </span>
          </a>
        </li>
        <li className="header__utilities-list-item">
          <Link className="header__utilities-link button button--primary" href="/admissions">
            <span className="button__content">
              <span>Apply</span>
              <span className="chevron-right u-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                  <path fill="currentColor" d="M471.1 297.4C483.6 309.9 483.6 330.2 471.1 342.7L279.1 534.7C266.6 547.2 246.3 547.2 233.8 534.7C221.3 522.2 221.3 501.9 233.8 489.4L403.2 320L233.9 150.6C221.4 138.1 221.4 117.8 233.9 105.3C246.4 92.8 266.7 92.8 279.2 105.3L471.2 297.3z" />
                </svg>
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </nav>
  )

  // Shared Desktop Main Navigation Component
  const renderDesktopNav = () => (
    <nav className="header__nav">
      <ul className="header__nav-list header__nav-list--6 container" role="list">
        {mainNav.map((item, idx) => {
          const isExpanded = activeDesktopMenu === item.label
          return (
            <li key={idx} className="header__nav-list-item">
              <button
                type="button"
                id={`desktop-nav-button-${idx}`}
                className={`header__nav-link collapsible-button ${isExpanded ? 'js-collapsible-button-expanded' : 'js-collapsible-button-collapsed'}`}
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveDesktopMenu(isExpanded ? null : item.label)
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
                  className="header__nav-menu collapsible-content js-collapsible-content-expanded"
                  aria-hidden="false"
                  style={{ display: 'block' }}
                >
                  <div className="container">
                    <h3 className="header__nav-heading"><span>{item.label}</span></h3>
                    <ul role="list">
                      {item.subItems.map((sub, sIdx) => (
                        <li key={sIdx}>
                          <Link href={sub.url || '#'} onClick={() => setActiveDesktopMenu(null)}>
                            {sub.label}
                          </Link>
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

  // 1. Homepage Header (Transparent hero video overlay)
  if (isHomepage) {
    return (
      <header className="header--overlay" ref={headerRef}>
        <div className="header--overlay-inner">
          <div className="header__skip container">
            <a href="#content" className="skip-link button button--primary">
              Skip to main content
            </a>
          </div>

          <div className="header__inner container">
            <div className="header__name grid-row-start-2-lg">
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
    <header className="header--dropdown-white" ref={headerRef}>
      <div className="header__skip container">
        <a href="#content" className="skip-link button button--primary">
          Skip to main content
        </a>
      </div>

      <div className="header__global">
        <div className="header__global-inner container">
          <div className="header__global-name">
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
