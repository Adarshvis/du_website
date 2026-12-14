import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      email?: string
      password?: string
      firstName?: string
      lastName?: string
      company?: string
      phone?: string
      _hp?: string
      _t?: number
    } | null

    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
    }

    if (typeof body._hp === 'string' && body._hp.trim().length > 0) {
      return NextResponse.json({ error: 'Registration rejected.' }, { status: 400 })
    }

    if (typeof body._t === 'number' && Date.now() - body._t < 1000) {
      return NextResponse.json({ error: 'Please wait a moment before submitting.' }, { status: 400 })
    }

    const email = (body.email || '').trim().toLowerCase()
    const password = body.password || ''
    const firstName = (body.firstName || '').trim()
    const lastName = (body.lastName || '').trim()
    const company = (body.company || '').trim()
    const phone = (body.phone || '').trim()

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }
    if (!firstName || !lastName || !company) {
      return NextResponse.json({ error: 'First name, last name, and organization are required.' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })

    const existing = await payload.find({
      collection: 'support-clients' as any,
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      return NextResponse.json({ error: 'An account already exists with this email.' }, { status: 409 })
    }

    await payload.create({
      collection: 'support-clients' as any,
      data: {
        email,
        password,
        firstName,
        lastName,
        company,
        ...(phone ? { phone } : {}),
      } as any,
      overrideAccess: true,
    })

    const loginResult = await payload.login({
      collection: 'support-clients' as any,
      data: { email, password },
    })

    await payload
      .create({
        collection: 'auth-logs' as any,
        data: {
          email,
          success: true,
          action: 'register',
          ipAddress: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown',
          userAgent: (req.headers.get('user-agent') || '').slice(0, 256),
        } as any,
        overrideAccess: true,
      })
      .catch(() => {})

    const res = NextResponse.json({
      message: 'Account created successfully.',
      user: loginResult.user,
    })

    if (loginResult.token) {
      res.cookies.set('payload-token', loginResult.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 7200,
      })
    }

    return res
  } catch (error) {
    console.error('[support-register] Error:', error)
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 })
  }
}
