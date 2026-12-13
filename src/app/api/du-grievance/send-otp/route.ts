import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'
import { resolveDuGrievanceConfig } from '@/lib/du-grievance-defaults'
import {
  dispatchGrievanceOtpEmail,
  generateGrievanceOtpCode,
  issueGrievanceOtpChallenge,
} from '@/lib/du-grievance-otp'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as { email?: string } | null
    const email = String(body?.email || '').trim().toLowerCase()
    if (!EMAIL_RE.test(email) || email.length > 128) {
      return NextResponse.json({ error: 'Please enter a valid Email ID.' }, { status: 400 })
    }

    const ip = clientIpFromRequest(req)
    const ipLimit = checkRateLimit(`du-grv-otp:ip:${ip}`, 20, 15 * 60 * 1000)
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests from this network. Please retry in ${ipLimit.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const payload = await getPayload({ config: configPromise })
    const globalDoc = (await payload.findGlobal({
      slug: 'du-grievance-settings' as any,
      depth: 0,
      overrideAccess: true,
    }).catch(() => null)) as Record<string, any> | null

    const cfg = resolveDuGrievanceConfig(globalDoc)
    if (!cfg.otp.enabled) {
      return NextResponse.json({
        ok: true,
        otpRequired: false,
        message: 'Email OTP verification is currently disabled by administrator.',
      })
    }

    const cooldownSec = Math.max(0, cfg.otp.resendCooldownSeconds)
    if (cooldownSec > 0) {
      const cd = checkRateLimit(`du-grv-otp:cooldown:${email}`, 1, cooldownSec * 1000)
      if (!cd.allowed) {
        return NextResponse.json(
          {
            error: `Please wait ${cd.retryAfterSec}s before requesting another OTP.`,
            retryAfterSec: cd.retryAfterSec,
          },
          { status: 429 },
        )
      }
    }

    const emailBurst = checkRateLimit(`du-grv-otp:email:${email}`, 8, 30 * 60 * 1000)
    if (!emailBurst.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests for this email. Please wait ${emailBurst.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const otp = generateGrievanceOtpCode()
    const { challengeToken, expiresAt } = issueGrievanceOtpChallenge({
      payload,
      email,
      otp,
      expiryMinutes: cfg.otp.expiryMinutes,
    })

    const { deliveredVia } = await dispatchGrievanceOtpEmail({
      payload,
      email,
      otp,
      subject: cfg.otp.emailSubject,
      intro: cfg.otp.emailIntro,
      expiryMinutes: cfg.otp.expiryMinutes,
    })

    const allowDevPreview =
      deliveredVia === 'console' &&
      (process.env.NODE_ENV !== 'production' || process.env.DU_GRIEVANCE_DEV_OTP_PREVIEW === 'true')

    return NextResponse.json({
      ok: true,
      otpRequired: true,
      challengeToken,
      expiresAt,
      expiryMinutes: cfg.otp.expiryMinutes,
      cooldownSeconds: cooldownSec,
      deliveredVia,
      message:
        deliveredVia === 'smtp'
          ? `A 6-digit verification code has been sent to ${email}.`
          : `SMTP is not configured on this server; OTP generated for verification (${email}).`,
      ...(allowDevPreview ? { devOtpPreview: otp } : {}),
    })
  } catch (err: any) {
    console.error('[du-grievance/send-otp] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'Unable to send verification OTP.' },
      { status: 500 },
    )
  }
}
