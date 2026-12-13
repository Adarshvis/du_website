import type { Payload } from 'payload'
import { sendSmtpMail } from './adminMessaging'
import { resolveAppBaseUrl } from './adminInvites'
import type { DuGrievanceConfig } from './du-grievance-defaults'
import {
  evaluateGrievanceScopeMatch,
  resolveEffectivePermissions,
} from './rbac'
import {
  DEFAULT_ROUTING_EMAIL_HEADING,
  DEFAULT_ROUTING_EMAIL_INTRO,
  DEFAULT_ROUTING_EMAIL_SUBJECT,
} from '../globals/AdminAccessSettings'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_m, k) => vars[k] ?? '')
}

export interface GrievanceRoutingInput {
  referenceNumber: string
  applicantName: string
  email: string
  contactNo: string
  memberType?: string
  memberTypeLabel?: string
  studentLevel?: string
  college?: string
  organizationUnitCode?: string
  organizationUnitName?: string
  categoryGroup?: string
  categoryGroupLabel?: string
  category?: string
  categoryLabel?: string
  grievancePriority?: string
  description: string
  proposedSolution?: string
}

export async function routeAndNotifyGrievance({
  payload,
  grievanceId,
  submission,
  grievanceConfig,
  req,
}: {
  payload: Payload
  grievanceId: string | number
  submission: GrievanceRoutingInput
  grievanceConfig: DuGrievanceConfig
  req?: Request
}): Promise<{
  assignedToId?: string | number
  routedUserIds: (string | number)[]
  routingSummary: string
}> {
  const accessSettings = (await payload
    .findGlobal({ slug: 'admin-access-settings' as any, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, any> | null

  // Fetch all non-suspended CMS users (with assignedRole populated)
  const usersRes = await payload.find({
    collection: 'users',
    limit: 500,
    depth: 1,
    overrideAccess: true,
  })
  const allUsers = (usersRes.docs || []) as Record<string, any>[]

  interface MatchedOfficer {
    user: Record<string, any>
    score: number
    reasons: string[]
    sendEmail: boolean
    sendBell: boolean
  }

  const matchedOfficers: MatchedOfficer[] = []
  const superAdminEmails: string[] = []

  for (const u of allUsers) {
    if (u.inviteStatus === 'suspended') continue
    const effective = resolveEffectivePermissions({ ...u, inviteStatus: 'active' })
    if (effective.isSuperAdmin) {
      if (u.email && EMAIL_RE.test(String(u.email))) {
        superAdminEmails.push(String(u.email).trim().toLowerCase())
      }
      continue
    }

    if (!effective.grievanceActions.view || !effective.autoAssignNewGrievances) continue

    const evalRes = evaluateGrievanceScopeMatch(
      {
        organizationUnitCode: submission.organizationUnitCode,
        organizationUnitName: submission.organizationUnitName,
        college: submission.college,
        categoryGroup: submission.categoryGroup,
        category: submission.category,
        memberType: submission.memberType,
        studentLevel: submission.studentLevel,
        description: submission.description,
        proposedSolution: submission.proposedSolution,
      },
      effective.grievanceScope,
    )

    if (evalRes.matched) {
      matchedOfficers.push({
        user: u,
        score: evalRes.score,
        reasons: evalRes.reasons,
        sendEmail: effective.sendEmailOnRoute,
        sendBell: effective.sendBellOnRoute,
      })
    }
  }

  matchedOfficers.sort((a, b) => b.score - a.score)

  const primaryAssigneeId = matchedOfficers[0]?.user?.id
  const routedUserIds = matchedOfficers.map((m) => m.user.id)

  const routingSummary =
    matchedOfficers.length > 0
      ? matchedOfficers
          .map(
            (m) =>
              `${m.user.name || m.user.email} (${m.reasons.join(', ') || 'Role Scope'})`,
          )
          .join('; ')
      : 'Unassigned — queued for Super Administrator review'

  if (matchedOfficers.length > 0 || routingSummary) {
    await payload
      .update({
        collection: 'grievances' as any,
        id: grievanceId,
        data: {
          ...(primaryAssigneeId !== undefined ? { assignedTo: primaryAssigneeId } : {}),
          ...(routedUserIds.length > 0 ? { routedUsers: routedUserIds } : {}),
          routingSummary,
        } as any,
        context: { skipGrievanceStatusEmail: true },
        overrideAccess: true,
      })
      .catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance-routing] Could not save routing fields' }))
  }

  const baseUrl = resolveAppBaseUrl(req)
  const adminLink = `${baseUrl}/du-admin/collections/grievances/${grievanceId}`
  const unitDisplay = submission.organizationUnitName || submission.college || 'University of Delhi'
  const categoryDisplay = submission.categoryLabel || submission.categoryGroupLabel || 'General Grievance'

  // 1. Send routing emails + bell alerts to matched officers
  const emailedSet = new Set<string>()
  const allowOfficerEmails = accessSettings?.sendOfficerRoutingEmails !== false
  const notifEnabled = grievanceConfig.notifications.createAdminNotification !== false

  for (const m of matchedOfficers) {
    const officerEmail = String(m.user.email || '').trim().toLowerCase()
    const officerName = String(m.user.name || officerEmail)

    if (notifEnabled && m.sendBell) {
      await payload
        .create({
          collection: 'admin-notifications',
          data: {
            title: `Routed Grievance ${submission.referenceNumber}`,
            message: `${categoryDisplay} · ${unitDisplay} (${m.reasons.join(', ')})`,
            type: 'grievance',
            recipient: m.user.id,
            link: `/du-admin/collections/grievances/${grievanceId}`,
            read: false,
          } as any,
          overrideAccess: true,
        })
        .catch(() => {})
    }

    if (allowOfficerEmails && m.sendEmail && EMAIL_RE.test(officerEmail) && !emailedSet.has(officerEmail)) {
      emailedSet.add(officerEmail)
      const vars: Record<string, string> = {
        ref: submission.referenceNumber,
        officerName,
        category: categoryDisplay,
        unit: unitDisplay,
        college: submission.college || '',
        applicantName: submission.applicantName || 'Applicant',
        description: submission.description,
      }
      const subject = interpolate(
        String(accessSettings?.officerEmailSubject || DEFAULT_ROUTING_EMAIL_SUBJECT),
        vars,
      )
      const heading = interpolate(
        String(accessSettings?.officerEmailHeading || DEFAULT_ROUTING_EMAIL_HEADING),
        vars,
      )
      const intro = interpolate(
        String(accessSettings?.officerEmailIntro || DEFAULT_ROUTING_EMAIL_INTRO),
        vars,
      )

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e3dce8;border-radius:10px;background:#fff;">
          <div style="border-bottom:3px solid #652b7c;padding-bottom:10px;margin-bottom:16px;">
            <h2 style="margin:0;color:#51216a;font-size:18px;">${esc(heading)}</h2>
          </div>
          <p style="font-size:14px;line-height:1.6;">${esc(intro).replace(/\n/g, '<br/>')}</p>
          <div style="background:#f7f2fa;border:1px solid #dcc5e9;border-radius:8px;padding:14px 16px;margin:16px 0;font-size:13px;">
            <div><strong>Reference Number:</strong> ${esc(submission.referenceNumber)}</div>
            <div><strong>Matched Scope:</strong> ${esc(m.reasons.join(', '))}</div>
            <div><strong>Applicant:</strong> ${esc(submission.applicantName)} (${esc(submission.email)}${submission.contactNo ? `, ${esc(submission.contactNo)}` : ''})</div>
            <div><strong>Category:</strong> ${esc(categoryDisplay)}</div>
            <div><strong>Department / Unit:</strong> ${esc(unitDisplay)}</div>
            <div style="margin-top:8px;"><strong>Description:</strong><br/>${esc(submission.description)}</div>
          </div>
          <p style="margin:18px 0 0;">
            <a href="${esc(adminLink)}" style="display:inline-block;padding:10px 18px;background:#652b7c;color:#fff;text-decoration:none;font-weight:700;border-radius:999px;font-size:13px;">
              Open Grievance in Admin Portal
            </a>
          </p>
        </div>
      `
      const text = `${heading}\n\n${intro}\n\nReference: ${submission.referenceNumber}\nMatched: ${m.reasons.join(', ')}\nApplicant: ${submission.applicantName} (${submission.email})\nCategory: ${categoryDisplay}\nUnit: ${unitDisplay}\n\nDescription:\n${submission.description}\n\nReview: ${adminLink}`

      await sendSmtpMail({
        payload,
        allowUnconfiguredConsoleFallback: true,
        message: { to: officerEmail, subject, html, text },
      }).catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance-routing] Officer email failed' }))
    }
  }

  // 2. Always create general Super-Admin notification bell entry
  if (notifEnabled) {
    await payload
      .create({
        collection: 'admin-notifications',
        data: {
          title: `New Grievance ${submission.referenceNumber}`,
          message: `${submission.applicantName || submission.email} (${submission.memberTypeLabel || 'Applicant'}) submitted "${categoryDisplay}" — ${unitDisplay}. Routed: ${matchedOfficers.length ? matchedOfficers.map((m) => m.user.name || m.user.email).join(', ') : 'Admin Queue'}`,
          type: 'grievance',
          link: `/du-admin/collections/grievances/${grievanceId}`,
          read: false,
        } as any,
        overrideAccess: true,
      })
      .catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance-routing] admin-notification failed' }))
  }

  // 3. Send Admin copy emails (configured alert addresses + Super Admins if enabled)
  const rawAdminLists = [
    grievanceConfig.notifications.adminAlertEmails || '',
    accessSettings?.extraAdminCopyEmails || '',
  ]
  const adminRecipients = new Set<string>()
  for (const raw of rawAdminLists) {
    for (const part of String(raw).split(/[,;\n]+/)) {
      const em = part.trim().toLowerCase()
      if (EMAIL_RE.test(em)) adminRecipients.add(em)
    }
  }
  if (accessSettings?.alwaysNotifySuperAdmins !== false) {
    for (const sa of superAdminEmails) adminRecipients.add(sa)
  }

  const finalAdminTargets = [...adminRecipients].filter((em) => !emailedSet.has(em))
  if (finalAdminTargets.length > 0) {
    const adminSubject = (grievanceConfig.notifications.adminAlertSubject || 'New Student Grievance Submitted — {{ref}}')
      .replace(/\{\{ref\}\}/g, submission.referenceNumber)
    await sendSmtpMail({
      payload,
      allowUnconfiguredConsoleFallback: true,
      message: {
        to: finalAdminTargets,
        subject: adminSubject,
        text: `New Grievance ${submission.referenceNumber}\nRouted To: ${routingSummary}\nApplicant: ${submission.applicantName} (${submission.memberTypeLabel || ''})\nEmail: ${submission.email}\nPhone: ${submission.contactNo}\nCategory: ${categoryDisplay}\nUnit: ${unitDisplay}\nPriority: ${submission.grievancePriority || ''}\n\nDescription:\n${submission.description}\n\nReview: ${adminLink}`,
      },
    }).catch((e) => payload.logger.warn({ err: e, msg: '[du-grievance-routing] Admin copy email failed' }))
  }

  return {
    assignedToId: primaryAssigneeId,
    routedUserIds,
    routingSummary,
  }
}
