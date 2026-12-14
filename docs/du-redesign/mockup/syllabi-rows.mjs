// Every row DU shows on a Courses & Syllabi page, the way Template 5's content seed reads it
// (src/scripts/seed-du-content.ts: mainBody + docRows), including rows that name a course but link no file.
// syllabi-extract.mjs uses this so the syllabi explorer keeps every row the Template 5 tables had.
import * as cheerio from 'cheerio'

const BASE = 'https://www.du.ac.in/index.php'
const clean = (s) => (s || '').replace(/[\s ]+/g, ' ').trim()
function mapHref(raw) {
  const h = clean(raw)
  if (!h || h.startsWith('#') || /^(javascr?ipt|mailto|tel):/i.test(h)) return ''
  try { return new URL(h.replace(/\\/g, '/'), BASE).href.replace(/^https?:\/\/(www\.|dubackup\.)?du\.ac\.in/i, 'https://www.du.ac.in') } catch { return '' }
}

/** [{ title, url ('' = no file), category (DU's heading), subject }] */
export function syllabusRows(html) {
  const $ = cheerio.load(html)
  const mb = $('#generic .main-body').length ? $('#generic .main-body').first() : $('.search-light-cont').first()
  mb.find('.search-light-bg-head, #NewsPostDetailTitle, #NewsPostDetailHorizRule, .share-generic, .footnote').remove()
  mb.find('*').contents().filter((_, n) => n.type === 'comment').remove()
  mb.contents().filter((_, n) => n.type === 'comment').remove()
  mb.find('.nav-pills a[href^="#"], [role=tablist] a[href^="#"]').each((_, a) => {
    const pane = mb.find(`[id="${($(a).attr('href') || '').slice(1)}"]`)
    const label = clean($(a).text())
    if (pane.length && label) pane.prepend(`<h3>${label}</h3>`)
  })
  mb.find('.light-heading-text').remove()
  mb.find('.nav-pills,[role=tablist],script,style,noscript,em.fa,em.far,em.fas,i.fa,i.far,i.fas,.linebreak').remove()

  const rows = []
  const seen = new Set()
  let category = ''
  let subject = ''
  const push = (title, url) => {
    title = clean(title).replace(/\s*[|]\s*$/, '')
    if (!title || title.length < 2) return
    const key = `${title}|${url}`
    if (seen.has(key)) return
    seen.add(key)
    rows.push({ title, url, category, subject })
  }
  const line = (html) => {
    const $l = cheerio.load(`<div>${html}</div>`)
    const links = $l('a[href]').toArray().filter((a) => mapHref($l(a).attr('href')))
    const all = clean($l('div').text())
    if (!all) return
    if (!links.length) {
      const bold = clean($l('strong,b,em,i').text())
      if ((bold && bold.length >= all.length - 2) || /:$/.test(all)) subject = all.replace(/:$/, '')
      else push(all, '')
      return
    }
    const prefix = clean($l('div').clone().find('a').remove().end().text()).replace(/[-–:|]+\s*$/, '').trim()
    for (const a of links) {
      const t = clean($l(a).text())
      push(t.length < 18 && prefix && prefix.length < 80 ? `${prefix} – ${t}` : t || prefix, mapHref($l(a).attr('href')))
    }
  }
  const walk = (el) => {
    for (const n of $(el).contents().toArray()) {
      if (n.type === 'text') { if (clean(n.data)) line(n.data); continue }
      if (n.type !== 'tag') continue
      const $n = $(n)
      const cls = $n.attr('class') || ''
      if (/accordion-heading/.test(cls) || $n.is('[data-toggle=collapse]') || /^h[1-6]$/.test(n.tagName)) {
        const tx = clean($n.text()).replace(/^\+\s*/, '')
        if (tx && !$n.is('#head')) { category = tx; subject = '' }
        continue
      }
      if (n.tagName === 'tr') {
        const tds = $n.children('td,th').toArray()
        if (tds.length === 1 && !$(tds[0]).find('a').length) {
          const tx = clean($(tds[0]).text())
          if (tx) { subject = tx; category = category || tx }
          continue
        }
        if (tds.length >= 2 && !$(tds[0]).find('a').length && clean($(tds[0]).text()).length < 90) {
          subject = clean($(tds[0]).text())
          tds.slice(1).forEach((td) => walk(td))
          continue
        }
      }
      const blockKids = $n.children('p,div,ul,ol,li,table,tbody,tr,td,h1,h2,h3,h4,h5,h6').length
      if ((['p', 'li', 'td', 'th'].includes(n.tagName) || n.tagName === 'div') && !blockKids) {
        ;($n.html() || '').split(/<br\s*\/?>/i).forEach(line)
        continue
      }
      if (n.tagName === 'p' && blockKids === 0) continue
      walk(n)
    }
  }
  walk(mb[0])
  return rows
}
