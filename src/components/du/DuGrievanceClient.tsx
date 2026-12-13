'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  countWords,
  isGrievanceFieldVisible,
  type DuGrievanceConfig,
  type GrievanceFieldConfig,
} from '@/lib/du-grievance-defaults'
import { ExtIcon } from './ExtIcon'

interface OptionRow {
  value: string
  label: string
}

function SearchableDropdown({
  id,
  name,
  options,
  value,
  placeholder,
  required,
  allowCustom,
  hasError,
  onChange,
}: {
  id: string
  name: string
  options: OptionRow[]
  value: string
  placeholder?: string
  required?: boolean
  allowCustom?: boolean
  hasError?: boolean
  onChange: (val: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selectedLabel = useMemo(
    () => options.find((o) => o.value === value)?.label || value || '',
    [options, value],
  )
  const [query, setQuery] = useState(selectedLabel)
  const [activeIdx, setActiveIdx] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setQuery(selectedLabel)
  }, [selectedLabel])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
        if (!allowCustom) {
          setQuery(selectedLabel)
        }
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [allowCustom, selectedLabel])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q || q === selectedLabel.toLowerCase()) return options
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
  }, [options, query, selectedLabel])

  const commit = (nextVal: string, nextLabel: string) => {
    onChange(nextVal)
    setQuery(nextLabel)
    setOpen(false)
  }

  return (
    <div className="grv-combo" ref={wrapRef}>
      <div className="grv-combo__inputwrap">
        <input
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          aria-invalid={hasError ? 'true' : undefined}
          required={required}
          autoComplete="off"
          className={`grv-control${hasError ? ' grv-control--err' : ''}`}
          placeholder={placeholder || 'Search or select...'}
          value={query}
          onFocus={() => {
            setOpen(true)
            setActiveIdx(0)
          }}
          onChange={(e) => {
            const next = e.target.value
            setQuery(next)
            setOpen(true)
            setActiveIdx(0)
            if (!next.trim()) {
              onChange('')
            } else if (allowCustom) {
              const exact = options.find((o) => o.label.toLowerCase() === next.trim().toLowerCase())
              onChange(exact ? exact.value : next)
            }
          }}
          onKeyDown={(e) => {
            if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
              setOpen(true)
              return
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIdx((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIdx((i) => Math.max(0, i - 1))
            } else if (e.key === 'Enter' && open && filtered[activeIdx]) {
              e.preventDefault()
              const pick = filtered[activeIdx]
              commit(pick.value, pick.label)
            } else if (e.key === 'Escape') {
              setOpen(false)
              if (!allowCustom) setQuery(selectedLabel)
            }
          }}
        />
        {query ? (
          <button
            type="button"
            className="grv-combo__clear"
            aria-label={`Clear ${name}`}
            onClick={() => {
              onChange('')
              setQuery('')
              setOpen(true)
            }}
          >
            &times;
          </button>
        ) : (
          <button
            type="button"
            className="grv-combo__toggle"
            aria-label={`Toggle ${name} list`}
            onClick={() => setOpen((o) => !o)}
          >
            &#9662;
          </button>
        )}
      </div>

      {open ? (
        <ul id={`${id}-listbox`} role="listbox" className="grv-combo__list">
          {filtered.length === 0 ? (
            <li className="grv-combo__empty">
              {allowCustom ? 'No preset match — typed value will be used.' : 'No matching option found.'}
            </li>
          ) : (
            filtered.slice(0, 120).map((opt, idx) => (
              <li
                key={`${opt.value}-${idx}`}
                role="option"
                aria-selected={opt.value === value}
                className={`grv-combo__opt${opt.value === value ? ' is-selected' : ''}${idx === activeIdx ? ' is-active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  commit(opt.value, opt.label)
                }}
              >
                {opt.label}
              </li>
            ))
          )}
          {filtered.length > 120 ? (
            <li className="grv-combo__empty">Type more characters to narrow {filtered.length} options...</li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

function buildInitialValues(config: DuGrievanceConfig): Record<string, string> {
  const activeMembers = config.memberTypes.filter((m) => m.enabled !== false)
  const defaultMember =
    activeMembers.find((m) => m.value === '12') || activeMembers[0] || { value: '12', label: 'Student' }
  const defaultLevel =
    config.grievanceLevels.find((l) => l.enabled !== false && l.value === '100')?.value ||
    config.grievanceLevels.find((l) => l.enabled !== false)?.value ||
    ''
  const defaultPriority =
    config.grievancePriorities.find((p) => p.enabled !== false && p.value === '2')?.value ||
    config.grievancePriorities.find((p) => p.enabled !== false)?.value ||
    ''

  return {
    memberType: defaultMember.value,
    memberId: '',
    rollNo: '',
    applicantName: '',
    contactNo: '',
    email: '',
    address: '',
    programme: '',
    college: '',
    studentLevel: '',
    studentOu: '',
    departmentOu: '',
    categoryGroup: '',
    category: '',
    grievanceLevel: defaultLevel,
    grievancePriority: defaultPriority,
    description: '',
    solution: '',
    hasUpload: '0',
  }
}

export function DuGrievanceClient({
  config,
  showHelpLinks,
}: {
  config: DuGrievanceConfig
  showHelpLinks: boolean
}) {
  const [activeTab, setActiveTab] = useState<'register' | 'track'>('register')
  const [values, setValues] = useState<Record<string, string>>(() => buildInitialValues(config))
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [declarationAccepted, setDeclarationAccepted] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  // OTP state
  const [otpRequested, setOtpRequested] = useState(false)
  const [challengeToken, setChallengeToken] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [verifiedToken, setVerifiedToken] = useState('')
  const [otpFeedback, setOtpFeedback] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null)
  const [devOtpPreview, setDevOtpPreview] = useState('')
  const [otpSending, setOtpSending] = useState(false)
  const [otpVerifying, setOtpVerifying] = useState(false)
  const [cooldownLeft, setCooldownLeft] = useState(0)
  const [expiryAt, setExpiryAt] = useState(0)
  const [expiryLeftSec, setExpiryLeftSec] = useState(0)

  // Submission state
  const [submitting, setSubmitting] = useState(false)
  const [submittedResult, setSubmittedResult] = useState<{
    referenceNumber: string
    heading: string
    message: string
    email: string
    categoryLabel: string
  } | null>(null)
  const [copiedRef, setCopiedRef] = useState(false)

  // Tracker state
  const [trackRef, setTrackRef] = useState('')
  const [trackEmail, setTrackEmail] = useState('')
  const [tracking, setTracking] = useState(false)
  const [trackError, setTrackError] = useState('')
  const [trackResult, setTrackResult] = useState<{
    referenceNumber: string
    status: string
    statusLabel: string
    submittedAt: string
    updatedAt: string
    memberTypeLabel?: string
    categoryLabel?: string
    organizationUnitName?: string
    resolutionNotes?: string
  } | null>(null)

  useEffect(() => {
    if (cooldownLeft <= 0) return
    const t = setInterval(() => {
      setCooldownLeft((c) => (c <= 1 ? 0 : c - 1))
    }, 1000)
    return () => clearInterval(t)
  }, [cooldownLeft])

  useEffect(() => {
    if (!expiryAt || Boolean(verifiedToken)) {
      setExpiryLeftSec(0)
      return
    }
    const tick = () => {
      const rem = Math.max(0, Math.floor((expiryAt - Date.now()) / 1000))
      setExpiryLeftSec(rem)
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [expiryAt, verifiedToken])

  const setField = (key: string, nextVal: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: nextVal }
      if (key === 'memberType') {
        next.categoryGroup = ''
        next.category = ''
      } else if (key === 'studentLevel') {
        next.studentOu = ''
      } else if (key === 'categoryGroup') {
        // Keep category only if it still matches this group
        const validInGroup = config.categories.some(
          (c) => c.value === prev.category && (!nextVal || c.groupValue === nextVal),
        )
        if (!validInGroup) next.category = ''
      } else if (key === 'hasUpload' && nextVal !== '1') {
        setDocumentFile(null)
      }
      return next
    })
    if (key === 'email') {
      setVerifiedToken('')
      setChallengeToken('')
      setOtpRequested(false)
      setOtpInput('')
      setOtpFeedback(null)
      setDevOtpPreview('')
    }
    setFieldErrors((prev) => {
      if (!prev[key]) return prev
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
    setFormError('')
  }

  const memberTypeVal = values.memberType || ''
  const studentLevelVal = values.studentLevel || ''
  const categoryGroupVal = values.categoryGroup || ''
  const hasUploadVal = values.hasUpload || '0'

  const filteredGroups = useMemo(() => {
    return config.categoryGroups.filter((g) => {
      if (!g.memberTypes?.trim()) return true
      const allowed = g.memberTypes.split(',').map((s) => s.trim())
      return allowed.includes(memberTypeVal)
    })
  }, [config.categoryGroups, memberTypeVal])

  const filteredCategories = useMemo(() => {
    return config.categories.filter((c) => {
      if (c.memberTypes?.trim()) {
        const allowedMt = c.memberTypes.split(',').map((s) => s.trim())
        if (!allowedMt.includes(memberTypeVal)) return false
      }
      if (categoryGroupVal && c.groupValue && c.groupValue !== categoryGroupVal) {
        return false
      }
      return true
    })
  }, [config.categories, memberTypeVal, categoryGroupVal])

  const collegeOptions = useMemo<OptionRow[]>(
    () =>
      config.colleges
        .filter((c) => c.enabled !== false)
        .map((c) => ({ value: c.value || c.label, label: c.label })),
    [config.colleges],
  )

  const studentOuOptions = useMemo<OptionRow[]>(() => {
    return config.organizationUnits
      .filter((ou) => {
        if (!studentLevelVal) return Boolean(ou.studentLevels?.trim())
        if (!ou.studentLevels?.trim()) return false
        const levels = ou.studentLevels.split(',').map((s) => s.trim())
        return levels.includes(studentLevelVal)
      })
      .map((ou) => ({ value: ou.code, label: ou.label }))
  }, [config.organizationUnits, studentLevelVal])

  const allOuOptions = useMemo<OptionRow[]>(
    () => config.organizationUnits.map((ou) => ({ value: ou.code, label: ou.label })),
    [config.organizationUnits],
  )

  const visibleFields = useMemo(
    () =>
      config.fields.filter(
        (f) => f.enabled && isGrievanceFieldVisible(f.visibleFor, memberTypeVal, hasUploadVal),
      ),
    [config.fields, memberTypeVal, hasUploadVal],
  )

  const optionsForField = (f: GrievanceFieldConfig): OptionRow[] => {
    switch (f.key) {
      case 'memberType':
        return config.memberTypes.filter((m) => m.enabled !== false).map((m) => ({ value: m.value, label: m.label }))
      case 'studentLevel':
        return config.studentLevels.filter((l) => l.enabled !== false).map((l) => ({ value: l.value, label: l.label }))
      case 'college':
        return collegeOptions
      case 'studentOu':
        return studentOuOptions
      case 'departmentOu':
        return allOuOptions
      case 'categoryGroup':
        return filteredGroups.map((g) => ({ value: g.value, label: g.label }))
      case 'category':
        return filteredCategories.map((c) => ({ value: c.value, label: c.label }))
      case 'grievanceLevel':
        return config.grievanceLevels.filter((l) => l.enabled !== false).map((l) => ({ value: l.value, label: l.label }))
      case 'grievancePriority':
        return config.grievancePriorities.filter((p) => p.enabled !== false).map((p) => ({ value: p.value, label: p.label }))
      case 'hasUpload':
        return [
          { value: '0', label: 'No' },
          { value: '1', label: 'Yes' },
        ]
      default:
        return []
    }
  }

  const handleRequestOtp = async () => {
    const email = (values.email || '').trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldErrors((prev) => ({ ...prev, email: 'Please enter a valid Email ID first.' }))
      return
    }
    setOtpSending(true)
    setOtpFeedback(null)
    setDevOtpPreview('')
    try {
      const res = await fetch('/api/du-grievance/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (typeof data?.retryAfterSec === 'number') setCooldownLeft(data.retryAfterSec)
        setOtpFeedback({ kind: 'err', text: data?.error || 'Could not send OTP.' })
        return
      }
      if (data.otpRequired === false) {
        setOtpFeedback({ kind: 'info', text: data.message })
        return
      }
      setChallengeToken(data.challengeToken || '')
      setOtpRequested(true)
      setOtpInput('')
      setVerifiedToken('')
      setCooldownLeft(typeof data.cooldownSeconds === 'number' ? data.cooldownSeconds : 60)
      setExpiryAt(Number(data.expiresAt || 0))
      if (data.devOtpPreview) setDevOtpPreview(String(data.devOtpPreview))
      setOtpFeedback({ kind: 'info', text: data.message || 'Verification OTP sent to your email.' })
    } catch {
      setOtpFeedback({ kind: 'err', text: 'Network error while requesting OTP.' })
    } finally {
      setOtpSending(false)
    }
  }

  const handleVerifyOtp = async (codeOverride?: string) => {
    const email = (values.email || '').trim().toLowerCase()
    const code = (codeOverride ?? otpInput).trim()
    if (!code || code.length < 4) {
      setOtpFeedback({ kind: 'err', text: 'Enter the 6-digit OTP sent to your email.' })
      return
    }
    if (!challengeToken) {
      setOtpFeedback({ kind: 'err', text: 'Please click "Get OTP" first.' })
      return
    }
    setOtpVerifying(true)
    try {
      const res = await fetch('/api/du-grievance/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code, challengeToken }),
      })
      const data = await res.json()
      if (!res.ok || !data.verified || !data.verifiedToken) {
        setVerifiedToken('')
        setOtpFeedback({ kind: 'err', text: data?.error || 'Incorrect OTP.' })
        return
      }
      setVerifiedToken(data.verifiedToken)
      setCooldownLeft(0)
      setDevOtpPreview('')
      setOtpFeedback({ kind: 'ok', text: data.message || config.otp.verifiedMessage })
    } catch {
      setOtpFeedback({ kind: 'err', text: 'Network error while verifying OTP.' })
    } finally {
      setOtpVerifying(false)
    }
  }

  const handleReset = () => {
    setValues(buildInitialValues(config))
    setDocumentFile(null)
    setDeclarationAccepted(false)
    setFieldErrors({})
    setFormError('')
    setOtpRequested(false)
    setChallengeToken('')
    setOtpInput('')
    setVerifiedToken('')
    setOtpFeedback(null)
    setDevOtpPreview('')
    setCooldownLeft(0)
    setExpiryAt(0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    const errs: Record<string, string> = {}
    for (const f of visibleFields) {
      const v = String(values[f.key] ?? '').trim()
      if (f.key === 'document') {
        if (f.required && !documentFile) errs[f.key] = `${f.label} is required.`
        continue
      }
      if (f.required && !v) {
        errs[f.key] = `${f.label} cannot be blank.`
        continue
      }
      if (v && typeof f.maxWords === 'number' && f.maxWords > 0 && countWords(v) > f.maxWords) {
        errs[f.key] = `${f.label} must not exceed ${f.maxWords} words.`
      }
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      setFormError(Object.values(errs)[0])
      return
    }

    if (config.requireDeclaration && !declarationAccepted) {
      setFormError('Please check the declaration statement before submitting.')
      return
    }

    if (config.otp.enabled && !verifiedToken) {
      setFormError('Please verify your Email ID with OTP before submitting the grievance.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('values', JSON.stringify(values))
      formData.append('verifiedToken', verifiedToken)
      formData.append('declarationAccepted', String(declarationAccepted))
      formData.append('_hp', honeypot)
      if (documentFile && hasUploadVal === '1') {
        formData.append('document', documentFile)
      }

      const res = await fetch('/api/du-grievance/submit', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors)
        }
        setFormError(data?.error || 'Could not submit grievance. Please review the form.')
        return
      }

      const catLabel =
        config.categories.find((c) => c.value === values.category)?.label || values.category || ''
      setSubmittedResult({
        referenceNumber: data.referenceNumber,
        heading: data.heading || config.buttons.successHeading,
        message: data.message || config.buttons.successMessage,
        email: (values.email || '').trim().toLowerCase(),
        categoryLabel: catLabel,
      })
      handleReset()
    } catch {
      setFormError('Network error while submitting grievance. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setTrackError('')
    setTrackResult(null)
    if (!trackRef.trim() || !trackEmail.trim()) {
      setTrackError('Please enter both Grievance Reference Number and Email ID.')
      return
    }
    setTracking(true)
    try {
      const res = await fetch('/api/du-grievance/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceNumber: trackRef.trim(), email: trackEmail.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setTrackError(data?.error || 'No matching grievance found.')
        return
      }
      setTrackResult(data.grievance)
    } catch {
      setTrackError('Unable to check status right now.')
    } finally {
      setTracking(false)
    }
  }

  const otpLocked = Boolean(config.otp.enabled && verifiedToken)
  const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
  const acceptExt = config.attachments.allowedExtensions
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.startsWith('.') ? s : `.${s}`))
    .join(',')

  const renderControl = (f: GrievanceFieldConfig) => {
    const id = `grv-${f.key}`
    const val = values[f.key] ?? ''
    const err = fieldErrors[f.key]
    const opts = optionsForField(f)

    if (f.key === 'email') {
      return (
        <div className="grv-emailbox">
          <div className="grv-emailbox__row">
            <input
              id={id}
              name={f.key}
              type="email"
              required={f.required}
              readOnly={otpLocked}
              aria-invalid={err ? 'true' : undefined}
              className={`grv-control${err ? ' grv-control--err' : ''}${otpLocked ? ' is-locked' : ''}`}
              placeholder={f.placeholder || 'name@example.com'}
              value={val}
              onChange={(e) => setField(f.key, e.target.value)}
            />
            {config.otp.enabled ? (
              otpLocked ? (
                <button
                  type="button"
                  className="btn btn--outline btn--sm grv-otpbtn"
                  onClick={() => {
                    setVerifiedToken('')
                    setOtpRequested(false)
                    setOtpInput('')
                    setOtpFeedback(null)
                  }}
                >
                  Change Email
                </button>
              ) : (
                <button
                  type="button"
                  id="grv-btn-get-otp"
                  className="btn btn--primary btn--sm grv-otpbtn"
                  disabled={otpSending || cooldownLeft > 0}
                  onClick={handleRequestOtp}
                >
                  {otpSending
                    ? 'Sending...'
                    : cooldownLeft > 0
                      ? `Resend (${cooldownLeft}s)`
                      : config.otp.sendButtonLabel || 'Get OTP'}
                </button>
              )
            ) : null}
          </div>

          {config.otp.enabled && (otpRequested || otpFeedback) ? (
            <div className="grv-otpbox" aria-live="polite">
              {!otpLocked && otpRequested ? (
                <div className="grv-otpbox__entry">
                  <label htmlFor="grv-otp-input" className="grv-otpbox__lbl">
                    {config.otp.otpFieldLabel || 'Enter Email OTP'}
                  </label>
                  <div className="grv-otpbox__controls">
                    <input
                      id="grv-otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit OTP"
                      className="grv-control grv-otpbox__code"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleVerifyOtp()
                        }
                      }}
                    />
                    <button
                      type="button"
                      id="grv-btn-verify-otp"
                      className="btn btn--outline btn--sm"
                      disabled={otpVerifying || otpInput.length < 4}
                      onClick={() => handleVerifyOtp()}
                    >
                      {otpVerifying ? 'Verifying...' : config.otp.verifyButtonLabel || 'Verify OTP'}
                    </button>
                  </div>
                  {expiryLeftSec > 0 ? (
                    <p className="grv-help">Code expires in {formatTimer(expiryLeftSec)}</p>
                  ) : null}
                </div>
              ) : null}

              {devOtpPreview && !otpLocked ? (
                <p className="grv-otpbox__dev" data-testid="dev-otp-preview">
                  Local test mode (SMTP not configured) — Verification OTP: <strong>{devOtpPreview}</strong>
                </p>
              ) : null}

              {otpFeedback ? (
                <p className={`grv-otpbox__msg grv-otpbox__msg--${otpFeedback.kind}`}>{otpFeedback.text}</p>
              ) : null}
            </div>
          ) : null}
        </div>
      )
    }

    if (f.fieldType === 'searchable-select') {
      return (
        <SearchableDropdown
          id={id}
          name={f.key}
          options={opts}
          value={val}
          placeholder={f.placeholder}
          required={f.required}
          allowCustom={f.key === 'college'}
          hasError={Boolean(err)}
          onChange={(nextVal) => setField(f.key, nextVal)}
        />
      )
    }

    if (f.fieldType === 'select') {
      return (
        <select
          id={id}
          name={f.key}
          required={f.required}
          aria-invalid={err ? 'true' : undefined}
          className={`grv-control${err ? ' grv-control--err' : ''}`}
          value={val}
          onChange={(e) => setField(f.key, e.target.value)}
        >
          {f.key !== 'hasUpload' ? <option value="">{f.placeholder || '-- Select --'}</option> : null}
          {opts.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )
    }

    if (f.fieldType === 'textarea') {
      const words = countWords(val)
      const over = typeof f.maxWords === 'number' && f.maxWords > 0 && words > f.maxWords
      return (
        <>
          <textarea
            id={id}
            name={f.key}
            rows={f.key === 'address' ? 3 : 4}
            required={f.required}
            aria-invalid={err || over ? 'true' : undefined}
            className={`grv-control grv-textarea${err || over ? ' grv-control--err' : ''}`}
            placeholder={f.placeholder || ''}
            value={val}
            onChange={(e) => setField(f.key, e.target.value)}
          />
          {typeof f.maxWords === 'number' && f.maxWords > 0 ? (
            <div className={`grv-wordcount${over ? ' is-over' : ''}`}>
              {words} / {f.maxWords} words
            </div>
          ) : null}
        </>
      )
    }

    if (f.fieldType === 'file') {
      return (
        <div className="grv-filebox">
          <input
            id={id}
            name={f.key}
            type="file"
            accept={acceptExt}
            className="grv-filebox__input"
            onChange={(e) => {
              const file = e.target.files?.[0] || null
              setDocumentFile(file)
              setFieldErrors((prev) => {
                if (!prev[f.key]) return prev
                const c = { ...prev }
                delete c[f.key]
                return c
              })
            }}
          />
          {documentFile ? (
            <div className="grv-filebox__picked">
              <span>
                {documentFile.name} ({(documentFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
              <button
                type="button"
                className="textlink"
                onClick={() => setDocumentFile(null)}
              >
                Remove
              </button>
            </div>
          ) : null}
        </div>
      )
    }

    return (
      <input
        id={id}
        name={f.key}
        type={f.fieldType === 'tel' ? 'tel' : 'text'}
        required={f.required}
        aria-invalid={err ? 'true' : undefined}
        className={`grv-control${err ? ' grv-control--err' : ''}`}
        placeholder={f.placeholder || ''}
        value={val}
        onChange={(e) => setField(f.key, e.target.value)}
      />
    )
  }

  const hasSidebar = Boolean(showHelpLinks && config.helpLinks.length > 0)

  return (
    <div className={`grv-layout${hasSidebar ? ' grv-layout--split' : ''}`}>
      <div className="grv-main">
        {config.showTrackerTab ? (
          <div className="grv-tabs" role="tablist" aria-label="Grievance actions">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              className={`grv-tab${activeTab === 'register' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('register')}
            >
              {config.sectionHeading || 'Register a New Grievance'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'track'}
              className={`grv-tab${activeTab === 'track' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('track')}
            >
              {config.trackerHeading || 'Track Submitted Grievance'}
            </button>
          </div>
        ) : null}

        {activeTab === 'register' ? (
          <section className="grv-card" aria-labelledby="grv-form-heading">
            <div className="grv-card__head">
              <h2 id="grv-form-heading">{config.sectionHeading}</h2>
            </div>

            {submittedResult ? (
              <div className="grv-success" role="status" aria-live="polite">
                <h3>{submittedResult.heading}</h3>
                <p>{submittedResult.message}</p>
                <div className="grv-refbox">
                  <div>
                    <span className="grv-refbox__lbl">Grievance Reference Number</span>
                    <strong className="grv-refbox__num" data-testid="grievance-ref-number">
                      {submittedResult.referenceNumber}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(submittedResult.referenceNumber).catch(() => {})
                      setCopiedRef(true)
                      setTimeout(() => setCopiedRef(false), 2000)
                    }}
                  >
                    {copiedRef ? 'Copied' : 'Copy Reference'}
                  </button>
                </div>
                {submittedResult.categoryLabel ? (
                  <p className="grv-help">Category: {submittedResult.categoryLabel}</p>
                ) : null}
                <div className="grv-actions">
                  {config.showTrackerTab ? (
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => {
                        setTrackRef(submittedResult.referenceNumber)
                        setTrackEmail(submittedResult.email)
                        setTrackResult(null)
                        setActiveTab('track')
                      }}
                    >
                      Track Grievance Status
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setSubmittedResult(null)}
                  >
                    Submit Another Grievance
                  </button>
                </div>
              </div>
            ) : (
              <form className="grv-form" onSubmit={handleSubmit} noValidate>
                {config.infoBanner ? (
                  <div className="grv-notice" role="note">
                    {config.infoBanner}
                  </div>
                ) : null}

                {formError ? (
                  <div className="grv-alert grv-alert--error" role="alert">
                    {formError}
                  </div>
                ) : null}

                <input
                  type="text"
                  name="_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  className="sr"
                  aria-hidden="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />

                <div className="grv-grid">
                  {visibleFields.map((f) => {
                    const id = `grv-${f.key}`
                    const err = fieldErrors[f.key]
                    return (
                      <div
                        key={f.key}
                        className={`grv-field grv-field--${f.width === 'full' ? 'full' : 'half'}`}
                      >
                        <label htmlFor={id} className="grv-label">
                          {f.label}
                          {f.required ? (
                            <span className="grv-req" aria-hidden="true">
                              *
                            </span>
                          ) : null}
                        </label>
                        {renderControl(f)}
                        {f.helpText ? <p className="grv-help">{f.helpText}</p> : null}
                        {err ? <p className="grv-err">{err}</p> : null}
                      </div>
                    )
                  })}
                </div>

                {config.declarationText ? (
                  <div className="grv-declaration">
                    <label className="grv-declaration__lbl">
                      <input
                        id="grv-declaration"
                        type="checkbox"
                        checked={declarationAccepted}
                        required={config.requireDeclaration}
                        onChange={(e) => {
                          setDeclarationAccepted(e.target.checked)
                          setFormError('')
                        }}
                      />
                      <span>{config.declarationText}</span>
                    </label>
                  </div>
                ) : null}

                {config.otp.enabled && !verifiedToken ? (
                  <p className="grv-otp-reminder">
                    Verify your Email ID above using <strong>{config.otp.sendButtonLabel || 'Get OTP'}</strong> to enable grievance submission.
                  </p>
                ) : null}

                <div className="grv-actions">
                  <button
                    type="submit"
                    id="grv-btn-submit"
                    className="btn btn--primary"
                    disabled={submitting || (config.otp.enabled && !verifiedToken)}
                  >
                    {submitting ? 'Submitting...' : config.buttons.submitLabel || 'Submit Grievance'}
                  </button>
                  <button type="button" className="btn btn--outline" onClick={handleReset} disabled={submitting}>
                    {config.buttons.resetLabel || 'Cancel / Reset'}
                  </button>
                </div>
              </form>
            )}
          </section>
        ) : (
          <section className="grv-card" aria-labelledby="grv-track-heading">
            <div className="grv-card__head">
              <h2 id="grv-track-heading">{config.trackerHeading}</h2>
            </div>
            <div className="grv-form">
              {config.trackerIntro ? <p className="grv-intro">{config.trackerIntro}</p> : null}
              <form onSubmit={handleTrack} className="grv-grid">
                <div className="grv-field grv-field--half">
                  <label htmlFor="grv-track-ref" className="grv-label">
                    Reference Number <span className="grv-req">*</span>
                  </label>
                  <input
                    id="grv-track-ref"
                    type="text"
                    className="grv-control"
                    placeholder="e.g. DU-GRV-2026-0001-123"
                    value={trackRef}
                    onChange={(e) => setTrackRef(e.target.value)}
                  />
                </div>
                <div className="grv-field grv-field--half">
                  <label htmlFor="grv-track-email" className="grv-label">
                    Applicant Email ID <span className="grv-req">*</span>
                  </label>
                  <input
                    id="grv-track-email"
                    type="email"
                    className="grv-control"
                    placeholder="Email entered during submission"
                    value={trackEmail}
                    onChange={(e) => setTrackEmail(e.target.value)}
                  />
                </div>
                <div className="grv-field grv-field--full">
                  <button type="submit" className="btn btn--primary" disabled={tracking}>
                    {tracking ? 'Checking...' : 'Check Status'}
                  </button>
                </div>
              </form>

              {trackError ? (
                <div className="grv-alert grv-alert--error" role="alert">
                  {trackError}
                </div>
              ) : null}

              {trackResult ? (
                <div className="grv-track-card" aria-live="polite">
                  <div className="grv-track-card__top">
                    <div>
                      <span className="grv-refbox__lbl">Reference Number</span>
                      <strong>{trackResult.referenceNumber}</strong>
                    </div>
                    <span className={`grv-status grv-status--${trackResult.status}`}>
                      {trackResult.statusLabel}
                    </span>
                  </div>
                  <dl className="grv-track-dl">
                    <div>
                      <dt>Submitted</dt>
                      <dd>{new Date(trackResult.submittedAt).toLocaleString()}</dd>
                    </div>
                    {trackResult.memberTypeLabel ? (
                      <div>
                        <dt>Member Type</dt>
                        <dd>{trackResult.memberTypeLabel}</dd>
                      </div>
                    ) : null}
                    {trackResult.categoryLabel ? (
                      <div>
                        <dt>Category</dt>
                        <dd>{trackResult.categoryLabel}</dd>
                      </div>
                    ) : null}
                    {trackResult.organizationUnitName ? (
                      <div>
                        <dt>Unit / Department</dt>
                        <dd>{trackResult.organizationUnitName}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {trackResult.resolutionNotes ? (
                    <div className="grv-track-notes">
                      <h4>Official Remarks</h4>
                      <p>{trackResult.resolutionNotes}</p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        )}
      </div>

      {hasSidebar ? (
        <aside className="grv-side" aria-label="Grievance Redressal Guidelines & Helplines">
          <div className="grv-side__card">
            <h3>Official Guidelines &amp; Cells</h3>
            <p className="grv-side__sub">
              Statutory regulations, escalations, and University redressal bodies.
            </p>
            <ul className="grv-links">
              {config.helpLinks.map((lnk, idx) => {
                const ext = /^https?:/i.test(lnk.url)
                return (
                  <li key={idx}>
                    <a
                      href={lnk.url}
                      target={lnk.newTab || ext ? '_blank' : undefined}
                      rel={lnk.newTab || ext ? 'noopener noreferrer' : undefined}
                    >
                      <b>
                        {lnk.label}
                        {ext ? <ExtIcon /> : null}
                      </b>
                      {lnk.note ? <span>{lnk.note}</span> : null}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      ) : null}
    </div>
  )
}
