'use client'

import React, { useEffect, useState } from 'react'
import { useAuth, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { hasModuleAccess } from '@/lib/rbac'

const cardStyle: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 8,
  background: 'var(--theme-elevation-50)',
  padding: '14px 16px',
  marginBottom: 18,
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  fontSize: '0.875rem',
  borderRadius: 5,
  border: '1px solid var(--theme-elevation-250)',
  background: 'var(--theme-input-bg, var(--theme-bg))',
  color: 'var(--theme-text)',
  boxSizing: 'border-box',
}

/**
 * Shown above the `Users` collection list in `/du-admin/collections/users`, allowing admins to
 * invite an officer cleanly by Role + Department without manually inventing a password.
 */
export function UsersInviteBanner() {
  const { user } = useAuth()
  const canInvite = hasModuleAccess(user, 'usersAndRoles', 'manage')
  const [open, setOpen] = useState(false)
  const [roles, setRoles] = useState<{ id: string | number; name: string; slug: string }[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [departmentLabel, setDepartmentLabel] = useState('')
  const [assignedRoleId, setAssignedRoleId] = useState('')
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string; devUrl?: string } | null>(null)

  useEffect(() => {
    if (!open || roles.length > 0) return
    fetch('/api/admin-roles?limit=100&depth=0', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const docs = Array.isArray(d?.docs) ? d.docs : []
        setRoles(docs)
        const def =
          docs.find((r: any) => String(r.slug).includes('grievance')) || docs[0]
        if (def && !assignedRoleId) setAssignedRoleId(String(def.id))
      })
      .catch(() => {})
  }, [open, roles.length, assignedRoleId])

  if (!canInvite) return null

  const submitInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch('/api/admin-invites/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          email,
          phone,
          departmentLabel,
          assignedRoleId: assignedRoleId || undefined,
          twoFactorEnabled,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMsg({ ok: false, text: data?.error || 'Could not send invite.' })
        return
      }
      setMsg({
        ok: true,
        text: `Invite created and ${data.deliveredVia === 'smtp' ? 'emailed' : 'logged (SMTP unconfigured)'} to ${data.email}. Reload page to see the new user in the list.`,
        devUrl: data.devInvitePreview,
      })
      setName('')
      setEmail('')
      setPhone('')
      setDepartmentLabel('')
    } catch {
      setMsg({ ok: false, text: 'Network error while inviting officer.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <strong style={{ fontSize: '0.9375rem' }}>Invite Officer / Staff Member</strong>
          <p style={{ margin: '2px 0 0', fontSize: '0.8125rem', color: 'var(--theme-elevation-600)' }}>
            Send a configurable invitation email so the officer can create their own login credentials and manage assigned grievances.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={{
            padding: '8px 14px',
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-300)',
            background: open ? 'transparent' : 'var(--theme-elevation-900)',
            color: open ? 'var(--theme-text)' : 'var(--theme-elevation-50)',
            fontWeight: 600,
            fontSize: '0.8125rem',
            cursor: 'pointer',
          }}
        >
          {open ? 'Close Invite Form' : '+ Invite Officer via Email'}
        </button>
      </div>

      {open ? (
        <form onSubmit={submitInvite} style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Full Name *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} placeholder="e.g. Dr. Ramesh Verma" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Email Address *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} placeholder="officer@du.ac.in" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Assigned Role</label>
            <select value={assignedRoleId} onChange={(e) => setAssignedRoleId(e.target.value)} style={inputStyle}>
              <option value="">Select Role...</option>
              {roles.map((r) => (
                <option key={String(r.id)} value={String(r.id)}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Department / Cell Label</label>
            <input type="text" value={departmentLabel} onChange={(e) => setDepartmentLabel(e.target.value)} style={inputStyle} placeholder="e.g. Exam Branch" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>Mobile (SMS OTP optional)</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} placeholder="+919876543210" />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', cursor: 'pointer', paddingBottom: 8 }}>
              <input type="checkbox" checked={twoFactorEnabled} onChange={(e) => setTwoFactorEnabled(e.target.checked)} />
              Require 2FA OTP
            </label>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 4 }}>
            <button
              type="submit"
              disabled={busy}
              style={{
                padding: '8px 16px',
                borderRadius: 6,
                border: 0,
                background: 'var(--theme-elevation-900)',
                color: 'var(--theme-elevation-50)',
                fontWeight: 600,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              {busy ? 'Sending Invite...' : 'Create User & Send Invite Email'}
            </button>
            <span style={{ fontSize: '0.75rem', color: 'var(--theme-elevation-500)' }}>
              For department/category overrides per user, open the user row after creation.
            </span>
          </div>
        </form>
      ) : null}

      {msg ? (
        <div
          style={{
            marginTop: 12,
            padding: '8px 12px',
            borderRadius: 6,
            fontSize: '0.8125rem',
            background: msg.ok ? 'rgba(22, 163, 74, 0.14)' : 'rgba(220, 38, 38, 0.14)',
            color: 'var(--theme-text)',
          }}
        >
          <div>{msg.text}</div>
          {msg.devUrl ? (
            <div style={{ marginTop: 6, wordBreak: 'break-all' }}>
              <strong>Local invite link:</strong> <a href={msg.devUrl}>{msg.devUrl}</a>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/**
 * Rendered inside individual `Users` edit views to send/resend the configurable invitation email.
 */
export function UserInviteFieldPanel() {
  const { id } = useDocumentInfo()
  const { user } = useAuth()
  const inviteStatus = useFormFields(([fields]) => fields?.inviteStatus?.value as string | undefined)
  const inviteSentAt = useFormFields(([fields]) => fields?.inviteSentAt?.value as string | undefined)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string; devUrl?: string } | null>(null)

  if (!id || !hasModuleAccess(user, 'usersAndRoles', 'manage')) return null

  const resend = async () => {
    setBusy(true)
    setStatus(null)
    try {
      const res = await fetch('/api/admin-invites/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus({ ok: false, text: data?.error || 'Could not send invite email.' })
        return
      }
      setStatus({
        ok: true,
        text: `Invite email ${data.deliveredVia === 'smtp' ? 'dispatched via SMTP' : 'generated (SMTP unconfigured)'}. Expires ${new Date(data.expiresAt).toLocaleString()}.`,
        devUrl: data.devInvitePreview,
      })
    } catch {
      setStatus({ ok: false, text: 'Network error sending invite.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Onboarding &amp; Invite Status:{' '}
            <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', padding: '2px 8px', borderRadius: 999, background: 'var(--theme-elevation-150)' }}>
              {inviteStatus || 'active'}
            </span>
          </div>
          {inviteSentAt ? (
            <div style={{ fontSize: '0.75rem', color: 'var(--theme-elevation-500)', marginTop: 4 }}>
              Last invite sent: {new Date(inviteSentAt).toLocaleString()}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={resend}
          style={{
            padding: '7px 14px',
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-300)',
            background: 'var(--theme-elevation-900)',
            color: 'var(--theme-elevation-50)',
            fontWeight: 600,
            fontSize: '0.8125rem',
            cursor: 'pointer',
          }}
        >
          {busy ? 'Sending...' : 'Send / Resend Invite Email'}
        </button>
      </div>

      {status ? (
        <div
          style={{
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 6,
            fontSize: '0.8125rem',
            background: status.ok ? 'rgba(22, 163, 74, 0.14)' : 'rgba(220, 38, 38, 0.14)',
          }}
        >
          <div>{status.text}</div>
          {status.devUrl ? (
            <div style={{ marginTop: 4, wordBreak: 'break-all' }}>
              <strong>Invite URL:</strong> <a href={status.devUrl}>{status.devUrl}</a>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
