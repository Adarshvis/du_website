import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  MAX_OTP_ATTEMPTS,
  checkRateLimit,
  clearPendingTwoFactorState,
  hashOtpCode,
  issueAdminPayloadSession,
  verifyChallengeToken,
  verifyOtpHash,
} from '@/lib/adminTwoFactor'

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      challengeToken?: string
      code?: string
    } | null

    const challengeToken = body?.challengeToken || ''
    const code = String(body?.code || '').replace(/\D/g, '')

    if (!challengeToken || code.length !== 6) {
      return NextResponse.json({ error: 'Please enter the 6-digit verification code.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const claims = verifyChallengeToken(payload, challengeToken)
    if (!claims) {
      return NextResponse.json({ error: 'Verification session expired. Please sign in again.' }, { status: 401 })
    }

    const rate = checkRateLimit(`admin-2fa:verify:${claims.uid}`, 10, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Please wait ${rate.retryAfterSec}s.` },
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

    const storedHash = String(userDoc.twoFactorCodeHash || '')
    const expiresAt = userDoc.twoFactorExpiresAt ? new Date(userDoc.twoFactorExpiresAt) : null
    if (!storedHash || !expiresAt) {
      return NextResponse.json({ error: 'No active OTP code found. Please request a new code.' }, { status: 400 })
    }

    if (Date.now() > expiresAt.getTime()) {
      await clearPendingTwoFactorState(payload, userDoc.id)
      return NextResponse.json({ error: 'Verification code expired. Please sign in again.' }, { status: 401 })
    }

    const candidateHash = hashOtpCode(payload, userDoc.id, claims.chId, code)
    if (!verifyOtpHash(storedHash, candidateHash)) {
      const nextAttempts = Number(userDoc.twoFactorAttempts || 0) + 1
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await clearPendingTwoFactorState(payload, userDoc.id)
        return NextResponse.json(
          { error: 'Maximum verification attempts exceeded. Please sign in again.' },
          { status: 401 },
        )
      }
      await payload.update({
        collection: 'users',
        id: userDoc.id,
        data: { twoFactorAttempts: nextAttempts },
        overrideAccess: true,
      })
      const remaining = MAX_OTP_ATTEMPTS - nextAttempts
      return NextResponse.json(
        { error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.` },
        { status: 401 },
      )
    }

    const session = await issueAdminPayloadSession({ payload, userDoc })
    const res = NextResponse.json({
      ok: true,
      user: session.user,
      exp: session.exp,
    })
    res.headers.append('Set-Cookie', session.cookie)
    return res
  } catch (err) {
    console.error('[admin-2fa/verify-otp] Error:', err)
    return NextResponse.json({ error: 'Unable to verify OTP right now.' }, { status: 500 })
  }
}
