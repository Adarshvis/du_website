'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

type Step = 'credentials' | 'choose_channel' | 'verify'
type Channel = 'email' | 'sms'

interface Props {
  redirectTo: string
  forgotHref: string
}

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 420,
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
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '11px 16px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  borderRadius: 6,
  border: 'none',
  cursor: 'pointer',
  background: 'var(--theme-elevation-900, #f4f4f5)',
  color: 'var(--theme-elevation-50, #111113)',
}

function BtnSpinner() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 12 12"
          to="360 12 12"
          dur="0.75s"
          repeatCount="indefinite"
        />
      </path>
    </svg>
  )
}

const secondaryBtnStyle: React.CSSProperties = {
  padding: '8px 12px',
  fontSize: '0.8125rem',
  fontWeight: 500,
  borderRadius: 6,
  border: '1px solid var(--theme-elevation-250, #3a3a45)',
  background: 'transparent',
  color: 'var(--theme-text)',
  cursor: 'pointer',
}

export function AdminLoginClient({ redirectTo, forgotHref }: Props) {
  const [step, setStep] = useState<Step>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [challengeToken, setChallengeToken] = useState('')
  const [channels, setChannels] = useState<{ email: string; phone: string | null }>({ email: '', phone: null })
  const [selectedChannel, setSelectedChannel] = useState<Channel>('email')
  const [destination, setDestination] = useState('')
  const [deliveredVia, setDeliveredVia] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => clearTimeout(timer)
  }, [resendCooldown])

  const resetToCredentials = () => {
    setStep('credentials')
    setChallengeToken('')
    setOtp('')
    setError('')
    setInfo('')
    setResendCooldown(0)
  }

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/admin-2fa/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Invalid email or password.')
        setLoading(false)
        return
      }

      if (data.requiresTwoFactor === false) {
        window.location.assign(redirectTo)
        return
      }

      setChallengeToken(data.challengeToken || '')
      setChannels(data.channels || { email: '', phone: null })

      if (data.step === 'verify') {
        setSelectedChannel(data.selectedChannel || 'email')
        setDestination(data.destination || data.channels?.email || '')
        setDeliveredVia(data.deliveredVia || '')
        setInfo(
          data.deliveredVia === 'console'
            ? `A 6-digit OTP for ${data.destination || data.channels?.email} was logged on the server console (SMTP not yet configured).`
            : `We sent a 6-digit verification code to ${data.destination || data.channels?.email}.`,
        )
        setStep('verify')
        setResendCooldown(20)
      } else {
        setSelectedChannel(data.channels?.phone ? 'email' : 'email')
        setStep('choose_channel')
      }
    } catch {
      setError('Network error while signing in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const sendOtpOnChannel = async (channel: Channel) => {
    setError('')
    setInfo('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin-2fa/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ challengeToken, channel }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Could not send verification code.')
        if (res.status === 401) {
          setTimeout(resetToCredentials, 1500)
        }
        return
      }

      setSelectedChannel(channel)
      setDestination(data.destination || (channel === 'sms' ? channels.phone || '' : channels.email))
      setDeliveredVia(data.deliveredVia || '')
      setOtp('')
      setInfo(
        data.deliveredVia === 'console'
          ? `A 6-digit OTP for ${data.destination} was logged to the server console.`
          : `Verification code sent to ${data.destination}.`,
      )
      setStep('verify')
      setResendCooldown(20)
    } catch {
      setError('Network error while sending verification code.')
    } finally {
      setLoading(false)
    }
  }

  const handleChannelSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await sendOtpOnChannel(selectedChannel)
  }

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const digits = otp.replace(/\D/g, '')
    if (digits.length !== 6) {
      setError('Enter the 6-digit verification code.')
      return
    }

    setLoading(true)
    let redirecting = false
    try {
      const res = await fetch('/api/admin-2fa/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ challengeToken, code: digits }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Verification failed.')
        if (res.status === 401 && /expired|exceeded|sign in again/i.test(String(data?.error || ''))) {
          setStep('credentials')
          setChallengeToken('')
          setOtp('')
        }
        return
      }

      redirecting = true
      window.location.assign(redirectTo)
    } catch {
      setError('Network error while verifying code.')
    } finally {
      if (!redirecting) setLoading(false)
    }
  }

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: 20, textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: 10,
            background: 'var(--theme-elevation-150, #27272f)',
            marginBottom: 10,
            fontWeight: 800,
            fontSize: '1.1rem',
            letterSpacing: '0.04em',
            color: 'var(--theme-text)',
          }}
        >
          DU
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--theme-text)' }}>
          {step === 'credentials'
            ? 'DU Admin Sign In'
            : step === 'choose_channel'
              ? 'Two-Step Verification'
              : 'Enter Verification Code'}
        </h1>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--theme-elevation-600, #a1a1aa)' }}>
          {step === 'credentials'
            ? 'Enter your admin credentials to continue.'
            : step === 'choose_channel'
              ? 'Choose where to receive your 6-digit verification OTP.'
              : `Enter the 6-digit code sent via ${selectedChannel === 'sms' ? 'SMS' : 'Email'} to ${destination}.`}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginBottom: 14,
            padding: '10px 12px',
            borderRadius: 6,
            fontSize: '0.84rem',
            lineHeight: 1.45,
            background: 'rgba(220, 38, 38, 0.14)',
            border: '1px solid rgba(220, 38, 38, 0.45)',
            color: 'var(--theme-error-500, #fca5a5)',
          }}
        >
          {error}
        </div>
      )}

      {info && !error && (
        <div
          role="status"
          style={{
            marginBottom: 14,
            padding: '10px 12px',
            borderRadius: 6,
            fontSize: '0.84rem',
            lineHeight: 1.45,
            background: 'rgba(37, 99, 235, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            color: 'var(--theme-text)',
          }}
        >
          {info}
        </div>
      )}

      {step === 'credentials' && (
        <form onSubmit={handleCredentialsSubmit} noValidate>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="du-admin-email" style={labelStyle}>
              Email
            </label>
            <input
              id="du-admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="du-admin-password" style={labelStyle}>
              Password
            </label>
            <input
              id="du-admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <Link
              href={forgotHref}
              prefetch={false}
              style={{ fontSize: '0.82rem', color: 'var(--theme-elevation-700)', textDecoration: 'underline' }}
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            style={{ ...primaryBtnStyle, opacity: loading ? 0.78 : 1, cursor: loading ? 'wait' : 'pointer' }}
          >
            {loading ? (
              <>
                <BtnSpinner />
                Verifying credentials...
              </>
            ) : (
              'Continue'
            )}
          </button>
        </form>
      )}

      {step === 'choose_channel' && (
        <form onSubmit={handleChannelSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 8,
                cursor: 'pointer',
                border:
                  selectedChannel === 'email'
                    ? '2px solid var(--theme-text)'
                    : '1px solid var(--theme-elevation-200)',
                background: 'var(--theme-bg)',
              }}
            >
              <input
                type="radio"
                name="otp-channel"
                checked={selectedChannel === 'email'}
                onChange={() => setSelectedChannel('email')}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--theme-text)' }}>
                  Send OTP to Email (SMTP)
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--theme-elevation-600)' }}>{channels.email}</div>
              </div>
            </label>

            {channels.phone && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  border:
                    selectedChannel === 'sms'
                      ? '2px solid var(--theme-text)'
                      : '1px solid var(--theme-elevation-200)',
                  background: 'var(--theme-bg)',
                }}
              >
                <input
                  type="radio"
                  name="otp-channel"
                  checked={selectedChannel === 'sms'}
                  onChange={() => setSelectedChannel('sms')}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--theme-text)' }}>
                    Send OTP to Phone Number (SMS)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--theme-elevation-600)' }}>{channels.phone}</div>
                </div>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            style={{ ...primaryBtnStyle, marginBottom: 10, opacity: loading ? 0.78 : 1, cursor: loading ? 'wait' : 'pointer' }}
          >
            {loading ? (
              <>
                <BtnSpinner />
                Sending OTP...
              </>
            ) : (
              'Send Verification Code'
            )}
          </button>

          <button type="button" onClick={resetToCredentials} disabled={loading} style={{ ...secondaryBtnStyle, width: '100%' }}>
            Back to Password
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerifySubmit} noValidate>
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="du-admin-otp" style={labelStyle}>
              6-Digit OTP ({selectedChannel === 'sms' ? 'SMS' : 'Email'})
            </label>
            <input
              id="du-admin-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={loading}
              autoFocus
              style={{
                ...inputStyle,
                textAlign: 'center',
                fontSize: '1.5rem',
                fontWeight: 700,
                letterSpacing: '0.45em',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            style={{ ...primaryBtnStyle, marginBottom: 12, opacity: loading ? 0.78 : 1, cursor: loading ? 'wait' : 'pointer' }}
          >
            {loading ? (
              <>
                <BtnSpinner />
                Verifying OTP...
              </>
            ) : (
              'Verify & Sign In'
            )}
          </button>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              disabled={loading || resendCooldown > 0}
              onClick={() => sendOtpOnChannel(selectedChannel)}
              style={{ ...secondaryBtnStyle, opacity: loading || resendCooldown > 0 ? 0.55 : 1 }}
            >
              {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend Code'}
            </button>

            {channels.phone && (
              <button
                type="button"
                disabled={loading}
                onClick={() => setStep('choose_channel')}
                style={secondaryBtnStyle}
              >
                Use {selectedChannel === 'sms' ? 'Email' : 'Phone'} instead
              </button>
            )}

            <button type="button" disabled={loading} onClick={resetToCredentials} style={secondaryBtnStyle}>
              Back
            </button>
          </div>

          {deliveredVia && deliveredVia !== 'console' && (
            <p style={{ marginTop: 12, marginBottom: 0, fontSize: '0.75rem', color: 'var(--theme-elevation-500)', textAlign: 'center' }}>
              Code expires in 10 minutes.
            </p>
          )}
        </form>
      )}
    </div>
  )
}
