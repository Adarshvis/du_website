import fs from 'fs'
import path from 'path'

export type ExtractedPage = {
  slug: string
  title: string
  metaDescription: string
  breadcrumbs: { label: string; url: string }[]
  customStyles: string
  contentHtml: string
  contentClassName: string
  filePath: string
}

const PROTO_DIR = path.join(process.cwd(), 'proto')

/**
 * Normalizes relative URLs (assets and internal HTML pages) to root-relative Next.js URLs.
 */
export function normalizePrototypeHtml(html: string, pageDir: string): string {
  let res = html

  // 1. Rewrite asset references to root /assets/...
  res = res.replace(/(\.\.\/)+assets\//g, '/assets/')
  res = res.replace(/(['"(])assets\//g, '$1/assets/')

  // 2. Rewrite internal href links
  res = res.replace(/href=(["'])([^"']+)\1/g, (match, quote, href: string) => {
    // Leave external links, anchors, tel, mailto, javascript untouched
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#') ||
      href.startsWith('javascript:')
    ) {
      return match
    }

    // Strip anchor temporarily if present
    const hashIndex = href.indexOf('#')
    let base = hashIndex !== -1 ? href.slice(0, hashIndex) : href
    const hash = hashIndex !== -1 ? href.slice(hashIndex) : ''

    // If link is only an anchor
    if (!base) {
      return `href=${quote}${hash}${quote}`
    }

    // Resolve relative path relative to the page's directory
    let target = base
    if (target.startsWith('../') || target.startsWith('./') || !target.startsWith('/')) {
      // Relative path: resolve against pageDir
      const resolved = path.posix.normalize(path.posix.join('/', pageDir, target))
      target = resolved
    }

    // Clean .html and /index.html endings
    target = target.replace(/\/index\.html$/, '')
    target = target.replace(/\/index$/, '')
    target = target.replace(/\.html$/, '')

    if (!target || target === '') {
      target = '/'
    }

    return `href=${quote}${target}${hash}${quote}`
  })

  return res
}

/**
 * Normalizes page-specific <style> content (rewriting url(...) asset paths).
 */
export function normalizePrototypeStyles(css: string): string {
  let res = css
  res = res.replace(/url\((['"]?)(\.\.\/)+assets\//g, 'url($1/assets/')
  res = res.replace(/url\((['"]?)assets\//g, 'url($1/assets/')
  return res
}

/**
 * Extracts page components, metadata, styles, and content from a prototype HTML file.
 */
export function parsePrototypeHtmlFile(filePath: string, slug: string): ExtractedPage | null {
  if (!fs.existsSync(filePath)) return null

  const rawHtml = fs.readFileSync(filePath, 'utf8')

  // Derive directory of the page inside proto
  const relPath = path.relative(PROTO_DIR, filePath).replace(/\\/g, '/')
  const pageDir = path.dirname(relPath) === '.' ? '' : path.dirname(relPath)

  // 1. Title
  const titleMatch = rawHtml.match(/<title>([^<]*)<\/title>/i)
  let title = titleMatch ? titleMatch[1].trim() : 'University of South Florida'
  title = title.replace(/\s*\|\s*University of South Florida.*$/i, '').trim()
  if (!title) title = 'University of South Florida'

  // 2. Meta Description
  const descMatch = rawHtml.match(/<meta[^>]*name=["']Description["'][^>]*content=["']([^"']*)["']/i) ||
    rawHtml.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']Description["']/i)
  const metaDescription = descMatch ? descMatch[1].trim() : ''

  // 3. Custom Styles in <head>
  const styleBlocks: string[] = []
  const headMatch = rawHtml.match(/<head[^>]*>([\s\S]*?)<\/head>/i)
  if (headMatch) {
    const headContent = headMatch[1]
    const styleMatches = headContent.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)
    for (const match of styleMatches) {
      if (match[1] && match[1].trim()) {
        styleBlocks.push(normalizePrototypeStyles(match[1].trim()))
      }
    }
  }
  const customStyles = styleBlocks.join('\n\n')

  // 4. Content container
  const contentStartMatch = rawHtml.match(/<div id=["']content["'][^>]*>/i)
  const footerStart = rawHtml.indexOf('<footer')

  let contentHtml = ''
  let contentClassName = 'content'

  if (contentStartMatch && contentStartMatch.index !== undefined && footerStart !== -1) {
    const classMatch = contentStartMatch[0].match(/class=["']([^"']*)["']/i)
    if (classMatch && classMatch[1]) {
      contentClassName = classMatch[1]
    }
    const startOfInner = contentStartMatch.index + contentStartMatch[0].length
    let rawInner = rawHtml.substring(startOfInner, footerStart).trim()
    rawInner = rawInner.replace(/<\/div>\s*$/, '')
    contentHtml = normalizePrototypeHtml(rawInner, pageDir)
  } else if (contentStartMatch && contentStartMatch.index !== undefined) {
    const classMatch = contentStartMatch[0].match(/class=["']([^"']*)["']/i)
    if (classMatch && classMatch[1]) {
      contentClassName = classMatch[1]
    }
    const bodyEnd = rawHtml.indexOf('</body>')
    const startOfInner = contentStartMatch.index + contentStartMatch[0].length
    let rawInner = rawHtml.substring(startOfInner, bodyEnd !== -1 ? bodyEnd : undefined).trim()
    rawInner = rawInner.replace(/<\/div>\s*$/, '')
    contentHtml = normalizePrototypeHtml(rawInner, pageDir)
  }

  // 5. Breadcrumbs
  const breadcrumbs: { label: string; url: string }[] = []
  const breadcrumbsBlock = contentHtml.match(/<nav[^>]*class=["'][^"']*breadcrumbs[^"']*["'][^>]*>([\s\S]*?)<\/nav>/i)
  if (breadcrumbsBlock) {
    const itemMatches = breadcrumbsBlock[1].matchAll(/<li[^>]*class=["'][^"']*breadcrumb_item[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)
    for (const m of itemMatches) {
      const linkMatch = m[1].match(/<a[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/i)
      if (linkMatch) {
        const text = linkMatch[2].replace(/<[^>]*>/g, '').trim()
        if (text) breadcrumbs.push({ label: text, url: linkMatch[1] })
      } else {
        const text = m[1].replace(/<[^>]*>/g, '').trim()
        if (text) breadcrumbs.push({ label: text, url: '' })
      }
    }
  }

  return {
    slug,
    title,
    metaDescription,
    breadcrumbs,
    customStyles,
    contentHtml,
    contentClassName,
    filePath,
  }
}

/**
 * Finds the prototype file on disk for a given URL slug.
 */
export function findPrototypeFile(slugPath: string): { filePath: string; slug: string } | null {
  // Normalize slugPath
  const cleanSlug = slugPath.replace(/^\/+|\/+$/g, '')

  // Candidate file paths
  const candidates = [
    { file: path.join(PROTO_DIR, `${cleanSlug}.html`), slug: cleanSlug },
    { file: path.join(PROTO_DIR, cleanSlug, 'index.html'), slug: cleanSlug },
    { file: path.join(PROTO_DIR, cleanSlug), slug: cleanSlug },
  ]

  for (const c of candidates) {
    if (fs.existsSync(c.file) && fs.statSync(c.file).isFile()) {
      return { filePath: c.file, slug: cleanSlug }
    }
  }

  return null
}

/**
 * Returns all primary website pages from proto/ (excluding components and layouts partials).
 */
export function getAllPrototypePages(): ExtractedPage[] {
  const pages: ExtractedPage[] = []

  function scanDir(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)

      // Exclude partials folders
      if (entry.isDirectory()) {
        if (entry.name === 'components' || entry.name === 'layouts' || entry.name === 'assets') {
          continue
        }
        scanDir(fullPath)
      } else if (entry.isFile() && entry.name.endsWith('.html')) {
        const rel = path.relative(PROTO_DIR, fullPath).replace(/\\/g, '/')
        // Determine slug
        let slug = rel
        if (slug === 'index.html') {
          slug = 'home'
        } else if (slug.endsWith('/index.html')) {
          slug = slug.replace(/\/index\.html$/, '')
        } else {
          slug = slug.replace(/\.html$/, '')
        }

        const page = parsePrototypeHtmlFile(fullPath, slug)
        if (page) {
          pages.push(page)
        }
      }
    }
  }

  scanDir(PROTO_DIR)
  return pages
}
