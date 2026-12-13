'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AdminNotificationBell } from './AdminNotificationBell'

const SUPPORT_LINKS = [
  { href: '/du-admin/support/dashboard', label: 'Support Dashboard' },
  { href: '/du-admin/support/inbox', label: 'Agent Inbox' },
  { href: '/du-admin/support/new-ticket', label: 'New Ticket' },
  { href: '/du-admin/support/crm', label: 'Clients CRM' },
  { href: '/du-admin/support/tracking', label: 'Email Tracking' },
  { href: '/du-admin/support/emails', label: 'Pending Emails' },
  { href: '/du-admin/support/logs', label: 'Support Logs' },
  { href: '/du-admin/support/settings', label: 'Support Settings' },
]

export function SupportNavLinks() {
  const pathname = usePathname()

  return (
    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--theme-elevation-150)' }}>
      <AdminNotificationBell />
      <div
        style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--theme-elevation-500)',
          padding: '4px 0 6px',
        }}
      >
        Support Views
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {SUPPORT_LINKS.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'block',
                padding: '5px 8px',
                borderRadius: 4,
                fontSize: '0.875rem',
                lineHeight: 1.35,
                textDecoration: 'none',
                color: active ? 'var(--theme-text)' : 'var(--theme-elevation-700)',
                fontWeight: active ? 600 : 400,
                background: active ? 'var(--theme-elevation-100)' : 'transparent',
              }}
            >
              {item.label}
            </Link>
          )
        })}
        <Link
          href="/support"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            marginTop: 4,
            padding: '5px 8px',
            borderRadius: 4,
            fontSize: '0.8125rem',
            textDecoration: 'none',
            color: 'var(--theme-elevation-600)',
          }}
        >
          Open Client Portal -&gt;
        </Link>
      </div>
    </div>
  )
}
