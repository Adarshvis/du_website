'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

interface Props {
  email: string
  token: string
  loginHref: string
}

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 460,
  margin: '0 auto',
  padding: '28px 26px',
  borderRadius: 10,
  background: 'var(--theme-elevation-50, #16161a)',
  border: '1px solid var(--theme-elevation-150, #2c2c34)',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.16)',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.875rem',
  fontWeight: 600,
  marginBottom: 6,
  color: 'var(--theme-text)',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '0.9375rem',
  borderRadius: 6,
  border: '1px solid var(--theme-elevation-250, #3a3a45)',
  background: 'var(--theme-input-bg, var(--theme-bg))',
  color: 'var(--theme-text)',
  boxSizing: 'border-box',
}

const primaryBtnStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 16px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  borderRadius: 6,
  border: 'none',
  cursor: 'pointer',
  background: 'var(--theme-elevation-900, #f4f4f5)',
  color: 'var(--theme-elevation-50, #111113)',
  textAlign: 'center',
  display: 'block',
  textDecoration: 'none',
}

export function AcceptInviteClient({ email, token, loginHref }: Props) {
  const [checking, setChecking] = useState(true)
  const [validError, setValidError] = useState('')
  const [profile, setProfile] = useState<{
    email: string
    name: string
    phone: string
    roleName: string
    departmentLabel: string
    twoFactorEnabled: boolean
  } | null>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/admin-invites/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, token }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!active) return
        if (!ok || !d?.valid) {
          setValidError(d?.error || 'Invitation link is invalid or expired.')
        } else {
          setProfile(d.profile)
          setName(d.profile.name || '')
          setPhone(d.profile.phone || '')
        }
      })
      .catch(() => {
        if (active) setValidError('Unable to validate invitation link.')
      })
      .finally(() => {
        if (active) setChecking(false)
      })
    return () => {
      active = false
    }
  }, [email, token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (password.length < 8) {
      setSubmitError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirm) {
      setSubmitError('Passwords do not match.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/admin-invites/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, password, name, phone }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data?.error || 'Could not activate account.')
        return
      }
      setCompleted(true)
    } catch {
      setSubmitError('Network error while saving credentials.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={cardStyle}>
      <h1 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: 'var(--theme-text)' }}>
        Complete Officer Onboarding
      </h1>
      <p style={{ margin: '0 0 20px', fontSize: '0.875rem', color: 'var(--theme-elevation-600)' }}>
        University of Delhi Grievance &amp; CMS Portal
      </p>

      {checking ? (
        <p style={{ fontSize: '0.9rem', color: 'var(--theme-elevation-700)' }}>Verifying invitation token...</p>
      ) : validError ? (
        <div>
          <div style={{ padding: '12px', borderRadius: 6, background: 'rgba(220, 38, 38, 0.14)', marginBottom: 16, fontSize: '0.875rem' }}>
            {validError}
          </div>
          <Link href={loginHref} style={primaryBtnStyle}>
            Go to Admin Login
          </Link>
        </div>
      ) : completed ? (
        <div>
          <div style={{ padding: '12px', borderRadius: 6, background: 'rgba(22, 163, 74, 0.16)', marginBottom: 16, fontSize: '0.9rem' }}>
            Your login credentials are active. Sign in with your email and new password
            {profile?.twoFactorEnabled ? ' (2-step verification OTP is enabled on your account).' : '.'}
          </div>
          <Link href={loginHref} style={primaryBtnStyle}>
            Proceed to Sign In
          </Link>
        </div>
      ) : profile ? (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ padding: '10px 12px', borderRadius: 6, background: 'var(--theme-elevation-100)', fontSize: '0.8125rem' }}>
            <div><strong>Email:</strong> {profile.email}</div>
            <div><strong>Assigned Role:</strong> {profile.roleName}</div>
            {profile.departmentLabel ? <div><strong>Department / Cell:</strong> {profile.departmentLabel}</div> : null}
          </div>

          {submitError ? (
            <div style={{ padding: '10px 12px', borderRadius: 6, background: 'rgba(220, 38, 38, 0.14)', fontSize: '0.875rem' }}>
              {submitError}
            </div>
          ) : null}

          <div>
            <label style={labelStyle} htmlFor="inv-name">Full Name</label>
            <input id="inv-name" type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="inv-phone">Phone Number (optional SMS OTP)</label>
            <input id="inv-phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} placeholder="+919876543210" />
          </div>

          <div>
            <label style={labelStyle} htmlFor="inv-pass">Create Password (min 8 chars) *</label>
            <input id="inv-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle} htmlFor="inv-conf">Confirm Password *</label>
            <input id="inv-conf" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} style={inputStyle} />
          </div>

          <button type="submit" disabled={saving} style={primaryBtnStyle}>
            {saving ? 'Activating Account...' : 'Save Credentials & Activate Account'}
          </button>
        </form>
      ) : null}
    </div>
  )
}
