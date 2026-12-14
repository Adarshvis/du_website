/**
 * Non-destructive starter seeder for DU Support Portal workflows:
 * Knowledge Base articles, SLA Policies, Automation Rules, Macros, and Support Team.
 * Pass `--wire-nav` to also append `/support` and `/support/faq` links into `du-header` / `du-footer`.
 */
import { getPayload } from 'payload'
import configPromise from '@payload-config'

function toLexicalParagraphs(text: string) {
  return {
    root: {
      type: 'root',
      children: text
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => ({
          type: 'paragraph',
          children: [{ type: 'text', text: line, version: 1 }],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        })),
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

const STARTER_KB = [
  {
    title: 'How do I submit a University of Delhi support ticket?',
    slug: 'du-how-to-submit-ticket',
    category: 'getting-started',
    sortOrder: 1,
    popular: true,
    body:
      'Open the Support Portal from /help or /contact-us, sign in (or create an account in a few seconds), and select "New Ticket".\nEnter a concise subject, choose the category and urgency level, attach screenshots or PDFs if relevant (up to 5 MB each), and click Send.',
  },
  {
    title: 'How can I track the status of my ticket?',
    slug: 'du-track-ticket-status',
    category: 'tickets',
    sortOrder: 2,
    popular: true,
    body:
      'Sign in to your support portal dashboard at /support/dashboard to see all your open, waiting, resolved, and closed tickets.\nYou will also receive email updates whenever our support team replies or updates your ticket status.',
  },
  {
    title: 'What are the target SLA response times?',
    slug: 'du-sla-response-times',
    category: 'tickets',
    sortOrder: 3,
    body:
      'Target initial response times during business hours (Monday to Friday, 9:00–18:00): Urgent issues within 2 hours, High priority within 4 hours, Normal inquiries within 1 business day, and Low priority within 2 business days.',
  },
  {
    title: 'How do I invite a colleague or supervisor to my ticket?',
    slug: 'du-invite-ticket-collaborator',
    category: 'tickets',
    sortOrder: 4,
    body:
      'Open any ticket in /support/dashboard and use the "Invite a colleague" or "Forward by email" button in the right sidebar.\nColleagues can be invited as read-only viewers or active collaborators who can reply directly.',
  },
  {
    title: 'How do I reset my support portal password or enable 2FA?',
    slug: 'du-reset-password-2fa',
    category: 'account',
    sortOrder: 5,
    body:
      'Use "Forgot password" on /support/login if you cannot remember your password. Once signed in, open /support/profile to update your phone number, department affiliation, password, or two-step verification settings.',
  },
  {
    title: 'How do I report a broken link, circular, or website issue?',
    slug: 'du-report-website-issue',
    category: 'technical',
    sortOrder: 6,
    body:
      'Submit a ticket under "Website / Syllabus / Notice" or "Technical / Portal Issue", and paste the full page URL along with a screenshot if available so our web team can resolve it promptly.',
  },
]

const STARTER_SLA = [
  { name: 'Urgent SLA', priority: 'urgent', firstResponseTime: 120, resolutionTime: 480, businessHoursOnly: true, escalateOnBreach: true, isDefault: true },
  { name: 'High Priority SLA', priority: 'high', firstResponseTime: 240, resolutionTime: 1440, businessHoursOnly: true, escalateOnBreach: true, isDefault: true },
  { name: 'Standard SLA', priority: 'normal', firstResponseTime: 1440, resolutionTime: 4320, businessHoursOnly: true, escalateOnBreach: false, isDefault: true },
  { name: 'Low Priority SLA', priority: 'low', firstResponseTime: 2880, resolutionTime: 7200, businessHoursOnly: true, escalateOnBreach: false, isDefault: true },
]

const STARTER_AUTOMATION_RULES = [
  {
    name: 'Tag examination queries',
    enabled: true,
    event: 'ticket_created',
    matchType: 'any',
    order: 1,
    conditions: [{ field: 'subject', operator: 'contains', value: 'exam' }],
    actions: [{ type: 'add_tag', value: 'urgent-client' }],
  },
  {
    name: 'Tag admission queries',
    enabled: true,
    event: 'ticket_created',
    matchType: 'any',
    order: 2,
    conditions: [{ field: 'subject', operator: 'contains', value: 'admission' }],
    actions: [{ type: 'add_tag', value: 'attente-info' }],
  },
  {
    name: 'Highlight urgent submissions',
    enabled: true,
    event: 'ticket_created',
    matchType: 'all',
    order: 3,
    conditions: [{ field: 'priority', operator: 'equals', value: 'urgent' }],
    actions: [{ type: 'add_tag', value: 'bug-critique' }],
  },
]

const STARTER_MACROS = [
  {
    name: 'Acknowledge & request roll no. / URL',
    description: 'Ask the user for additional details and mark ticket waiting on client',
    sortOrder: 1,
    isActive: true,
    actions: [
      {
        type: 'send_reply',
        value:
          'Thank you for contacting the University of Delhi Support Desk. Could you please share any relevant page URL, roll number, or reference notice number so we can assist you faster?',
      },
      { type: 'set_status', value: 'waiting_client' },
    ],
  },
  {
    name: 'Resolve & invite feedback',
    description: 'Confirm resolution, mark resolved, and invite ticket feedback',
    sortOrder: 2,
    isActive: true,
    actions: [
      {
        type: 'send_reply',
        value:
          'Your request has been addressed and this ticket has been marked as resolved. Please feel free to leave a quick rating below or reopen the ticket if you need further assistance.',
      },
      { type: 'set_status', value: 'resolved' },
    ],
  },
  {
    name: 'Escalate technical issue',
    description: 'Set priority high and tag for technical review',
    sortOrder: 3,
    isActive: true,
    actions: [
      { type: 'set_priority', value: 'high' },
      { type: 'add_tag', value: 'bug-critique' },
      { type: 'set_status', value: 'escalated' },
    ],
  },
]

async function main() {
  const wireNav = process.argv.includes('--wire-nav')
  const payload = await getPayload({ config: configPromise })
  const summary: Record<string, unknown> = {}

  // 1. Knowledge Base (per-slug check)
  let kbCreated = 0
  for (const article of STARTER_KB) {
    const existing = await payload.find({
      collection: 'knowledge-base' as any,
      where: { slug: { equals: article.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs.length === 0) {
      await payload.create({
        collection: 'knowledge-base' as any,
        data: {
          title: article.title,
          slug: article.slug,
          category: article.category,
          excerpt: article.body.split('\n')[0],
          body: toLexicalParagraphs(article.body) as any,
          published: true,
          popular: Boolean(article.popular),
          sortOrder: article.sortOrder,
        } as any,
        overrideAccess: true,
      })
      kbCreated++
    }
  }
  summary.knowledgeBaseCreated = kbCreated

  // 2. SLA Policies (seed only when empty)
  const existingSla = await payload.find({ collection: 'sla-policies' as any, limit: 1, depth: 0, overrideAccess: true })
  let slaCreated = 0
  if (existingSla.totalDocs === 0) {
    for (const sla of STARTER_SLA) {
      await payload.create({ collection: 'sla-policies' as any, data: sla as any, overrideAccess: true })
      slaCreated++
    }
  }
  summary.slaPoliciesCreated = slaCreated

  // 3. Automation Rules (seed only when empty)
  const existingRules = await payload.find({ collection: 'automation-rules' as any, limit: 1, depth: 0, overrideAccess: true })
  let rulesCreated = 0
  if (existingRules.totalDocs === 0) {
    for (const rule of STARTER_AUTOMATION_RULES) {
      await payload.create({ collection: 'automation-rules' as any, data: rule as any, overrideAccess: true })
      rulesCreated++
    }
  }
  summary.automationRulesCreated = rulesCreated

  // 4. Macros (seed only when empty)
  const existingMacros = await payload.find({ collection: 'macros' as any, limit: 1, depth: 0, overrideAccess: true })
  let macrosCreated = 0
  if (existingMacros.totalDocs === 0) {
    for (const macro of STARTER_MACROS) {
      await payload.create({ collection: 'macros' as any, data: macro as any, overrideAccess: true })
      macrosCreated++
    }
  }
  summary.macrosCreated = macrosCreated

  // 5. Support Team (seed only when empty)
  const existingTeams = await payload.find({ collection: 'support-teams' as any, limit: 1, depth: 0, overrideAccess: true })
  let teamsCreated = 0
  if (existingTeams.totalDocs === 0) {
    const admins = await payload.find({
      collection: 'users',
      where: { role: { equals: 'admin' } },
      limit: 10,
      depth: 0,
      overrideAccess: true,
    })
    await payload.create({
      collection: 'support-teams' as any,
      data: {
        name: 'DU Central Helpdesk',
        description: 'Primary support triage and grievance resolution team.',
        members: admins.docs.map((u) => u.id),
      } as any,
      overrideAccess: true,
    })
    teamsCreated++
  }
  summary.supportTeamsCreated = teamsCreated

  // 6. Optional navigation wiring into live du-header / du-footer
  if (wireNav) {
    const header = (await payload.findGlobal({ slug: 'du-header' as any, depth: 0 })) as any
    const quickLinks = Array.isArray(header?.utility?.quickLinks) ? [...header.utility.quickLinks] : []
    if (!quickLinks.some((l: any) => l?.url === '/support')) {
      quickLinks.push({ label: 'Helpdesk', url: '/support' })
      await payload.updateGlobal({
        slug: 'du-header' as any,
        data: { utility: { ...header.utility, quickLinks } } as any,
      })
      summary.headerUpdated = true
    }

    const footer = (await payload.findGlobal({ slug: 'du-footer' as any, depth: 0 })) as any
    const legalLinks = Array.isArray(footer?.bottomBar?.legalLinks) ? [...footer.bottomBar.legalLinks] : []
    let footerChanged = false
    if (!legalLinks.some((l: any) => l?.url === '/support')) {
      legalLinks.push({ label: 'Support Portal', url: '/support' })
      footerChanged = true
    }
    if (!legalLinks.some((l: any) => l?.url === '/support/faq')) {
      legalLinks.push({ label: 'Support FAQ', url: '/support/faq' })
      footerChanged = true
    }
    if (footerChanged) {
      await payload.updateGlobal({
        slug: 'du-footer' as any,
        data: { bottomBar: { ...footer.bottomBar, legalLinks } } as any,
      })
      summary.footerUpdated = true
    }
  }

  console.log(JSON.stringify({ ok: true, summary }, null, 2))
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
