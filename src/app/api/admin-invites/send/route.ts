import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { hasModuleAccess } from '@/lib/rbac'
import { issueAndSendUserInvite } from '@/lib/adminInvites'

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: req.headers })
    if (!user || !hasModuleAccess(user, 'usersAndRoles', 'manage')) {
      return NextResponse.json({ error: 'Unauthorized: You do not have permission to send invites.' }, { status: 403 })
    }

    const body = (await req.json().catch(() => null)) as { userId?: string | number } | null
    if (!body?.userId) {
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 })
    }

    const result = await issueAndSendUserInvite({
      payload,
      userId: body.userId,
      req,
    })

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[admin-invites/send] Error:', err)
    return NextResponse.json({ error: err?.message || 'Unable to send invite email.' }, { status: 500 })
  }
}
