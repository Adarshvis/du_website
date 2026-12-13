export type SupportCategoryKey = 'question' | 'content' | 'bug' | 'feature' | 'hosting'

export interface SupportCategoryMeta {
  value: SupportCategoryKey
  label: string
  shortLabel: string
  desc: string
  icon: string
}

export interface SupportPortalConfig {
  enabled: boolean
  portalTitle: string
  portalSubtitle: string
  helpHeading: string
  helpBody: string
  newTicketLabel: string
  trackLabel: string
  faqLabel: string
  supportEmail: string
  supportPhone: string
  orgLabel: string
  orgPlaceholder: string
  categories: SupportCategoryMeta[]
}

export const DEFAULT_SUPPORT_CATEGORIES: SupportCategoryMeta[] = [
  {
    value: 'question',
    label: 'General / Admissions & Exams',
    shortLabel: 'Inquiry',
    desc: 'Admissions, exams, general help',
    icon: '💬',
  },
  {
    value: 'content',
    label: 'Website / Syllabus / Notice',
    shortLabel: 'Content',
    desc: 'Page, notice, or syllabus fix',
    icon: '📝',
  },
  {
    value: 'bug',
    label: 'Technical / Portal Issue',
    shortLabel: 'Issue',
    desc: 'Broken link or portal error',
    icon: '🐛',
  },
  {
    value: 'feature',
    label: 'New Service / Request',
    shortLabel: 'Request',
    desc: 'Enhancement or new service',
    icon: '✨',
  },
  {
    value: 'hosting',
    label: 'Account / Email / Access',
    shortLabel: 'Access',
    desc: 'Login, email, or access issue',
    icon: '🌐',
  },
]

const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v.trim().length > 0 ? v.trim() : fallback

/**
 * Resolve Support Portal copy, contact fallbacks, and DU category labels from
 * `SiteSettings.supportPortal`, falling back to safe DU defaults.
 */
export function resolveSupportPortalConfig(settings?: unknown): SupportPortalConfig {
  const sp = ((settings as { supportPortal?: Record<string, unknown> } | null | undefined)?.supportPortal || {}) as Record<
    string,
    unknown
  >
  const cat = ((sp.cat as Record<string, unknown> | undefined) || {}) as Record<string, unknown>

  const categoryOverrides: Record<SupportCategoryKey, { labelKey: string; descKey: string }> = {
    question: { labelKey: 'questionLabel', descKey: 'questionDesc' },
    content: { labelKey: 'contentLabel', descKey: 'contentDesc' },
    bug: { labelKey: 'bugLabel', descKey: 'bugDesc' },
    feature: { labelKey: 'featureLabel', descKey: 'featureDesc' },
    hosting: { labelKey: 'hostingLabel', descKey: 'hostingDesc' },
  }

  return {
    enabled: sp.enabled !== false,
    portalTitle: str(sp.portalTitle, 'DU Support & Helpdesk'),
    portalSubtitle: str(
      sp.portalSubtitle,
      'Submit support requests, report an issue, or track an existing query. Our team will respond as soon as possible.',
    ),
    helpHeading: str(sp.helpHeading, 'Need Help or Want to Report an Issue?'),
    helpBody: str(
      sp.helpBody,
      'Browse our Knowledge Base FAQs or submit a tracked support ticket to receive email updates from the University support team.',
    ),
    newTicketLabel: str(sp.newTicketLabel, 'Submit a Support Ticket'),
    trackLabel: str(sp.trackLabel, 'Track My Tickets'),
    faqLabel: str(sp.faqLabel, 'Browse FAQ / Help'),
    supportEmail: str(sp.supportEmail, process.env.SUPPORT_EMAIL || 'support@du.ac.in'),
    supportPhone: str(sp.supportPhone, process.env.NEXT_PUBLIC_SUPPORT_PHONE || ''),
    orgLabel: str(sp.orgLabel, 'Department / College / Roll No.'),
    orgPlaceholder: str(sp.orgPlaceholder, 'e.g. Department of Computer Science or Roll No.'),
    categories: DEFAULT_SUPPORT_CATEGORIES.map((base) => {
      const keys = categoryOverrides[base.value]
      const label = str(cat[keys.labelKey], base.label)
      return {
        ...base,
        label,
        shortLabel: label.split('/')[0]?.trim() || base.shortLabel,
        desc: str(cat[keys.descKey], base.desc),
      }
    }),
  }
}
