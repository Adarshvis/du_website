import crypto from 'node:crypto'
import type { Payload } from 'payload'
import { sendSmtpMail } from './adminMessaging'

const CHALLENGE_PREFIX = 'du-grv-otp-v1'
const VERIFIED_PREFIX = 'du-grv-verified-v1'

interface GrievanceOtpClaims {
  email: string
  hash: string
  iat: number
  exp: number
}

interface VerifiedEmailClaims {
  email: string
  iat: number
  exp: number
}

function getSecret(payload?: Payload): string {
  const secret = payload?.secret || process.env.PAYLOAD_SECRET
  if (!secret) throw new Error('PAYLOAD_SECRET is required for grievance OTP verification.')
  return secret
}

function sign(prefix: string, encoded: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${prefix}:${encoded}`).digest('base64url')
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function hashOtpCode(email: string, otp: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`${email.trim().toLowerCase()}:${otp.trim()}`)
    .digest('hex')
}

export function generateGrievanceOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000))
}

export function issueGrievanceOtpChallenge({
  payload,
  email,
  otp,
  expiryMinutes,
}: {
  payload: Payload
  email: string
  otp: string
  expiryMinutes: number
}): { challengeToken: string; expiresAt: number } {
  const secret = getSecret(payload)
  const normEmail = email.trim().toLowerCase()
  const now = Date.now()
  const exp = now + Math.max(1, expiryMinutes) * 60 * 1000
  const claims: GrievanceOtpClaims = {
    email: normEmail,
    hash: hashOtpCode(normEmail, otp, secret),
    iat: now,
    exp,
  }
  const encoded = Buffer.from(JSON.stringify(claims)).toString('base64url')
  const sig = sign(CHALLENGE_PREFIX, encoded, secret)
  return { challengeToken: `${encoded}.${sig}`, expiresAt: exp }
}

export function verifyGrievanceOtpChallenge({
  payload,
  email,
  otp,
  challengeToken,
}: {
  payload: Payload
  email: string
  otp: string
  challengeToken: string
}): { valid: boolean; verifiedToken?: string; error?: string } {
  const secret = getSecret(payload)
  const normEmail = email.trim().toLowerCase()
  const cleanOtp = otp.trim()
  if (!cleanOtp || !challengeToken) {
    return { valid: false, error: 'Please enter the 6-digit verification code.' }
  }

  const parts = String(challengeToken).split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, error: 'Invalid OTP session. Please request a new OTP.' }
  }

  const [encoded, sig] = parts
  const expectedSig = sign(CHALLENGE_PREFIX, encoded, secret)
  if (!safeEqual(sig, expectedSig)) {
    return { valid: false, error: 'Invalid OTP session signature. Please request a new OTP.' }
  }

  let claims: GrievanceOtpClaims
  try {
    claims = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
  } catch {
    return { valid: false, error: 'Malformed OTP session. Please request a new OTP.' }
  }

  if (!claims || claims.email !== normEmail) {
    return { valid: false, error: 'Email address changed. Please request a new OTP for this email.' }
  }

  if (Date.now() > claims.exp) {
    return { valid: false, error: 'OTP has expired. Please request a new verification code.' }
  }

  const submittedHash = hashOtpCode(normEmail, cleanOtp, secret)
  if (!safeEqual(submittedHash, claims.hash)) {
    return { valid: false, error: 'Incorrect OTP. Please double-check the 6-digit code sent to your email.' }
  }

  // Issue verified-email proof valid for 30 minutes so applicant can finish filing without rush
  const now = Date.now()
  const verifiedClaims: VerifiedEmailClaims = {
    email: normEmail,
    iat: now,
    exp: now + 30 * 60 * 1000,
  }
  const vEncoded = Buffer.from(JSON.stringify(verifiedClaims)).toString('base64url')
  const vSig = sign(VERIFIED_PREFIX, vEncoded, secret)
  return { valid: true, verifiedToken: `${vEncoded}.${vSig}` }
}

export function verifyGrievanceEmailProof({
  payload,
  email,
  verifiedToken,
}: {
  payload: Payload
  email: string
  verifiedToken: string
}): boolean {
  if (!email || !verifiedToken) return false
  const secret = getSecret(payload)
  const parts = String(verifiedToken).split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false
  const [encoded, sig] = parts
  const expectedSig = sign(VERIFIED_PREFIX, encoded, secret)
  if (!safeEqual(sig, expectedSig)) return false
  try {
    const claims = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as VerifiedEmailClaims
    return Boolean(claims && claims.email === email.trim().toLowerCase() && Date.now() <= claims.exp)
  } catch {
    return false
  }
}

export async function dispatchGrievanceOtpEmail({
  payload,
  email,
  otp,
  subject,
  intro,
  expiryMinutes,
}: {
  payload: Payload
  email: string
  otp: string
  subject: string
  intro: string
  expiryMinutes: number
}): Promise<{ deliveredVia: 'smtp' | 'console' }> {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e3dce8;border-radius:10px;">
      <div style="border-bottom:3px solid #652b7c;padding-bottom:12px;margin-bottom:18px;">
        <h2 style="margin:0;color:#51216a;font-size:18px;">University of Delhi — Grievance Redressal Portal</h2>
      </div>
      <p style="color:#333;font-size:14px;line-height:1.6;">${esc(intro)}</p>
      <div style="margin:20px 0;padding:16px;background:#f7f2fa;border:1px solid #dcc5e9;border-radius:8px;text-align:center;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#652b7c;margin-bottom:6px;">One-Time Verification Code</div>
        <div style="font-size:30px;font-weight:700;letter-spacing:0.25em;color:#291036;">${esc(otp)}</div>
      </div>
      <p style="color:#655e6d;font-size:13px;">This code is valid for <strong>${expiryMinutes} minutes</strong>. If you did not initiate this request, you can safely ignore this message.</p>
    </div>
  `
  const text = `${intro}\n\nYour One-Time Password (OTP): ${otp}\nValid for ${expiryMinutes} minutes.\n\nUniversity of Delhi — Grievance Redressal Portal`

  const delivery = await sendSmtpMail({
    payload,
    allowUnconfiguredConsoleFallback: true,
    message: { to: email, subject, html, text },
  })

  if (delivery.deliveredVia === 'console') {
    payload.logger.info(`[du-grievance:otp] Simulated email to ${email} — OTP: ${otp}`)
  }

  return { deliveredVia: delivery.deliveredVia }
}
