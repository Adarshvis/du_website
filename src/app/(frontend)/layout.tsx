import React from 'react'
import type { Metadata } from 'next'
import { HeaderNav } from '@/components/HeaderNav'
import { Footer } from '@/components/Footer'
import { AlertBanner } from '@/components/AlertBanner'
import { ScrollAnimator } from '@/components/ScrollAnimator'
import { getHeaderData, getFooterData, getAlertsData, getSiteSettingsData } from '@/lib/payload'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsData()
  return {
    title: settings?.siteTitle || 'Welcome to the University of South Florida | Tampa, St. Petersburg, FL',
    description:
      settings?.metaDescription ||
      'The University of South Florida (USF) is a high-impact, global research university dedicated to student success serving Tampa and St. Petersburg.',
    keywords:
      settings?.keywords ||
      'USF, University of South Florida, Tampa, St. Petersburg, USF Health, USF Athletics, USF News, events, calendar, apply, admissions',
    icons: {
      icon: '/assets/images/favicon.ico',
    },
  }
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [headerData, footerData, alertsData] = await Promise.all([
    getHeaderData(),
    getFooterData(),
    getAlertsData(),
  ])

  return (
    <html lang="en" className="js" suppressHydrationWarning>
      <head>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.remove('no-js');document.documentElement.classList.add('js');`,
          }}
        />
        <link rel="stylesheet" href="/assets/css/fonts.css" />
        <link rel="stylesheet" href="/assets/css/tokens.css" />
        <link rel="stylesheet" href="/assets/css/base-utilities.css" />
        <link rel="stylesheet" href="/assets/css/ui-components.css" />
        <link rel="stylesheet" href="/assets/css/styles.css" />
        <link rel="stylesheet" href="/assets/css/legacy-global.css" />
        <link rel="stylesheet" href="/assets/css/legacy-secondary.css" />
      </head>
      <body>
        <AlertBanner alertData={alertsData || undefined} />
        <HeaderNav headerData={headerData || undefined} />
        {children}
        <Footer footerData={footerData || undefined} />
        <ScrollAnimator />
        <script src="/assets/js/jquery.min.js" defer></script>
        <script src="/assets/js/functions.js" defer></script>
        <script src="/assets/js/legacy-functions.js" defer></script>
      </body>
    </html>
  )
}

