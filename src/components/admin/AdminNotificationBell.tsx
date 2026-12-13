'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'

interface NotificationItem {
  id: string | number
  title: string
  message?: string | null
  type?: string | null
  link?: string | null
  createdAt?: string | null
}

/**
 * Compact unread notification indicator and dropdown panel rendered inside the
 * /du-admin sidebar above Support Views, backed by `/api/admin-notifications`.
 */
export function AdminNotificationBell() {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [totalUnread, setTotalUnread] = useState(0)
  const [open, setOpen] = useState(false)

  const loadUnread = useCallback(async () => {
    try {
      const res = await fetch('/api/admin-notifications?where[read][equals]=false&sort=-createdAt&limit=8&depth=0', {
        credentials: 'include',
      })
      if (!res.ok) return
      const data = (await res.json()) as { docs?: NotificationItem[]; totalDocs?: number }
      setItems(Array.isArray(data.docs) ? data.docs : [])
      setTotalUnread(typeof data.totalDocs === 'number' ? data.totalDocs : Array.isArray(data.docs) ? data.docs.length : 0)
    } catch {
      // ignore background poll errors
    }
  }, [])

  useEffect(() => {
    void loadUnread()
    const id = window.setInterval(() => {
      void loadUnread()
    }, 30_000)
    return () => window.clearInterval(id)
  }, [loadUnread])

  const markRead = async (id: string | number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setTotalUnread((c) => Math.max(0, c - 1))
    await fetch(`/api/admin-notifications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ read: true }),
    }).catch(() => {})
  }

  return (
    <div style={{ marginBottom: 8 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          display: 'flex',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 8px',
          borderRadius: 6,
          border: '1px solid var(--theme-elevation-150)',
          background: open ? 'var(--theme-elevation-100)' : 'var(--theme-elevation-50)',
          color: 'var(--theme-text)',
          fontSize: '0.8125rem',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span aria-hidden>🔔</span>
          <span>Alerts &amp; Notices</span>
        </span>
        <span
          style={{
            minWidth: 20,
            padding: '1px 6px',
            borderRadius: 999,
            fontSize: '0.75rem',
            fontWeight: 700,
            textAlign: 'center',
            background: totalUnread > 0 ? '#dc2626' : 'var(--theme-elevation-150)',
            color: totalUnread > 0 ? '#fff' : 'var(--theme-elevation-700)',
          }}
        >
          {totalUnread}
        </span>
      </button>

      {open && (
        <div
          style={{
            marginTop: 6,
            padding: 8,
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {items.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--theme-elevation-500)' }}>No unread notifications.</p>
          ) : (
            items.map((item) => {
              const href = item.link || '/du-admin/collections/admin-notifications'
              return (
                <div
                  key={item.id}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 4,
                    background: 'var(--theme-elevation-50)',
                    border: '1px solid var(--theme-elevation-100)',
                  }}
                >
                  <Link
                    href={href}
                    onClick={() => void markRead(item.id)}
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--theme-text)',
                      textDecoration: 'none',
                      lineHeight: 1.35,
                    }}
                  >
                    {item.title}
                  </Link>
                  {item.message && (
                    <p style={{ margin: '2px 0 0', fontSize: '0.7rem', color: 'var(--theme-elevation-600)', lineHeight: 1.3 }}>
                      {item.message}
                    </p>
                  )}
                  <div style={{ marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.65rem', color: 'var(--theme-elevation-500)' }}>{item.type || 'info'}</span>
                    <button
                      type="button"
                      onClick={() => void markRead(item.id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        fontSize: '0.6875rem',
                        color: 'var(--theme-elevation-700)',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      Mark read
                    </button>
                  </div>
                </div>
              )
            })
          )}
          <Link
            href="/du-admin/collections/admin-notifications"
            style={{
              fontSize: '0.75rem',
              color: 'var(--theme-elevation-700)',
              textDecoration: 'underline',
              paddingTop: 2,
            }}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
