import OPTIONS_DATA from '@/data/du/grievance-options.json'

export type GrievanceFieldType =
  | 'text'
  | 'tel'
  | 'email'
  | 'textarea'
  | 'select'
  | 'searchable-select'
  | 'file'

export type GrievanceVisibilityRule =
  | 'all'
  | 'student_only'
  | 'non_student'
  | 'employee_and_student'
  | 'employee_only'
  | 'when_upload_yes'

export interface GrievanceFieldConfig {
  id?: string
  key: string
  label: string
  fieldType: GrievanceFieldType
  enabled: boolean
  required: boolean
  visibleFor: GrievanceVisibilityRule
  width: 'half' | 'full'
  placeholder?: string
  helpText?: string
  maxWords?: number | null
}

export interface GrievanceOptionItem {
  value: string
  label: string
  enabled?: boolean
}

export interface GrievanceOrgUnitItem {
  code: string
  label: string
  studentLevels?: string
}

export interface GrievanceCategoryGroupItem {
  value: string
  label: string
  memberTypes?: string
}

export interface GrievanceCategoryItem {
  value: string
  label: string
  groupValue?: string
  memberTypes?: string
}

export interface GrievanceHelpLink {
  label: string
  url: string
  note?: string
  newTab?: boolean
}

export interface DuGrievanceConfig {
  seeded: boolean
  pageHeading: string
  kicker: string
  intro: string
  sectionHeading: string
  infoBanner: string
  declarationText: string
  requireDeclaration: boolean
  showTrackerTab: boolean
  trackerHeading: string
  trackerIntro: string
  fields: GrievanceFieldConfig[]
  memberTypes: GrievanceOptionItem[]
  studentLevels: GrievanceOptionItem[]
  colleges: GrievanceOptionItem[]
  organizationUnits: GrievanceOrgUnitItem[]
  categoryGroups: GrievanceCategoryGroupItem[]
  categories: GrievanceCategoryItem[]
  grievanceLevels: GrievanceOptionItem[]
  grievancePriorities: GrievanceOptionItem[]
  helpLinks: GrievanceHelpLink[]
  otp: {
    enabled: boolean
    expiryMinutes: number
    resendCooldownSeconds: number
    sendButtonLabel: string
    verifyButtonLabel: string
    otpFieldLabel: string
    verifiedMessage: string
    emailSubject: string
    emailIntro: string
  }
  attachments: {
    maxSizeMB: number
    allowedExtensions: string
  }
  buttons: {
    submitLabel: string
    resetLabel: string
    successHeading: string
    successMessage: string
  }
  notifications: {
    sendApplicantConfirmation: boolean
    confirmationSubject: string
    sendStatusUpdateEmail: boolean
    adminAlertEmails: string
    adminAlertSubject: string
    createAdminNotification: boolean
    createSupportTicket: boolean
  }
}

export const DEFAULT_GRIEVANCE_FIELDS: GrievanceFieldConfig[] = [
  {
    key: 'memberType',
    label: 'Member Type',
    fieldType: 'select',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Select Member Type',
  },
  {
    key: 'memberId',
    label: 'Enrollment Number / Employee ID',
    fieldType: 'text',
    enabled: true,
    required: true,
    visibleFor: 'employee_and_student',
    width: 'half',
    placeholder: 'Enter Enrollment Number or Employee ID',
  },
  {
    key: 'rollNo',
    label: 'Roll Number',
    fieldType: 'text',
    enabled: true,
    required: true,
    visibleFor: 'student_only',
    width: 'half',
    placeholder: 'Enter University Examination Roll Number',
  },
  {
    key: 'applicantName',
    label: "Applicant's Name",
    fieldType: 'text',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Enter full name',
  },
  {
    key: 'contactNo',
    label: 'Contact Number',
    fieldType: 'tel',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: '10-digit mobile number',
  },
  {
    key: 'email',
    label: 'Email ID',
    fieldType: 'email',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Enter active email address for OTP verification',
  },
  {
    key: 'address',
    label: 'Correspondence Address',
    fieldType: 'textarea',
    enabled: true,
    required: false,
    visibleFor: 'all',
    width: 'full',
    placeholder: 'Enter residential or hostel correspondence address',
  },
  {
    key: 'programme',
    label: 'Programme / Class',
    fieldType: 'text',
    enabled: true,
    required: true,
    visibleFor: 'student_only',
    width: 'half',
    placeholder: 'e.g. B.A. (Hons.) Economics, M.Sc. Computer Science',
  },
  {
    key: 'college',
    label: 'College / Institution',
    fieldType: 'searchable-select',
    enabled: true,
    required: true,
    visibleFor: 'student_only',
    width: 'half',
    placeholder: 'Search or select DU College / Institution',
  },
  {
    key: 'studentLevel',
    label: 'UG / PG / Research',
    fieldType: 'select',
    enabled: true,
    required: true,
    visibleFor: 'student_only',
    width: 'half',
    placeholder: 'Select Academic Level',
  },
  {
    key: 'studentOu',
    label: 'Organization Unit',
    fieldType: 'searchable-select',
    enabled: true,
    required: true,
    visibleFor: 'student_only',
    width: 'half',
    placeholder: 'Search or select Organization Unit',
  },
  {
    key: 'departmentOu',
    label: 'Department / Branch / Unit',
    fieldType: 'searchable-select',
    enabled: true,
    required: true,
    visibleFor: 'non_student',
    width: 'half',
    placeholder: 'Search or select Department / Section',
  },
  {
    key: 'categoryGroup',
    label: 'Group',
    fieldType: 'select',
    enabled: true,
    required: false,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'All Groups (optional filter)',
    helpText: 'Choose a group to narrow the Grievance Category list.',
  },
  {
    key: 'category',
    label: 'Grievance Category',
    fieldType: 'select',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Select Grievance Category',
  },
  {
    key: 'grievanceLevel',
    label: 'Grievance Level',
    fieldType: 'select',
    enabled: true,
    required: false,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Select Grievance Level',
  },
  {
    key: 'grievancePriority',
    label: 'Grievance Priority',
    fieldType: 'select',
    enabled: true,
    required: false,
    visibleFor: 'all',
    width: 'half',
    placeholder: 'Select Grievance Priority',
  },
  {
    key: 'description',
    label: 'Description',
    fieldType: 'textarea',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'full',
    placeholder: 'Enter description of the grievance (not more than 200 words)',
    maxWords: 200,
  },
  {
    key: 'solution',
    label: 'Proposed Solution',
    fieldType: 'textarea',
    enabled: true,
    required: false,
    visibleFor: 'all',
    width: 'full',
    placeholder: 'Enter proposed solution, if any (not more than 200 words)',
    maxWords: 200,
  },
  {
    key: 'hasUpload',
    label: 'Upload Supporting Document?',
    fieldType: 'select',
    enabled: true,
    required: true,
    visibleFor: 'all',
    width: 'half',
    placeholder: '-- Select --',
  },
  {
    key: 'document',
    label: 'Supporting Document',
    fieldType: 'file',
    enabled: true,
    required: false,
    visibleFor: 'when_upload_yes',
    width: 'half',
    helpText: 'Allowed formats: PDF, JPG, JPEG, PNG (up to 10 MB).',
  },
]

export const DEFAULT_MEMBER_TYPES: GrievanceOptionItem[] = [
  { value: '12', label: 'Student', enabled: true },
  { value: '11', label: 'Employee', enabled: true },
  { value: '14', label: 'Employee (Non-Teaching)', enabled: true },
  { value: '13', label: 'Guest', enabled: true },
]

export const DEFAULT_STUDENT_LEVELS: GrievanceOptionItem[] = [
  { value: 'UG', label: 'UG', enabled: true },
  { value: 'PG', label: 'PG', enabled: true },
  { value: 'RESEARCH', label: 'RESEARCH', enabled: true },
]

export const DEFAULT_GRIEVANCE_LEVELS: GrievanceOptionItem[] = [
  { value: '100', label: 'Routine', enabled: true },
  { value: '105', label: 'Mild', enabled: true },
  { value: '109', label: 'Severe', enabled: true },
]

export const DEFAULT_GRIEVANCE_PRIORITIES: GrievanceOptionItem[] = [
  { value: '2', label: 'Low', enabled: true },
  { value: '5', label: 'Medium', enabled: true },
  { value: '9', label: 'High', enabled: true },
]

export const DEFAULT_HELP_LINKS: GrievanceHelpLink[] = [
  {
    label: 'UGC Regulations for Redressal of Grievances of Students, 2023',
    url: 'https://www.ugc.gov.in/pdfnews/4675881_Regulation.pdf',
    note: 'Statutory guidelines issued by University Grants Commission',
    newTab: true,
  },
  {
    label: 'DU Student Grievance Redressal Committee (SGRC) Notification',
    url: 'https://www.du.ac.in/uploads/new-web/31052023_sgrc-notification-2023-rep.pdf',
    note: 'Official constitution and committee details',
    newTab: true,
  },
  {
    label: 'UGC e-Samadhan Portal',
    url: 'https://samadhaan.ugc.ac.in/',
    note: 'Centralized UGC online grievance monitoring system',
    newTab: true,
  },
  {
    label: 'SC / ST Student Grievance Redressal Guidelines',
    url: 'http://www.du.ac.in/du/uploads/sc_st_Grievance_1.pdf',
    note: 'University of Delhi cell & nodal procedures',
    newTab: true,
  },
  {
    label: 'Anti-Ragging Helpdesk & Compliance',
    url: '/anti-ragging',
    note: 'University anti-ragging helpline and undertakings',
    newTab: false,
  },
  {
    label: 'Internal Complaints Committee (ICC)',
    url: '/internal-complaints-committee-icc',
    note: 'Protection and redressal mechanism on campus',
    newTab: false,
  },
]

export const DEFAULT_DU_GRIEVANCE_SETTINGS: DuGrievanceConfig = {
  seeded: true,
  pageHeading: 'Student Grievance Redressal',
  kicker: 'University of Delhi · Public Grievance Redressal Portal',
  intro:
    'Submit academic, examination, admission, fee, hostel, or administrative grievances online for time-bound review by the concerned University branch, Department, or College.',
  sectionHeading: 'Register a New Grievance',
  infoBanner:
    'Please fill in all required details accurately. An OTP will be sent to your email address for verification before you can submit the grievance.',
  declarationText:
    'I hereby declare that the information/document provided above is correct. I shall be responsible for furnishing any wrong information/document.',
  requireDeclaration: true,
  showTrackerTab: true,
  trackerHeading: 'Track Submitted Grievance',
  trackerIntro:
    'Enter your Grievance Reference Number (for example, DU-GRV-2026-0001) along with the Email ID used during submission to check real-time status.',
  fields: DEFAULT_GRIEVANCE_FIELDS,
  memberTypes: DEFAULT_MEMBER_TYPES,
  studentLevels: DEFAULT_STUDENT_LEVELS,
  colleges: (OPTIONS_DATA.colleges || []).map((c) => ({ ...c, enabled: true })),
  organizationUnits: OPTIONS_DATA.organizationUnits || [],
  categoryGroups: OPTIONS_DATA.categoryGroups || [],
  categories: OPTIONS_DATA.categories || [],
  grievanceLevels: DEFAULT_GRIEVANCE_LEVELS,
  grievancePriorities: DEFAULT_GRIEVANCE_PRIORITIES,
  helpLinks: DEFAULT_HELP_LINKS,
  otp: {
    enabled: true,
    expiryMinutes: 10,
    resendCooldownSeconds: 60,
    sendButtonLabel: 'Get OTP',
    verifyButtonLabel: 'Verify OTP',
    otpFieldLabel: 'Enter Email OTP',
    verifiedMessage: 'Email verified successfully. You may now submit your grievance.',
    emailSubject: 'University of Delhi — Grievance Verification OTP',
    emailIntro: 'Use the One-Time Password (OTP) below to verify your email address before submitting your grievance.',
  },
  attachments: {
    maxSizeMB: 10,
    allowedExtensions: 'jpg,jpeg,pdf,png',
  },
  buttons: {
    submitLabel: 'Submit Grievance',
    resetLabel: 'Cancel / Reset',
    successHeading: 'Grievance Registered Successfully',
    successMessage:
      'Your grievance has been recorded and forwarded to the Grievance Redressal Desk. Please preserve your Reference Number below for tracking.',
  },
  notifications: {
    sendApplicantConfirmation: true,
    confirmationSubject: 'DU Grievance Confirmation — Reference {{ref}}',
    sendStatusUpdateEmail: true,
    adminAlertEmails: '',
    adminAlertSubject: 'New Student Grievance Submitted — {{ref}}',
    createAdminNotification: true,
    createSupportTicket: false,
  },
}

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' && v.trim() ? v.trim() : fallback)

/**
 * Merges the Admin global (`du-grievance-settings`) with defaults and optional block-level overrides.
 * Once the global has been seeded or saved in Admin (`seeded === true`), array fields are read directly
 * from the CMS document so deleting/editing/disabling options in `/du-admin` takes exact effect.
 */
export function resolveDuGrievanceConfig(
  globalDoc?: Record<string, any> | null,
  blockOverride?: Record<string, any> | null,
): DuGrievanceConfig {
  const g = globalDoc || {}
  const b = blockOverride || {}
  const useStoredArrays = Boolean(g.seeded)

  const pickArr = <T>(stored: unknown, fallback: T[]): T[] => {
    if (Array.isArray(stored)) {
      if (useStoredArrays || stored.length > 0) return stored as T[]
    }
    return fallback
  }

  return {
    seeded: Boolean(g.seeded),
    pageHeading: str(b.title, str(g.pageHeading, DEFAULT_DU_GRIEVANCE_SETTINGS.pageHeading)),
    kicker: str(b.kicker, str(g.kicker, DEFAULT_DU_GRIEVANCE_SETTINGS.kicker)),
    intro: str(b.intro, str(g.intro, DEFAULT_DU_GRIEVANCE_SETTINGS.intro)),
    sectionHeading: str(b.sectionHeading, str(g.sectionHeading, DEFAULT_DU_GRIEVANCE_SETTINGS.sectionHeading)),
    infoBanner: str(g.infoBanner, DEFAULT_DU_GRIEVANCE_SETTINGS.infoBanner),
    declarationText: str(g.declarationText, DEFAULT_DU_GRIEVANCE_SETTINGS.declarationText),
    requireDeclaration:
      typeof g.requireDeclaration === 'boolean' ? g.requireDeclaration : DEFAULT_DU_GRIEVANCE_SETTINGS.requireDeclaration,
    showTrackerTab:
      typeof g.showTrackerTab === 'boolean' ? g.showTrackerTab : DEFAULT_DU_GRIEVANCE_SETTINGS.showTrackerTab,
    trackerHeading: str(g.trackerHeading, DEFAULT_DU_GRIEVANCE_SETTINGS.trackerHeading),
    trackerIntro: str(g.trackerIntro, DEFAULT_DU_GRIEVANCE_SETTINGS.trackerIntro),
    fields: pickArr(g.fields, DEFAULT_DU_GRIEVANCE_SETTINGS.fields),
    memberTypes: pickArr(g.memberTypes, DEFAULT_DU_GRIEVANCE_SETTINGS.memberTypes),
    studentLevels: pickArr(g.studentLevels, DEFAULT_DU_GRIEVANCE_SETTINGS.studentLevels),
    colleges: pickArr(g.colleges, DEFAULT_DU_GRIEVANCE_SETTINGS.colleges),
    organizationUnits: pickArr(g.organizationUnits, DEFAULT_DU_GRIEVANCE_SETTINGS.organizationUnits),
    categoryGroups: pickArr(g.categoryGroups, DEFAULT_DU_GRIEVANCE_SETTINGS.categoryGroups),
    categories: pickArr(g.categories, DEFAULT_DU_GRIEVANCE_SETTINGS.categories),
    grievanceLevels: pickArr(g.grievanceLevels, DEFAULT_DU_GRIEVANCE_SETTINGS.grievanceLevels),
    grievancePriorities: pickArr(g.grievancePriorities, DEFAULT_DU_GRIEVANCE_SETTINGS.grievancePriorities),
    helpLinks: pickArr(g.helpLinks, DEFAULT_DU_GRIEVANCE_SETTINGS.helpLinks),
    otp: {
      enabled: typeof g.otp?.enabled === 'boolean' ? g.otp.enabled : DEFAULT_DU_GRIEVANCE_SETTINGS.otp.enabled,
      expiryMinutes:
        typeof g.otp?.expiryMinutes === 'number' && g.otp.expiryMinutes > 0
          ? g.otp.expiryMinutes
          : DEFAULT_DU_GRIEVANCE_SETTINGS.otp.expiryMinutes,
      resendCooldownSeconds:
        typeof g.otp?.resendCooldownSeconds === 'number' && g.otp.resendCooldownSeconds >= 0
          ? g.otp.resendCooldownSeconds
          : DEFAULT_DU_GRIEVANCE_SETTINGS.otp.resendCooldownSeconds,
      sendButtonLabel: str(g.otp?.sendButtonLabel, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.sendButtonLabel),
      verifyButtonLabel: str(g.otp?.verifyButtonLabel, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.verifyButtonLabel),
      otpFieldLabel: str(g.otp?.otpFieldLabel, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.otpFieldLabel),
      verifiedMessage: str(g.otp?.verifiedMessage, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.verifiedMessage),
      emailSubject: str(g.otp?.emailSubject, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.emailSubject),
      emailIntro: str(g.otp?.emailIntro, DEFAULT_DU_GRIEVANCE_SETTINGS.otp.emailIntro),
    },
    attachments: {
      maxSizeMB:
        typeof g.attachments?.maxSizeMB === 'number' && g.attachments.maxSizeMB > 0
          ? g.attachments.maxSizeMB
          : DEFAULT_DU_GRIEVANCE_SETTINGS.attachments.maxSizeMB,
      allowedExtensions: str(
        g.attachments?.allowedExtensions,
        DEFAULT_DU_GRIEVANCE_SETTINGS.attachments.allowedExtensions,
      ),
    },
    buttons: {
      submitLabel: str(g.buttons?.submitLabel, DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.submitLabel),
      resetLabel: str(g.buttons?.resetLabel, DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.resetLabel),
      successHeading: str(g.buttons?.successHeading, DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.successHeading),
      successMessage: str(g.buttons?.successMessage, DEFAULT_DU_GRIEVANCE_SETTINGS.buttons.successMessage),
    },
    notifications: {
      sendApplicantConfirmation:
        typeof g.notifications?.sendApplicantConfirmation === 'boolean'
          ? g.notifications.sendApplicantConfirmation
          : DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.sendApplicantConfirmation,
      confirmationSubject: str(
        g.notifications?.confirmationSubject,
        DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.confirmationSubject,
      ),
      sendStatusUpdateEmail:
        typeof g.notifications?.sendStatusUpdateEmail === 'boolean'
          ? g.notifications.sendStatusUpdateEmail
          : DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.sendStatusUpdateEmail,
      adminAlertEmails: str(g.notifications?.adminAlertEmails, ''),
      adminAlertSubject: str(
        g.notifications?.adminAlertSubject,
        DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.adminAlertSubject,
      ),
      createAdminNotification:
        typeof g.notifications?.createAdminNotification === 'boolean'
          ? g.notifications.createAdminNotification
          : DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.createAdminNotification,
      createSupportTicket:
        typeof g.notifications?.createSupportTicket === 'boolean'
          ? g.notifications.createSupportTicket
          : DEFAULT_DU_GRIEVANCE_SETTINGS.notifications.createSupportTicket,
    },
  }
}

export function isGrievanceFieldVisible(
  rule: GrievanceVisibilityRule | string | undefined,
  memberTypeValue: string,
  hasUploadValue: string,
): boolean {
  const mt = String(memberTypeValue || '').trim()
  const isStudent = mt === '12' || mt.toLowerCase() === 'student'
  const isGuest = mt === '13' || mt.toLowerCase() === 'guest'
  const isEmployee = mt === '11' || mt === '14' || mt.toLowerCase().includes('employee')

  switch (rule) {
    case 'student_only':
      return isStudent
    case 'non_student':
      return Boolean(mt) && !isStudent
    case 'employee_and_student':
      return Boolean(mt) && !isGuest
    case 'employee_only':
      return isEmployee
    case 'when_upload_yes':
      return hasUploadValue === '1' || hasUploadValue.toLowerCase() === 'yes'
    case 'all':
    default:
      return true
  }
}

export function countWords(value: string): number {
  const clean = value.trim()
  if (!clean) return 0
  return clean.split(/\s+/).filter(Boolean).length
}
