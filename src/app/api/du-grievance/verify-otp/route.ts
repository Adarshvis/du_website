import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'
import { resolveDuGrievanceConfig } from '@/lib/du-grievance-defaults'
import { verifyGrievanceOtpChallenge } from '@/lib/du-grievance-otp'

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`du-grv-verify:ip:${ip}`, 30, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const body = (await req.json().catch(() => null)) as {
      email?: string
      otp?: string
      challengeToken?: string
    } | null

    const email = String(body?.email || '').trim().toLowerCase()
    const otp = String(body?.otp || '').trim()
    const challengeToken = String(body?.challengeToken || '').trim()

    if (!email || !otp || !challengeToken) {
      return NextResponse.json({ error: 'Email, OTP code, and session token are required.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const result = verifyGrievanceOtpChallenge({ payload, email, otp, challengeToken })
    if (!result.valid || !result.verifiedToken) {
      return NextResponse.json({ verified: false, error: result.error || 'Invalid OTP.' }, { status: 400 })
    }

    const globalDoc = (await payload.findGlobal({
      slug: 'du-grievance-settings' as any,
      depth: 0,
      overrideAccess: true,
    }).catch(() => null)) as Record<string, any> | null
    const cfg = resolveDuGrievanceConfig(globalDoc)

    return NextResponse.json({
      ok: true,
      verified: true,
      verifiedToken: result.verifiedToken,
      message: cfg.otp.verifiedMessage,
    })
  } catch (err) {
    console.error('[du-grievance/verify-otp] Error:', err)
    return NextResponse.json({ error: 'Unable to verify OTP.' }, { status: 500 })
  }
}
