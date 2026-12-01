/** Pure client/server URL normalization helpers for links stored in CMS globals & blocks. */

const SCHEME_OR_PREFIX_RE = /^(https?:|mailto:|tel:|\/\/|#|\?|\/)/i

/**
 * Clean a CMS link/URL field:
 * - trims whitespace & tabs (fixes `" /administration"` or `"/central-placement "`)
 * - upgrades bare `www.` domains to `https://www....`
 * - ensures bare internal page slugs (`"about-du/du-naac"`) start with `/`
 * - preserves `/`, `#`, `?`, `http://`, `https://`, `mailto:`, `tel:`, and `//`
 */
export function cleanHref(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const u = raw.trim()
  if (!u) return ''
  if (/^www\./i.test(u)) return `https://${u}`
  if (SCHEME_OR_PREFIX_RE.test(u)) return u
  return `/${u.replace(/^\/+/, '')}`
}

/** True for external / protocol URLs that must render as `<a>` rather than Next `<Link>`. */
export function isExternalHref(href: string): boolean {
  return /^(https?:|\/\/|mailto:|tel:)/i.test(href)
}
