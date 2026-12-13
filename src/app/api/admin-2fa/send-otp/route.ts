import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  checkRateLimit,
  dispatchAdminOtp,
  verifyChallengeToken,
  type TwoFactorChannel,
} from '@/lib/adminTwoFactor'

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      challengeToken?: string
      channel?: TwoFactorChannel
    } | null

    const challengeToken = body?.challengeToken || ''
    const channel: TwoFactorChannel = body?.channel === 'sms' ? 'sms' : 'email'
    if (!challengeToken) {
      return NextResponse.json({ error: 'Verification session missing. Please sign in again.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const claims = verifyChallengeToken(payload, challengeToken)
    if (!claims) {
      return NextResponse.json({ error: 'Verification session expired. Please sign in again.' }, { status: 401 })
    }

    const sendLimit = checkRateLimit(`admin-2fa:send:${claims.uid}`, 6, 15 * 60 * 1000)
    if (!sendLimit.allowed) {
      return NextResponse.json(
        { error: `Too many OTP requests. Please try again in ${sendLimit.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const userDoc = (await payload.findByID({
      collection: 'users',
      id: claims.uid,
      depth: 0,
      overrideAccess: true,
    })) as Record<string, any> | null

    if (!userDoc || String(userDoc.twoFactorChallengeId || '') !== claims.chId) {
      return NextResponse.json({ error: 'Verification session expired. Please sign in again.' }, { status: 401 })
    }

    if (channel === 'sms' && !String(userDoc.phone || '').trim()) {
      return NextResponse.json(
        { error: 'No phone number is configured on your admin profile. Please choose Email.' },
        { status: 400 },
      )
    }

    try {
      const delivery = await dispatchAdminOtp({
        payload,
        user: userDoc,
        challengeId: claims.chId,
        channel,
      })

      return NextResponse.json({
        ok: true,
        step: 'verify',
        selectedChannel: channel,
        destination: delivery.destination,
        deliveredVia: delivery.deliveredVia,
        expiresInSeconds: 600,
      })
    } catch (deliveryErr: any) {
      return NextResponse.json(
        { error: deliveryErr?.message || 'Unable to send OTP verification code.' },
        { status: 502 },
      )
    }
  } catch (err) {
    console.error('[admin-2fa/send-otp] Error:', err)
    return NextResponse.json({ error: 'Unable to send OTP.' }, { status: 500 })
  }
}
