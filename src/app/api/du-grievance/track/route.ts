import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
  closed: 'Closed',
}

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`du-grv-track:ip:${ip}`, 30, 10 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many lookup attempts. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const body = (await req.json().catch(() => null)) as {
      referenceNumber?: string
      email?: string
    } | null

    const referenceNumber = String(body?.referenceNumber || '').trim().toUpperCase()
    const email = String(body?.email || '').trim().toLowerCase()

    if (!referenceNumber || !email) {
      return NextResponse.json(
        { error: 'Please enter both Grievance Reference Number and Email ID.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })
    const found = await payload.find({
      collection: 'grievances' as any,
      where: {
        and: [
          { referenceNumber: { equals: referenceNumber } },
          { email: { equals: email } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const doc = found.docs?.[0] as Record<string, any> | undefined
    if (!doc) {
      return NextResponse.json(
        { error: 'No matching grievance was found for that Reference Number and Email ID.' },
        { status: 404 },
      )
    }

    return NextResponse.json({
      ok: true,
      grievance: {
        referenceNumber: doc.referenceNumber,
        status: doc.status,
        statusLabel: STATUS_LABELS[String(doc.status)] || String(doc.status),
        submittedAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        memberTypeLabel: doc.memberTypeLabel || '',
        categoryLabel: doc.categoryLabel || '',
        organizationUnitName: doc.organizationUnitName || '',
        resolutionNotes: doc.resolutionNotes || '',
      },
    })
  } catch (err) {
    console.error('[du-grievance/track] Error:', err)
    return NextResponse.json({ error: 'Unable to look up grievance status.' }, { status: 500 })
  }
}
