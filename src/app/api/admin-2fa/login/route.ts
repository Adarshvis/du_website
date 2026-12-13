import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { generatePayloadCookie, getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  checkRateLimit,
  clientIpFromRequest,
  dispatchAdminOtp,
  issueChallengeToken,
  maskEmail,
  maskPhone,
  sanitizeAdminUserResponse,
  type TwoFactorChannel,
} from '@/lib/adminTwoFactor'

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      email?: string
      password?: string
      preferredChannel?: TwoFactorChannel
    } | null

    const email = (body?.email || '').trim().toLowerCase()
    const password = body?.password || ''
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`admin-2fa:login:${ip}:${email}`, 15, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many sign-in attempts. Try again in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const payload = await getPayload({ config: configPromise })
    const checkContext: Record<string, any> = { admin2faCredentialCheck: true }

    let directLoginResult: Awaited<ReturnType<typeof payload.login>> | null = null
    try {
      directLoginResult = await payload.login({
        collection: 'users',
        data: { email, password },
        context: checkContext,
      })
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : ''
      if (!msg.includes('TWO_FACTOR_CREDENTIAL_CHECK_PASSED')) {
        const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 401
        const isLocked = status === 423 || /locked/i.test(msg)
        const errorMessage = isLocked
          ? 'Account is temporarily locked due to failed login attempts.'
          : status === 403 && msg
            ? msg
            : 'Invalid email or password.'
        return NextResponse.json(
          { error: errorMessage },
          { status: isLocked ? 423 : status === 403 ? 403 : 401 },
        )
      }
    }

    // User has 2-step verification explicitly disabled -> direct login
    if (directLoginResult?.token && directLoginResult.user) {
      const cookie = generatePayloadCookie({
        collectionAuthConfig: payload.collections.users.config.auth,
        cookiePrefix: payload.config.cookiePrefix,
        token: directLoginResult.token,
      })
      const res = NextResponse.json({
        requiresTwoFactor: false,
        user: sanitizeAdminUserResponse(directLoginResult.user as Record<string, any>),
        exp: directLoginResult.exp,
      })
      res.headers.append('Set-Cookie', cookie)
      return res
    }

    const userDoc = checkContext.admin2faVerifiedUser as Record<string, any> | undefined
    if (!userDoc?.id) {
      return NextResponse.json({ error: 'Authentication failed.' }, { status: 401 })
    }

    const challengeId = crypto.randomUUID()
    const challengeToken = issueChallengeToken(payload, userDoc.id, challengeId)
    const phone = String(userDoc.phone || '').trim()
    const channels = {
      email: maskEmail(String(userDoc.email || email)),
      phone: phone ? maskPhone(phone) : null,
    }

    // If user explicitly asked for a channel, or has no phone saved, send OTP immediately
    const requestedChannel: TwoFactorChannel | null =
      body?.preferredChannel === 'sms' && phone
        ? 'sms'
        : body?.preferredChannel === 'email' || !phone
          ? 'email'
          : null

    if (requestedChannel) {
      const sendLimit = checkRateLimit(`admin-2fa:send:${userDoc.id}`, 6, 15 * 60 * 1000)
      if (!sendLimit.allowed) {
        return NextResponse.json(
          { error: `Too many OTP requests. Please wait ${sendLimit.retryAfterSec}s.` },
          { status: 429 },
        )
      }

      try {
        const delivery = await dispatchAdminOtp({
          payload,
          user: userDoc,
          challengeId,
          channel: requestedChannel,
        })
        return NextResponse.json({
          requiresTwoFactor: true,
          step: 'verify',
          challengeToken,
          selectedChannel: requestedChannel,
          destination: delivery.destination,
          deliveredVia: delivery.deliveredVia,
          channels,
          expiresInSeconds: 600,
        })
      } catch (deliveryErr: any) {
        return NextResponse.json(
          { error: deliveryErr?.message || 'Unable to deliver verification code.' },
          { status: 502 },
        )
      }
    }

    // Phone number is configured on this user -> persist challengeId & let user pick Email vs Phone
    await payload.update({
      collection: 'users',
      id: userDoc.id,
      data: {
        twoFactorChallengeId: challengeId,
        twoFactorCodeHash: '',
        twoFactorExpiresAt: null,
        twoFactorAttempts: 0,
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      requiresTwoFactor: true,
      step: 'choose_channel',
      challengeToken,
      channels,
      expiresInSeconds: 600,
    })
  } catch (err) {
    console.error('[admin-2fa/login] Error:', err)
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 })
  }
}
