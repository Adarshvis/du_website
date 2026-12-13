import crypto from 'node:crypto'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { getPayload, type Payload } from 'payload'
import configPromise from '@payload-config'
import { sendSmtpMail } from '@/lib/adminMessaging'
import { checkRateLimit, clientIpFromRequest } from '@/lib/adminTwoFactor'
import {
  countWords,
  isGrievanceFieldVisible,
  resolveDuGrievanceConfig,
} from '@/lib/du-grievance-defaults'
import { verifyGrievanceEmailProof } from '@/lib/du-grievance-otp'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(?:\+?91[-\s]?)?[6-9]\d{9}$|^\+?\d[\d\s-]{7,15}$/

const BUILTIN_KEYS = new Set([
  'memberType',
  'memberId',
  'rollNo',
  'applicantName',
  'contactNo',
  'email',
  'address',
  'programme',
  'college',
  'studentLevel',
  'studentOu',
  'departmentOu',
  'categoryGroup',
  'category',
  'grievanceLevel',
  'grievancePriority',
  'description',
  'solution',
  'hasUpload',
  'document',
])

const ALLOWED_MIME_BY_EXT: Record<string, string[]> = {
  pdf: ['application/pdf'],
  jpg: ['image/jpeg', 'image/pjpeg'],
  jpeg: ['image/jpeg', 'image/pjpeg'],
  png: ['image/png'],
  webp: ['image/webp'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function nextReferenceNumber(payload: Payload): Promise<string> {
  const year = new Date().getFullYear()
  const existing = await payload.find({
    collection: 'grievances' as any,
    sort: '-id',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const latestId = Number(existing.docs?.[0]?.id || 0)
  const seq = Number.isFinite(latestId) ? latestId + 1 : 1
  const rand = crypto.randomInt(100, 999)
  return `DU-GRV-${year}-${String(seq).padStart(4, '0')}-${rand}`
}

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req)
    const rate = checkRateLimit(`du-grv-submit:ip:${ip}`, 15, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many grievance submissions from this network. Retry in ${rate.retryAfterSec}s.` },
        { status: 429 },
      )
    }

    const contentType = req.headers.get('content-type') || ''
    let rawValues: Record<string, string> = {}
    let verifiedToken = ''
    let declarationAccepted = false
    let honeypot = ''
    let uploadedFile: File | null = null

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      const jsonValues = formData.get('values')
      if (typeof jsonValues === 'string' && jsonValues.trim()) {
        rawValues = JSON.parse(jsonValues)
      }
      verifiedToken = String(formData.get('verifiedToken') || '')
      declarationAccepted = String(formData.get('declarationAccepted') || '') === 'true'
      honeypot = String(formData.get('_hp') || '')
      const doc = formData.get('document')
      if (doc && typeof doc === 'object' && 'arrayBuffer' in doc && doc.size > 0) {
        uploadedFile = doc as File
      }
    } else {
      const body = (await req.json().catch(() => null)) as Record<string, any> | null
      if (!body) {
        return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
      }
      rawValues = (body.values && typeof body.values === 'object' ? body.values : body) as Record<string, string>
      verifiedToken = String(body.verifiedToken || '')
      declarationAccepted = Boolean(body.declarationAccepted)
      honeypot = String(body._hp || '')
    }

    if (honeypot.trim().length > 0) {
      return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 })
    }

    const val = (key: string): string => String(rawValues?.[key] ?? '').trim()

    const payload = await getPayload({ config: configPromise })
    const globalDoc = (await payload
      .findGlobal({ slug: 'du-grievance-settings' as any, depth: 0, overrideAccess: true })
      .catch(() => null)) as Record<string, any> | null

    const cfg = resolveDuGrievanceConfig(globalDoc)

    // Normalize memberType & upload selection for visibility checks
    const memberTypeVal = val('memberType')
    const hasUploadVal = val('hasUpload')
    const email = val('email').toLowerCase()

    // Dynamic field validation strictly driven by Admin field settings
    const fieldErrors: Record<string, string> = {}
    for (const f of cfg.fields) {
      if (!f.enabled) continue
      if (!isGrievanceFieldVisible(f.visibleFor, memberTypeVal, hasUploadVal)) continue
      const v = val(f.key)

      if (f.key === 'document') {
        if (f.required && !uploadedFile) {
          fieldErrors[f.key] = `${f.label} is required.`
        }
        continue
      }

      if (f.required && !v) {
        fieldErrors[f.key] = `${f.label} is required.`
        continue
      }

      if (v) {
        if (f.key === 'email' && !EMAIL_RE.test(v)) {
          fieldErrors[f.key] = `Please enter a valid ${f.label}.`
        } else if (f.key === 'contactNo' && !PHONE_RE.test(v)) {
          fieldErrors[f.key] = `Please enter a valid 10-digit mobile number.`
        }
        if (typeof f.maxWords === 'number' && f.maxWords > 0 && countWords(v) > f.maxWords) {
          fieldErrors[f.key] = `${f.label} must not exceed ${f.maxWords} words.`
        }
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      const firstMsg = Object.values(fieldErrors)[0]
      return NextResponse.json({ error: firstMsg, fieldErrors }, { status: 400 })
    }

    if (cfg.requireDeclaration && !declarationAccepted) {
      return NextResponse.json(
        { error: 'Please accept the declaration statement before submitting.' },
        { status: 400 },
      )
    }

    // Check email OTP proof if OTP verification is active in Admin config
    let emailVerified = false
    if (cfg.otp.enabled) {
      if (!email) {
        return NextResponse.json({ error: 'Email ID is required for OTP verification.' }, { status: 400 })
      }
      emailVerified = verifyGrievanceEmailProof({ payload, email, verifiedToken })
      if (!emailVerified) {
        return NextResponse.json(
          { error: 'Please verify your Email ID with OTP before submitting the grievance.' },
          { status: 400 },
        )
      }
    }

    // Upload supporting file to Payload Media if provided
    let uploadedMediaId: number | string | undefined
    if (uploadedFile) {
      const allowedExts = cfg.attachments.allowedExtensions
        .split(',')
        .map((e) => e.trim().toLowerCase().replace(/^\./, ''))
        .filter(Boolean)
      const originalName = uploadedFile.name || 'document'
      const ext = path.extname(originalName).toLowerCase().replace(/^\./, '')
      if (!ext || (allowedExts.length > 0 && !allowedExts.includes(ext))) {
        return NextResponse.json(
          {
            error: `Unsupported file type (.${ext || 'unknown'}). Allowed extensions: ${allowedExts.join(', ')}.`,
          },
          { status: 400 },
        )
      }
      const maxBytes = Math.max(1, cfg.attachments.maxSizeMB) * 1024 * 1024
      if (uploadedFile.size > maxBytes) {
        return NextResponse.json(
          { error: `Document size exceeds the ${cfg.attachments.maxSizeMB} MB upload limit.` },
          { status: 413 },
        )
      }
      const allowedMimes = ALLOWED_MIME_BY_EXT[ext]
      const mime = (uploadedFile.type || '').toLowerCase()
      if (allowedMimes && mime && !allowedMimes.includes(mime)) {
        return NextResponse.json(
          { error: `Uploaded file MIME type (${mime}) does not match .${ext} extension.` },
          { status: 400 },
        )
      }

      const buf = Buffer.from(await uploadedFile.arrayBuffer())
      const safeBase = path.basename(originalName, path.extname(originalName)).replace(/[^a-zA-Z0-9_-]/g, '_') || 'grievance_doc'
      const safeName = `${safeBase}-${Date.now()}.${ext}`
      const mediaDoc = await payload.create({
        collection: 'media',
        data: { alt: `Grievance supporting document — ${val('applicantName') || 'Applicant'}` },
        file: {
          data: buf,
          mimetype: mime || allowedMimes?.[0] || 'application/octet-stream',
          name: safeName,
          size: uploadedFile.size,
        },
        overrideAccess: true,
      })
      uploadedMediaId = mediaDoc.id
    }

    // Resolve readable labels from Admin-configured option tables
    const findLabel = (list: { value: string; label: string }[], value: string) =>
      list.find((item) => String(item.value) === String(value))?.label || value

    const memberTypeLabel = findLabel(cfg.memberTypes, memberTypeVal)
    const isStudent = memberTypeVal === '12' || memberTypeLabel.toLowerCase() === 'student'
    const ouCode = isStudent ? val('studentOu') : val('departmentOu')
    const matchedOu = cfg.organizationUnits.find(
      (o) => String(o.code) === ouCode || String(o.label) === ouCode,
    )
    const ouName = matchedOu?.label || ouCode

    const categoryGroupVal = val('categoryGroup')
    const categoryGroupLabel = findLabel(cfg.categoryGroups, categoryGroupVal)
    const categoryVal = val('category')
    const categoryLabel = findLabel(cfg.categories, categoryVal)
    const grievanceLevelLabel = findLabel(cfg.grievanceLevels, val('grievanceLevel'))
    const grievancePriorityLabel = findLabel(cfg.grievancePriorities, val('grievancePriority'))

    // Collect any extra admin-defined custom fields cleanly into JSON
    const extraFields: Record<string, string> = {}
    for (const f of cfg.fields) {
      if (f.enabled && !BUILTIN_KEYS.has(f.key)) {
        const v = val(f.key)
        if (v) extraFields[f.key] = v
      }
    }

    const referenceNumber = await nextReferenceNumber(payload)

    const created = (await payload.create({
      collection: 'grievances' as any,
      data: {
        referenceNumber,
        status: 'submitted',
        memberType: memberTypeVal,
        memberTypeLabel,
        memberId: val('memberId') || undefined,
        rollNo: val('rollNo') || undefined,
        applicantName: val('applicantName') || 'Applicant',
        contactNo: val('contactNo') || undefined,
        email,
        emailVerified,
        address: val('address') || undefined,
        programme: val('programme') || undefined,
        college: val('college') || undefined,
        studentLevel: val('studentLevel') || undefined,
        organizationUnitCode: matchedOu?.code || ouCode || undefined,
        organizationUnitName: ouName || undefined,
        categoryGroup: categoryGroupVal || undefined,
        categoryGroupLabel: categoryGroupLabel || undefined,
        category: categoryVal || undefined,
        categoryLabel: categoryLabel || undefined,
        grievanceLevel: grievanceLevelLabel || undefined,
        grievancePriority: grievancePriorityLabel || undefined,
        description: val('description') || val('category') || 'Submitted grievance',
        proposedSolution: val('solution') || undefined,
        hasAttachment: Boolean(uploadedMediaId),
        ...(uploadedMediaId ? { document: uploadedMediaId } : {}),
        declarationAccepted,
        ...(Object.keys(extraFields).length > 0 ? { extraFields } : {}),
        submissionMeta: {
          ipAddress: ip,
          userAgent: (req.headers.get('user-agent') || '').slice(0, 256),
        },
      } as any,
      overrideAccess: true,
    })) as Record<string, any>

    // Optional Support Ticket mirroring
    let supportTicketNumber: string | undefined
    if (cfg.notifications.createSupportTicket) {
      try {
        const prioLower = grievancePriorityLabel.toLowerCase()
        const ticketPriority = prioLower.includes('high') ? 'high' : prioLower.includes('low') ? 'low' : 'normal'
        const ticketDoc = (await payload.create({
          collection: 'tickets' as any,
          data: {
            ticketNumber: referenceNumber,
            subject: `[Grievance] ${categoryLabel || 'Student Grievance'} — ${ouName || 'DU'}`,
            description: `${val('description')}\n\nSubmitted by: ${val('applicantName')} (${email}, ${val('contactNo')})`,
            status: 'new',
            priority: ticketPriority,
            category: 'other',
            guestEmail: email,
            guestName: val('applicantName') || 'Applicant',
            tags: ['student-grievance'],
          } as any,
          overrideAccess: true,
        })) as Record<string, any>
        supportTicketNumber = String(ticketDoc?.ticketNumber || referenceNumber)
        await payload.update({
          collection: 'grievances' as any,
          id: created.id,
          data: {
            submissionMeta: {
              ipAddress: ip,
              userAgent: (req.headers.get('user-agent') || '').slice(0, 256),
              supportTicketNumber,
            },
          } as any,
          context: { skipGrievanceStatusEmail: true },
          overrideAccess: true,
        })
      } catch (ticketErr) {
        payload.logger.warn({ err: ticketErr, msg: '[du-grievance] Failed to mirror ticket' })
      }
    }

    // Admin Notification Banner Alert
    if (cfg.notifications.createAdminNotification) {
      await payload
        .create({
          collection: 'admin-notifications',
          data: {
            title: `New Grievance ${referenceNumber}`,
            message: `${val('applicantName') || email} (${memberTypeLabel}) submitted a grievance under "${categoryLabel || 'General'}"${ouName ? ` — ${ouName}` : ''}.`,
            type: 'grievance',
            link: `/du-admin/collections/grievances/${created.id}`,
            read: false,
          } as any,
          overrideAccess: true,
        })
        .catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance] admin-notification failed' }))
    }

    // Applicant confirmation email
    if (cfg.notifications.sendApplicantConfirmation && email) {
      const subject = cfg.notifications.confirmationSubject.replace(/\{\{ref\}\}/g, referenceNumber)
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e3dce8;border-radius:10px;">
          <h2 style="margin:0 0 12px;color:#51216a;">${esc(cfg.buttons.successHeading)}</h2>
          <p>Dear ${esc(val('applicantName') || 'Applicant')},</p>
          <p>${esc(cfg.buttons.successMessage)}</p>
          <div style="background:#f7f2fa;border:1px solid #dcc5e9;border-radius:8px;padding:14px 18px;margin:16px 0;">
            <div><strong>Reference Number:</strong> ${esc(referenceNumber)}</div>
            <div><strong>Member Type:</strong> ${esc(memberTypeLabel)}</div>
            ${categoryLabel ? `<div><strong>Category:</strong> ${esc(categoryLabel)}</div>` : ''}
            ${ouName ? `<div><strong>Unit / Department:</strong> ${esc(ouName)}</div>` : ''}
            <div><strong>Status:</strong> Submitted</div>
          </div>
          <p style="font-size:13px;color:#655e6d;">Keep this Reference Number safe to track updates on the Student Grievance Redressal page.</p>
        </div>
      `
      await sendSmtpMail({
        payload,
        allowUnconfiguredConsoleFallback: true,
        message: {
          to: email,
          subject,
          html,
          text: `${cfg.buttons.successHeading}\n\nReference Number: ${referenceNumber}\nCategory: ${categoryLabel}\nUnit: ${ouName}\nStatus: Submitted`,
        },
      }).catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance] applicant receipt email failed' }))
    }

    // Nodal Officer / Admin alert emails
    const alertRecipients = cfg.notifications.adminAlertEmails
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter((s) => EMAIL_RE.test(s))
    if (alertRecipients.length > 0) {
      const subject = cfg.notifications.adminAlertSubject.replace(/\{\{ref\}\}/g, referenceNumber)
      await sendSmtpMail({
        payload,
        allowUnconfiguredConsoleFallback: true,
        message: {
          to: alertRecipients,
          subject,
          text: `New Grievance ${referenceNumber}\nApplicant: ${val('applicantName')} (${memberTypeLabel})\nEmail: ${email}\nPhone: ${val('contactNo')}\nCategory: ${categoryLabel}\nUnit: ${ouName}\nPriority: ${grievancePriorityLabel}\n\nDescription:\n${val('description')}`,
        },
      }).catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance] nodal alert email failed' }))
    }

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        referenceNumber,
        status: created.status,
        submittedAt: created.createdAt,
        heading: cfg.buttons.successHeading,
        message: cfg.buttons.successMessage,
        ...(supportTicketNumber ? { supportTicketNumber } : {}),
      },
      { status: 201 },
    )
  } catch (err: any) {
    console.error('[du-grievance/submit] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'Unable to submit grievance. Please try again.' },
      { status: 500 },
    )
  }
}
