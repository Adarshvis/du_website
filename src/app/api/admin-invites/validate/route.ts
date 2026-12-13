import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'
import { verifyUserInviteToken } from '@/lib/adminInvites'

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`admin-invite:validate:${ip}`, 30, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const body = (await req.json().catch(() => null)) as { email?: string; token?: string } | null
    const payload = await getPayload({ config: configPromise })
    const check = await verifyUserInviteToken({
      payload,
      email: body?.email || '',
      token: body?.token || '',
    })

    if (!check.valid) {
      return NextResponse.json({ valid: false, error: check.error }, { status: 400 })
    }

    const u = check.user
    const roleName =
      (u.assignedRole && typeof u.assignedRole === 'object' ? u.assignedRole.name : '') ||
      String(u.role || 'Officer')

    return NextResponse.json({
      valid: true,
      profile: {
        email: u.email,
        name: u.name || '',
        phone: u.phone || '',
        roleName,
        departmentLabel: u.departmentLabel || '',
        twoFactorEnabled: u.twoFactorEnabled !== false,
        expiresAt: u.inviteExpiresAt,
      },
    })
  } catch (err) {
    console.error('[admin-invites/validate] Error:', err)
    return NextResponse.json({ valid: false, error: 'Unable to verify invite link.' }, { status: 500 })
  }
}
