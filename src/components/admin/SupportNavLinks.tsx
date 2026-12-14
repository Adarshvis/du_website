'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@payloadcms/ui'
import { AdminNotificationBell } from './AdminNotificationBell'
import { hasModuleAccess, resolveEffectivePermissions } from '@/lib/rbac'

const SUPPORT_LINKS = [
  { href: '/du-admin/support/dashboard', label: 'Support Dashboard', minTier: 'manage' as const },
  { href: '/du-admin/support/inbox', label: 'Agent Inbox', minTier: 'manage' as const },
  { href: '/du-admin/support/new-ticket', label: 'New Ticket', minTier: 'manage' as const },
  { href: '/du-admin/support/crm', label: 'Clients CRM', minTier: 'manage' as const },
  { href: '/du-admin/support/emails', label: 'Pending Emails', minTier: 'manage' as const },
  { href: '/du-admin/support/tracking', label: 'Email Tracking', minTier: 'full' as const },
  { href: '/du-admin/support/logs', label: 'Support Logs', minTier: 'full' as const },
  { href: '/du-admin/support/settings', label: 'Support Settings', minTier: 'full' as const },
]

export function SupportNavLinks() {
  const pathname = usePathname()
  const { user } = useAuth()
  const perms = resolveEffectivePermissions(user)

  if (!perms.isAuthenticated || !perms.isActive) return null

  const canSeeBell = perms.isSuperAdmin || perms.modules.grievances !== 'none' || perms.modules.support !== 'none'
  const allowedSupportLinks = SUPPORT_LINKS.filter((item) => hasModuleAccess(user, 'support', item.minTier))

  return (
    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--theme-elevation-150)' }}>
      {canSeeBell ? <AdminNotificationBell /> : null}

      <div
        style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--theme-elevation-500)',
          padding: '6px 0 4px',
        }}
      >
        Role: {perms.roleName}
      </div>

      <Link
        href="/du-admin/account"
        style={{
          display: 'block',
          padding: '5px 8px',
          borderRadius: 4,
          fontSize: '0.84rem',
          textDecoration: 'none',
          color: pathname === '/du-admin/account' ? 'var(--theme-text)' : 'var(--theme-elevation-700)',
          fontWeight: pathname === '/du-admin/account' ? 600 : 400,
          background: pathname === '/du-admin/account' ? 'var(--theme-elevation-100)' : 'transparent',
          marginBottom: 4,
        }}
      >
        My Profile &amp; Credentials
      </Link>

      {allowedSupportLinks.length > 0 ? (
        <>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--theme-elevation-500)',
              padding: '8px 0 6px',
            }}
          >
            Support Views
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {allowedSupportLinks.map((item) => {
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
        </>
      ) : null}
    </div>
  )
}
