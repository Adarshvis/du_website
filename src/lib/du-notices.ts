/**
 * Template 5 notices: the categories and the automatic rules, in one place.
 * Used by the Notices collection (admin) and by the home tabs, /news and /events (site).
 *
 * Rules (decided Dec 2026):
 * - Every notice has exactly one category; there is no default and no "All" category.
 * - "Latest" is not a category: a notice is ticked "Also show in Latest".
 * - "New" shows by itself for NEW_DAYS days after the posting date.
 * - A notice is archived by itself once a new academic session starts (1 October).
 * - A home tab shows only if its category has a notice from the last TAB_FRESH_MONTHS months.
 * - Home tabs show the newest HOME_LIMIT notices; pinned ones first.
 */

export const NOTICE_CATEGORIES = [
  { value: 'notifications', label: 'Notifications' },
  { value: 'press-releases', label: 'Press Releases' },
  { value: 'spotlight', label: 'Spotlight' },
  { value: 'lecture-series', label: 'Lecture Series' },
  { value: 'in-media', label: 'In Media' },
  { value: 'exams-results', label: 'Exams & Results' },
  { value: 'events', label: 'Events' },
] as const

export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number]['value']

/** Home tab order: Latest first, then the categories; Events has its own box. */
export const HOME_TAB_ORDER = ['latest', 'notifications', 'press-releases', 'spotlight', 'lecture-series', 'in-media', 'exams-results'] as const

export const NEW_DAYS = 7
export const HOME_LIMIT = 20
export const TAB_FRESH_MONTHS = 12
/** Academic session starts on 1 October (month index 9). */
export const SESSION_START_MONTH = 9

export const categoryLabel = (value?: string | null): string =>
  value === 'latest' ? 'Latest' : NOTICE_CATEGORIES.find((c) => c.value === value)?.label || ''

/** Start of the current academic session (1 October of this year, or of last year before October). */
export function sessionStart(now: Date = new Date()): Date {
  const y = now.getMonth() >= SESSION_START_MONTH ? now.getFullYear() : now.getFullYear() - 1
  return new Date(y, SESSION_START_MONTH, 1)
}

export function isNew(postedOn?: string | Date | null, now: Date = new Date()): boolean {
  if (!postedOn) return false
  const t = new Date(postedOn).getTime()
  return now.getTime() - t >= 0 && now.getTime() - t < NEW_DAYS * 864e5
}

export function isArchived(postedOn?: string | Date | null, now: Date = new Date()): boolean {
  if (!postedOn) return false
  return new Date(postedOn).getTime() < sessionStart(now).getTime()
}

/** A home tab is shown only when its newest notice is from the last TAB_FRESH_MONTHS months. */
export function isTabFresh(newestPostedOn?: string | Date | null, now: Date = new Date()): boolean {
  if (!newestPostedOn) return false
  const cutoff = new Date(now)
  cutoff.setMonth(cutoff.getMonth() - TAB_FRESH_MONTHS)
  return new Date(newestPostedOn).getTime() >= cutoff.getTime()
}
