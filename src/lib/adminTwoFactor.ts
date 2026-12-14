import crypto from 'node:crypto'
import { generatePayloadCookie, getFieldsToSign, type Payload } from 'payload'
import { isSmtpConfigured, resolveMessagingConfig, sendAdminSms, sendSmtpMail } from './adminMessaging'

export type TwoFactorChannel = 'email' | 'sms'

export interface ChallengeClaims {
  uid: string
  chId: string
  iat: number
  exp: number
}

const CHALLENGE_TTL_MS = 10 * 60 * 1000
const OTP_TTL_MS = 10 * 60 * 1000
const MAX_OTP_ATTEMPTS = 5
const JWT_AUTH_VERSION = 1

type RateEntry = { count: number; resetAt: number }
const rateBuckets = new Map<string, RateEntry>()
const MAX_RATE_BUCKETS = 10_000

export function checkRateLimit(bucketKey: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const existing = rateBuckets.get(bucketKey)
  if (!existing || now >= existing.resetAt) {
    if (rateBuckets.size >= MAX_RATE_BUCKETS) {
      for (const [k, v] of rateBuckets) {
        if (now >= v.resetAt) rateBuckets.delete(k)
        if (rateBuckets.size < MAX_RATE_BUCKETS) break
      }
      if (rateBuckets.size >= MAX_RATE_BUCKETS) rateBuckets.clear()
    }
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSec: 0 }
  }
  existing.count += 1
  if (existing.count > limit) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) }
  }
  return { allowed: true, retryAfterSec: 0 }
}

export function clientIpFromRequest(req: Request): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  )
}

export function maskEmail(email: string): string {
  const [local = '', domain = ''] = String(email).split('@')
  if (!domain) return '***'
  if (local.length <= 2) return `${local[0] || '*'}*@${domain}`
  return `${local[0]}${'*'.repeat(Math.min(4, Math.max(2, local.length - 2)))}${local[local.length - 1]}@${domain}`
}

export function maskPhone(phone: string): string {
  const clean = String(phone).trim()
  if (clean.length <= 4) return '****'
  const keepPrefix = clean.startsWith('+') && clean.length >= 8 ? clean.slice(0, 3) : ''
  const tail = clean.slice(-4)
  return `${keepPrefix}${'•'.repeat(Math.max(4, clean.length - keepPrefix.length - 4))}${tail}`
}

function getSigningSecret(payload: Payload): string {
  const secret = payload.secret || process.env.PAYLOAD_SECRET
  if (!secret) {
    throw new Error('PAYLOAD_SECRET must be set for admin two-step verification.')
  }
  return secret
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url')
}

export function issueChallengeToken(payload: Payload, userId: number | string, challengeId: string): string {
  const now = Date.now()
  const claims: ChallengeClaims = {
    uid: String(userId),
    chId: challengeId,
    iat: now,
    exp: now + CHALLENGE_TTL_MS,
  }
  const encoded = toBase64Url(JSON.stringify(claims))
  const sig = crypto
    .createHmac('sha256', getSigningSecret(payload))
    .update(`admin-2fa-challenge:${encoded}`)
    .digest('base64url')
  return `${encoded}.${sig}`
}

export function verifyChallengeToken(payload: Payload, token: string): ChallengeClaims | null {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  if (!encoded || !sig) return null

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret(payload))
      .update(`admin-2fa-challenge:${encoded}`)
      .digest('base64url')
    const a = Buffer.from(sig, 'utf8')
    const b = Buffer.from(expectedSig, 'utf8')
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ChallengeClaims
    if (!parsed?.uid || !parsed?.chId || typeof parsed.exp !== 'number') return null
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
}

export function hashOtpCode(payload: Payload, userId: number | string, challengeId: string, otp: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret(payload))
    .update(`${String(userId)}:${challengeId}:${otp}`)
    .digest('hex')
}

export function verifyOtpHash(expectedHex: string, candidateHex: string): boolean {
  if (!expectedHex || !candidateHex) return false
  const a = Buffer.from(expectedHex, 'utf8')
  const b = Buffer.from(candidateHex, 'utf8')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function dispatchAdminOtp({
  payload,
  user,
  challengeId,
  channel,
}: {
  payload: Payload
  user: Record<string, any>
  challengeId: string
  channel: TwoFactorChannel
}): Promise<{ deliveredVia: 'smtp' | 'console' | 'twilio' | 'webhook'; destination: string }> {
  const otp = generateOtpCode()
  const codeHash = hashOtpCode(payload, user.id, challengeId, otp)
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString()

  if (channel === 'sms') {
    const phone = String(user.phone || '').trim()
    if (!phone) {
      throw new Error('No phone number is saved on this account. Please verify via Email instead.')
    }

    await payload.update({
      collection: 'users',
      id: user.id,
      data: {
        twoFactorCodeHash: codeHash,
        twoFactorExpiresAt: expiresAt,
        twoFactorChannel: 'sms',
        twoFactorAttempts: 0,
        twoFactorChallengeId: challengeId,
      },
      overrideAccess: true,
    })

    try {
      const smsMsg = `University of Delhi Admin CMS verification code: ${otp}. Valid for 10 minutes. Do not share this code.`
      const smsRes = await sendAdminSms({
        payload,
        to: phone,
        otp,
        message: smsMsg,
      })
      return { deliveredVia: smsRes.deliveredVia, destination: maskPhone(phone) }
    } catch (err) {
      await clearPendingTwoFactorState(payload, user.id).catch(() => {})
      throw err
    }
  }

  // Email via SMTP
  const email = String(user.email || '').trim()
  if (!email) {
    throw new Error('Account has no email address configured.')
  }

  await payload.update({
    collection: 'users',
    id: user.id,
    data: {
      twoFactorCodeHash: codeHash,
      twoFactorExpiresAt: expiresAt,
      twoFactorChannel: 'email',
      twoFactorAttempts: 0,
      twoFactorChallengeId: challengeId,
    },
    overrideAccess: true,
  })

  const { smtp } = await resolveMessagingConfig(payload)
  const allowConsoleFallback =
    !isSmtpConfigured(smtp) &&
    (process.env.NODE_ENV !== 'production' || process.env.SMTP_DEV_CONSOLE === 'true')

  const displayName = escapeHtml(String(user.name || user.email || 'Admin'))
  try {
    const emailRes = await sendSmtpMail({
      payload,
      allowUnconfiguredConsoleFallback: allowConsoleFallback,
      message: {
        to: email,
        subject: 'Your DU Admin CMS Verification Code (OTP)',
        text: `Hello ${user.name || user.email},\n\nYour University of Delhi Admin CMS verification code is: ${otp}\n\nThis code is valid for 10 minutes.\nIf you did not initiate this sign-in, please secure your account immediately.`,
        html: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111827; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px;">
          <h2 style="margin: 0 0 12px; font-size: 20px; color: #111827;">Admin Two-Step Verification</h2>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">Hello <strong>${displayName}</strong>,</p>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #374151;">Use the verification code below to complete your sign-in to the University of Delhi CMS Admin Panel:</p>
          <div style="text-align: center; margin: 24px 0; padding: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px;">
            <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0f172a;">${otp}</span>
          </div>
          <p style="margin: 0 0 8px; font-size: 13px; color: #4b5563;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="margin: 0; font-size: 12px; color: #6b7280;">If you did not request this sign-in, someone may have your password — please change it immediately.</p>
        </div>`,
      },
    })
    if (emailRes.deliveredVia === 'console') {
      payload.logger.info(`[admin-2fa][DEV EMAIL OTP] To: ${email} | Code: ${otp}`)
    }
    return { deliveredVia: emailRes.deliveredVia, destination: maskEmail(email) }
  } catch (err) {
    await clearPendingTwoFactorState(payload, user.id).catch(() => {})
    throw err
  }
}

export async function clearPendingTwoFactorState(payload: Payload, userId: number | string): Promise<void> {
  await payload.update({
    collection: 'users',
    id: userId,
    data: {
      twoFactorCodeHash: '',
      twoFactorExpiresAt: null,
      twoFactorChannel: '',
      twoFactorAttempts: 0,
      twoFactorChallengeId: '',
    },
    overrideAccess: true,
  })
}

export function sanitizeAdminUserResponse(user: Record<string, any>): Record<string, any> {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    role: user.role ?? null,
    phone: user.phone ?? null,
    twoFactorEnabled: user.twoFactorEnabled !== false,
    collection: 'users',
  }
}

function signPayloadJwt(fieldsToSign: Record<string, any>, secret: string, tokenExpirationSec: number): { token: string; exp: number } {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + tokenExpirationSec
  const headerB64 = toBase64Url(
    JSON.stringify({
      alg: 'HS256',
      authVersion: JWT_AUTH_VERSION,
      typ: 'JWT',
    }),
  )
  const bodyB64 = toBase64Url(
    JSON.stringify({
      ...fieldsToSign,
      iat,
      exp,
    }),
  )
  const signature = crypto
    .createHmac('sha256', Buffer.from(secret, 'utf8'))
    .update(`${headerB64}.${bodyB64}`)
    .digest('base64url')
  return { token: `${headerB64}.${bodyB64}.${signature}`, exp }
}

/**
 * Issues a genuine Payload auth session, signed JWT (`JWT_AUTH_VERSION = 1`), and HttpOnly cookie
 * matching Payload 3's internal `loginOperation` format so SSR routes and REST APIs recognize the user.
 */
export async function issueAdminPayloadSession({
  payload,
  userDoc,
}: {
  payload: Payload
  userDoc: Record<string, any>
}): Promise<{ token: string; exp: number; cookie: string; user: Record<string, any> }> {
  const collection = payload.collections.users
  const collectionConfig = collection.config
  const authConfig = collectionConfig.auth
  const now = new Date()
  const tokenExpirationSec = authConfig.tokenExpiration || 7200
  const expiresAt = new Date(now.getTime() + tokenExpirationSec * 1000)

  const rawUserDoc = (await payload.db.findOne({
    collection: 'users',
    where: { id: { equals: userDoc.id } },
  })) as Record<string, any> | null

  if (!rawUserDoc) {
    throw new Error('User record no longer exists.')
  }

  let sid: string | undefined
  let nextSessions = Array.isArray(rawUserDoc.sessions)
    ? rawUserDoc.sessions.filter((s: any) => s?.expiresAt && new Date(s.expiresAt) > now)
    : []

  if (authConfig.useSessions) {
    sid = crypto.randomUUID()
    nextSessions = [...nextSessions, { id: sid, createdAt: now, expiresAt }]
  }

  await payload.db.updateOne({
    collection: 'users',
    id: rawUserDoc.id,
    data: {
      ...rawUserDoc,
      ...(authConfig.useSessions ? { sessions: nextSessions } : {}),
      twoFactorCodeHash: '',
      twoFactorExpiresAt: null,
      twoFactorChannel: '',
      twoFactorAttempts: 0,
      twoFactorChallengeId: '',
      loginAttempts: 0,
      lockUntil: null,
      updatedAt: null,
    },
    returning: false,
  })

  const userForToken: Record<string, any> = {
    ...rawUserDoc,
    ...(authConfig.useSessions ? { sessions: nextSessions } : {}),
    collection: 'users',
    _strategy: 'local-jwt',
  }

  const fieldsToSign = getFieldsToSign({
    collectionConfig,
    email: String(userDoc.email || ''),
    ...(sid ? { sid } : {}),
    user: userForToken as any,
  })

  const { token, exp } = signPayloadJwt(fieldsToSign, payload.secret, tokenExpirationSec)
  const cookie = generatePayloadCookie({
    collectionAuthConfig: authConfig,
    cookiePrefix: payload.config.cookiePrefix,
    token,
  })

  return {
    token,
    exp,
    cookie,
    user: sanitizeAdminUserResponse(userDoc),
  }
}

export { MAX_OTP_ATTEMPTS }
