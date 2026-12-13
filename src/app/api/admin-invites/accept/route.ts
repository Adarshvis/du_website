import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'
import { verifyUserInviteToken } from '@/lib/adminInvites'

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`admin-invite:accept:${ip}`, 20, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const body = (await req.json().catch(() => null)) as {
      email?: string
      token?: string
      password?: string
      name?: string
      phone?: string
    } | null

    const password = String(body?.password || '')
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    const check = await verifyUserInviteToken({
      payload,
      email: body?.email || '',
      token: body?.token || '',
    })

    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 })
    }

    const nextName = String(body?.name ?? '').trim()
    const nextPhone = String(body?.phone ?? '').trim()

    await payload.update({
      collection: 'users',
      id: check.user.id,
      data: {
        password,
        ...(nextName ? { name: nextName } : {}),
        ...(nextPhone ? { phone: nextPhone } : {}),
        inviteStatus: 'active',
        inviteTokenHash: null,
        inviteExpiresAt: null,
        loginAttempts: 0,
        lockUntil: null,
      } as any,
      overrideAccess: true,
    })

    return NextResponse.json({
      ok: true,
      email: check.user.email,
      twoFactorEnabled: check.user.twoFactorEnabled !== false,
      message: 'Account activated and password set successfully. You can now sign in.',
    })
  } catch (err: any) {
    console.error('[admin-invites/accept] Error:', err)
    return NextResponse.json({ error: err?.message || 'Unable to activate invited account.' }, { status: 500 })
  }
}
