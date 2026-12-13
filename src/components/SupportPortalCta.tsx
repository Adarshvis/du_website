import React from 'react'
import Link from 'next/link'
import type { SupportPortalConfig } from '@/lib/supportConfig'

/**
 * Shared public-facing Support & Helpdesk CTA card rendered on /help and /contact-us
 * (and across Templates 1–4 help/contact routes). Driven by SiteSettings.supportPortal.
 */
export function SupportPortalCta({
  config,
  contained = false,
}: {
  config?: SupportPortalConfig | null
  contained?: boolean
}) {
  if (!config || config.enabled === false) return null

  const card = (
    <section
      aria-labelledby="support-portal-cta-h"
      className="a11y-card"
      style={{
        marginTop: '2rem',
        background: 'var(--c-surface, #f8f6fb)',
        border: '1px solid var(--c-line, #e2dce6)',
        borderRadius: '1rem',
        padding: '1.5rem 1.75rem',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
        <div style={{ flex: '1 1 320px' }}>
          <h2
            id="support-portal-cta-h"
            style={{
              margin: 0,
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--c-purple-text, var(--c-ink, #291036))',
            }}
          >
            {config.helpHeading}
          </h2>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--c-text, #423c4a)' }}>
            {config.helpBody}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <Link
            href="/support/tickets/new"
            className="btn btn--primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 1.2rem',
              borderRadius: '0.6rem',
              background: 'var(--c-purple-700, #51216a)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.92rem',
              textDecoration: 'none',
            }}
          >
            {config.newTicketLabel}
          </Link>
          <Link
            href="/support"
            className="btn btn--outline"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.68rem 1.15rem',
              borderRadius: '0.6rem',
              background: '#fff',
              color: 'var(--c-purple-700, #51216a)',
              border: '1px solid var(--c-purple-700, #51216a)',
              fontWeight: 600,
              fontSize: '0.92rem',
              textDecoration: 'none',
            }}
          >
            {config.trackLabel}
          </Link>
          <Link
            href="/support/faq"
            className="textlink"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.5rem 0.4rem',
              color: 'var(--c-purple-700, #51216a)',
              fontWeight: 600,
              fontSize: '0.92rem',
              textDecoration: 'underline',
            }}
          >
            {config.faqLabel}
          </Link>
        </div>
      </div>
    </section>
  )

  if (!contained) return card
  return (
    <div style={{ maxWidth: '72rem', margin: '0 auto 2.5rem', padding: '0 1.25rem' }}>
      {card}
    </div>
  )
}
