import crypto from 'node:crypto'
import type { Payload, PayloadRequest } from 'payload'
import { sendSmtpMail } from './adminMessaging'
import {
  DEFAULT_INVITE_EMAIL_HEADING,
  DEFAULT_INVITE_EMAIL_INTRO,
  DEFAULT_INVITE_EMAIL_SUBJECT,
} from '../globals/AdminAccessSettings'
import { resolveEffectivePermissions } from './rbac'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function hashInviteToken(rawToken: string): string {
  return crypto.createHash('sha256').update(String(rawToken || '').trim()).digest('hex')
}

export function resolveAppBaseUrl(req?: Request | PayloadRequest | null): string {
  const configured = (process.env.NEXT_PUBLIC_SERVER_URL || process.env.SERVER_URL || '').trim().replace(/\/$/, '')
  if (configured) return configured
  if (req && 'headers' in req && req.headers) {
    const hdrs = req.headers as Headers
    const get = (k: string) => (typeof hdrs.get === 'function' ? hdrs.get(k) : (hdrs as any)[k]) || ''
    const host = String(get('x-forwarded-host') || get('host') || '').trim()
    const proto = String(get('x-forwarded-proto') || (host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https')).trim()
    if (host) return `${proto}://${host}`
  }
  return 'http://localhost:3000'
}

export function formatScopeSummary(userDoc: Record<string, any>): string {
  const perms = resolveEffectivePermissions(userDoc)
  if (perms.isSuperAdmin) return 'Unrestricted Super Administrator'
  const sc = perms.grievanceScope
  if (sc.mode === 'none') {
    const enabledMods = Object.entries(perms.modules)
      .filter(([, tier]) => tier !== 'none')
      .map(([k]) => k)
    return enabledMods.length ? `Modules: ${enabledMods.join(', ')}` : 'Scoped Portal Access'
  }
  if (sc.mode === 'all') return 'All Grievances'
  if (sc.mode === 'assigned_only') return 'Assigned Grievances Only'

  const parts: string[] = []
  if (sc.orgUnitCodes.length) parts.push(`${sc.orgUnitCodes.length} Dept/Unit(s)`)
  if (sc.categories.length) parts.push(`${sc.categories.length} Grievance Category(s)`)
  if (sc.categoryGroups.length) parts.push(`${sc.categoryGroups.length} Category Group(s)`)
  if (sc.colleges.length) parts.push(`${sc.colleges.length} College(s)`)
  if (sc.keywords.length) parts.push(`Keywords: ${sc.keywords.slice(0, 5).join(', ')}`)
  return parts.length ? parts.join(' | ') : 'Assigned & Configured Grievance Desk'
}

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_m, k) => vars[k] ?? '')
}

export async function issueAndSendUserInvite({
  payload,
  userId,
  req,
  baseUrl,
}: {
  payload: Payload
  userId: string | number
  req?: Request | PayloadRequest | null
  baseUrl?: string
}): Promise<{
  ok: true
  inviteUrl: string
  expiresAt: string
  deliveredVia: 'smtp' | 'console'
  devInvitePreview?: string
}> {
  const userDoc = (await payload.findByID({
    collection: 'users',
    id: userId,
    depth: 1,
    overrideAccess: true,
  })) as Record<string, any> | null

  if (!userDoc || !userDoc.email) {
    throw new Error('User record or email not found.')
  }

  const accessSettings = (await payload
    .findGlobal({ slug: 'admin-access-settings' as any, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, any> | null

  const expiryHours =
    typeof accessSettings?.inviteExpiryHours === 'number' && accessSettings.inviteExpiryHours > 0
      ? Math.min(720, Math.floor(accessSettings.inviteExpiryHours))
      : 72

  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashInviteToken(rawToken)
  const expiresAt = new Date(Date.now() + expiryHours * 3600 * 1000).toISOString()

  const nextStatus = userDoc.inviteStatus === 'active' ? 'active' : 'pending'

  await payload.update({
    collection: 'users',
    id: userDoc.id,
    data: {
      inviteStatus: nextStatus,
      inviteTokenHash: tokenHash,
      inviteExpiresAt: expiresAt,
      inviteSentAt: new Date().toISOString(),
    } as any,
    context: { skipAutoInvite: true },
    overrideAccess: true,
  })

  const root = baseUrl || resolveAppBaseUrl(req)
  const inviteUrl = `${root}/du-admin/accept-invite?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(String(userDoc.email))}`

  const roleName =
    (userDoc.assignedRole && typeof userDoc.assignedRole === 'object' ? userDoc.assignedRole.name : '') ||
    (String(userDoc.role || 'Staff').toUpperCase())
  const scopeSummary = formatScopeSummary({ ...userDoc, inviteStatus: 'active' })

  const vars: Record<string, string> = {
    name: String(userDoc.name || userDoc.email),
    email: String(userDoc.email),
    role: String(roleName),
    scopeSummary,
    expiryHours: String(expiryHours),
    inviteUrl,
  }

  const subject = interpolate(
    String(accessSettings?.inviteEmailSubject || DEFAULT_INVITE_EMAIL_SUBJECT),
    vars,
  )
  const heading = interpolate(
    String(accessSettings?.inviteEmailHeading || DEFAULT_INVITE_EMAIL_HEADING),
    vars,
  )
  const intro = interpolate(
    String(accessSettings?.inviteEmailIntro || DEFAULT_INVITE_EMAIL_INTRO),
    vars,
  )
  const buttonLabel = String(accessSettings?.inviteButtonLabel || 'Accept Invite & Set Credentials')
  const footerNote = String(
    accessSettings?.inviteEmailFooter ||
      'If you did not expect this invitation, please contact the University of Delhi CMS Administrator.',
  )

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e3dce8;border-radius:10px;background:#fff;">
      <div style="border-bottom:3px solid #652b7c;padding-bottom:12px;margin-bottom:18px;">
        <h2 style="margin:0;color:#51216a;font-size:19px;">${esc(heading)}</h2>
      </div>
      <div style="color:#222;font-size:14px;line-height:1.65;">${esc(intro).replace(/\n/g, '<br/>')}</div>
      <div style="margin:22px 0;text-align:center;">
        <a href="${esc(inviteUrl)}" style="display:inline-block;padding:12px 24px;background:#652b7c;color:#fff;text-decoration:none;font-weight:700;border-radius:999px;font-size:14px;">
          ${esc(buttonLabel)}
        </a>
      </div>
      <p style="font-size:12px;color:#655e6d;word-break:break-all;">Direct link: ${esc(inviteUrl)}</p>
      <hr style="border:0;border-top:1px solid #e3dce8;margin:18px 0;" />
      <p style="font-size:12px;color:#655e6d;margin:0;">${esc(footerNote)}</p>
    </div>
  `
  const text = `${heading}\n\n${intro}\n\nAccept invite: ${inviteUrl}\n\n${footerNote}`

  const delivery = await sendSmtpMail({
    payload,
    allowUnconfiguredConsoleFallback: true,
    message: { to: String(userDoc.email), subject, html, text },
  })

  if (delivery.deliveredVia === 'console') {
    payload.logger.info(`[admin-invites] Simulated invite email to ${userDoc.email} — Link: ${inviteUrl}`)
  }

  const allowPreview =
    delivery.deliveredVia === 'console' &&
    (process.env.NODE_ENV !== 'production' || process.env.DU_ADMIN_DEV_INVITE_PREVIEW === 'true')

  return {
    ok: true,
    inviteUrl,
    expiresAt,
    deliveredVia: delivery.deliveredVia,
    ...(allowPreview ? { devInvitePreview: inviteUrl } : {}),
  }
}

export async function verifyUserInviteToken({
  payload,
  email,
  token,
}: {
  payload: Payload
  email: string
  token: string
}): Promise<{ valid: true; user: Record<string, any> } | { valid: false; error: string }> {
  const normEmail = String(email || '').trim().toLowerCase()
  const rawToken = String(token || '').trim()
  if (!normEmail || !rawToken) {
    return { valid: false, error: 'Missing email or invite token.' }
  }

  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: normEmail } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const user = found.docs?.[0] as Record<string, any> | undefined
  if (!user || !user.inviteTokenHash) {
    return { valid: false, error: 'This invitation link is invalid or has already been used.' }
  }

  if (user.inviteStatus === 'suspended') {
    return { valid: false, error: 'This account has been suspended by an administrator.' }
  }

  const expectedHash = String(user.inviteTokenHash)
  const suppliedHash = hashInviteToken(rawToken)
  const bufA = Buffer.from(expectedHash)
  const bufB = Buffer.from(suppliedHash)
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { valid: false, error: 'Invalid invitation link. Please request a fresh invite.' }
  }

  if (!user.inviteExpiresAt || Date.now() > new Date(String(user.inviteExpiresAt)).getTime()) {
    return { valid: false, error: 'This invitation link has expired. Please ask your administrator to resend the invite.' }
  }

  return { valid: true, user }
}
