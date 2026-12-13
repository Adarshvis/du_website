import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { hasModuleAccess } from '@/lib/rbac'
import { issueAndSendUserInvite } from '@/lib/adminInvites'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: req.headers })
    if (!user || !hasModuleAccess(user, 'usersAndRoles', 'manage')) {
      return NextResponse.json({ error: 'Unauthorized: You do not have permission to invite officers.' }, { status: 403 })
    }

    const body = (await req.json().catch(() => null)) as {
      name?: string
      email?: string
      phone?: string
      assignedRoleId?: string | number
      departmentLabel?: string
      twoFactorEnabled?: boolean
      allowedOrgUnitCodes?: string[]
      allowedCategories?: string[]
      allowedCategoryGroups?: string[]
      allowedColleges?: string[]
    } | null

    const name = String(body?.name || '').trim()
    const email = String(body?.email || '').trim().toLowerCase()
    const phone = String(body?.phone || '').trim()
    const departmentLabel = String(body?.departmentLabel || '').trim()

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs.length > 0) {
      return NextResponse.json({ error: 'A user with this email already exists.' }, { status: 409 })
    }

    let roleLegacy = 'editor'
    const assignedRoleId = body?.assignedRoleId
    if (assignedRoleId) {
      const roleDoc = (await payload
        .findByID({
          collection: 'admin-roles' as any,
          id: assignedRoleId,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as Record<string, any> | null
      if (!roleDoc) {
        return NextResponse.json({ error: 'Selected permission role was not found.' }, { status: 400 })
      }
      if (roleDoc.isSuperAdmin) roleLegacy = 'admin'
    }

    const randomPassword = `Inv#${crypto.randomBytes(24).toString('hex')}!9`
    const created = await payload.create({
      collection: 'users',
      data: {
        name: name || email.split('@')[0],
        email,
        phone: phone || undefined,
        password: randomPassword,
        role: roleLegacy,
        assignedRole: assignedRoleId || undefined,
        departmentLabel: departmentLabel || undefined,
        inviteStatus: 'pending',
        twoFactorEnabled: typeof body?.twoFactorEnabled === 'boolean' ? body.twoFactorEnabled : true,
        userGrievanceOverrides: {
          allowedOrgUnitCodes: Array.isArray(body?.allowedOrgUnitCodes) ? body?.allowedOrgUnitCodes : undefined,
          allowedCategories: Array.isArray(body?.allowedCategories) ? body?.allowedCategories : undefined,
          allowedCategoryGroups: Array.isArray(body?.allowedCategoryGroups) ? body?.allowedCategoryGroups : undefined,
          allowedColleges: Array.isArray(body?.allowedColleges) ? body?.allowedColleges : undefined,
        },
      } as any,
      context: { skipAutoInvite: true },
      overrideAccess: true,
    })

    const invite = await issueAndSendUserInvite({
      payload,
      userId: created.id,
      req,
    })

    return NextResponse.json(
      {
        ok: true,
        userId: created.id,
        email,
        deliveredVia: invite.deliveredVia,
        expiresAt: invite.expiresAt,
        ...(invite.devInvitePreview ? { devInvitePreview: invite.devInvitePreview } : {}),
      },
      { status: 201 },
    )
  } catch (err: any) {
    console.error('[admin-invites/create] Error:', err)
    return NextResponse.json({ error: err?.message || 'Unable to create invited officer.' }, { status: 500 })
  }
}
