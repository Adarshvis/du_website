'use client'

import React, { useState } from 'react'
import { useAllFormFields, useAuth } from '@payloadcms/ui'

function readPathValue(fields: Record<string, any> | undefined, path: string): unknown {
  return fields?.[path]?.value
}

export function MessagingTestPanel() {
  const [fields] = useAllFormFields()
  const { user } = useAuth()
  const [testEmail, setTestEmail] = useState('')
  const [testPhone, setTestPhone] = useState('')
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState<'smtp' | 'sms' | null>(null)

  const currentSmtpOverride = () => {
    const enabled = Boolean(readPathValue(fields, 'smtp.enabled'))
    if (!enabled) return undefined
    return {
      enabled: true,
      host: readPathValue(fields, 'smtp.host'),
      port: readPathValue(fields, 'smtp.port'),
      secure: readPathValue(fields, 'smtp.secure'),
      user: readPathValue(fields, 'smtp.user'),
      pass: readPathValue(fields, 'smtp.pass'),
      fromAddress: readPathValue(fields, 'smtp.fromAddress'),
      fromName: readPathValue(fields, 'smtp.fromName'),
      ignoreTls: readPathValue(fields, 'smtp.ignoreTls'),
    }
  }

  const currentSmsOverride = () => {
    const enabled = Boolean(readPathValue(fields, 'sms.enabled'))
    if (!enabled) return undefined
    return {
      enabled: true,
      provider: readPathValue(fields, 'sms.provider'),
      twilioAccountSid: readPathValue(fields, 'sms.twilioAccountSid'),
      twilioAuthToken: readPathValue(fields, 'sms.twilioAuthToken'),
      twilioFromNumber: readPathValue(fields, 'sms.twilioFromNumber'),
      webhookUrl: readPathValue(fields, 'sms.webhookUrl'),
      webhookMethod: readPathValue(fields, 'sms.webhookMethod'),
      webhookAuthHeader: readPathValue(fields, 'sms.webhookAuthHeader'),
      webhookBodyTemplate: readPathValue(fields, 'sms.webhookBodyTemplate'),
    }
  }

  const runTest = async (kind: 'smtp' | 'sms') => {
    setBusy(kind)
    setStatus(null)
    try {
      const res = await fetch('/api/admin-2fa/test-messaging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(
          kind === 'smtp'
            ? {
                action: 'test-smtp',
                to: testEmail.trim() || user?.email || '',
                smtp: currentSmtpOverride(),
              }
            : {
                action: 'test-sms',
                to: testPhone.trim() || (user as { phone?: string } | null)?.phone || '',
                sms: currentSmsOverride(),
              },
        ),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatus({ ok: false, text: data?.error || 'Test failed.' })
      } else {
        setStatus({ ok: true, text: data?.message || 'Test succeeded.' })
      }
    } catch {
      setStatus({ ok: false, text: 'Network error running messaging test.' })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div
      style={{
        marginTop: 12,
        padding: 16,
        borderRadius: 6,
        border: '1px solid var(--theme-elevation-200)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>
        Test SMTP &amp; SMS Gateway Configuration
      </div>
      <p style={{ margin: '0 0 12px', fontSize: '0.8125rem', color: 'var(--theme-elevation-600)' }}>
        Tests use the unsaved overrides above if &ldquo;Override .env&rdquo; is checked, otherwise they fall back to saved/<code>.env</code> settings.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: status ? 12 : 0 }}>
        <div style={{ flex: '1 1 260px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="email"
            placeholder={user?.email || 'Recipient email for SMTP test'}
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            style={{
              flex: 1,
              padding: '7px 10px',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-text)',
              fontSize: '0.85rem',
            }}
          />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => runTest('smtp')}
            style={{
              padding: '7px 12px',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-300)',
              background: 'var(--theme-elevation-150)',
              color: 'var(--theme-text)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {busy === 'smtp' ? 'Sending...' : 'Send Test Email'}
          </button>
        </div>

        <div style={{ flex: '1 1 260px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            placeholder={(user as { phone?: string } | null)?.phone || 'Phone e.g. +919876543210'}
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            style={{
              flex: 1,
              padding: '7px 10px',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-250)',
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-text)',
              fontSize: '0.85rem',
            }}
          />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => runTest('sms')}
            style={{
              padding: '7px 12px',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-300)',
              background: 'var(--theme-elevation-150)',
              color: 'var(--theme-text)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {busy === 'sms' ? 'Sending...' : 'Send Test SMS'}
          </button>
        </div>
      </div>

      {status && (
        <div
          role="status"
          style={{
            padding: '8px 12px',
            borderRadius: 4,
            fontSize: '0.82rem',
            border: status.ok ? '1px solid #16a34a' : '1px solid #dc2626',
            background: status.ok ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)',
            color: 'var(--theme-text)',
          }}
        >
          {status.text}
        </div>
      )}
    </div>
  )
}
