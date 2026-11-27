// Extracts the real content of the captured DU home page (proto-du/raw/home.html) into data.json
// for the mock-up. Run: node docs/du-redesign/mockup/extract.mjs
import * as cheerio from 'cheerio'
import { readFileSync, writeFileSync } from 'node:fs'
const $ = cheerio.load(readFileSync('proto-du/raw/home.html', 'utf8'))
const T = (e) => $(e).text().replace(/\s+/g, ' ').trim()
const abs = (h) => { try { return h ? new URL(h.replace(/&amp;/g, '&'), 'https://www.du.ac.in/').href : '' } catch { return h || '' } }
const local = (src) => { if (!src) return ''; const u = new URL(abs(src)); return u.hostname.endsWith('du.ac.in') ? decodeURIComponent(u.pathname).replace(/^\//, '') : '' }
const d = {}
d.utility = $('nav.navbar.bg-light a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get().filter(x => x.label)
d.menus = $('#navbarText > ul > li').map((_, li) => ({ label: T($(li).children('a').first()), href: abs($(li).children('a').first().attr('href')), links: $(li).find('.dropdown-menu a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get() })).get()
const panel = (id) => { const groups = []; const seen = new Set()
  $(`#${id}`).find('h5, a').each((_, e) => { if (e.tagName === 'h5') { groups.push({ heading: T(e), links: [] }); return }
    const l = T(e), h = abs($(e).attr('href')); if (!l || !groups.length || seen.has(groups.length + l + h)) return; seen.add(groups.length + l + h); groups.at(-1).links.push({ label: l, href: h }) })
  return groups.filter(g => g.links.length) }
d.colleges = panel('ducolleges'); d.departments = panel('dudepartment'); d.important = panel('importantlinks')
d.hero = $('#carouselExampleIndicators .carousel-item').map((_, it) => ({ title: T($(it).find('.carousel-caption, h5, h4, p').first()) || T(it), img: local($(it).find('img').attr('src')), href: abs($(it).find('a').first().attr('href')) })).get()
d.ticker = $('marquee a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get()
const rows = (id) => { const out = [], seen = new Set()
  const push = (box, a) => { if (!a.length) return; const href = abs(a.attr('href')); const title = (a.attr('title') || T(a)).replace(/\s+/g, ' ').trim(); if (!title || title === '--' || seen.has(href)) return; seen.add(href)
    const posted = (T(box).match(/posted on ([A-Z][a-z]{2} \d{1,2}, \d{4})/) || [])[1] || ''
    out.push({ title, day: T(box.find('.day, h1.h1').first()), mon: T(box.find('.month, h6.aug').first()), posted, href, pdf: /\.pdf($|\?)/i.test(href) }) }
  const lis = $(`#${id} li.ma_news`)
  if (lis.length) lis.each((_, li) => push($(li), $(li).find('a[title]').first()))
  else $(`#${id} .row`).filter((_, r) => $(r).find('h1.h1').length === 1).each((_, r) => push($(r), $(r).find('a[title]').first().length ? $(r).find('a[title]').first() : $(r).prev('a[title]')))
  return out }
d.notices = { notifications: rows('pills-Notifications'), latest: rows('pills-Latest'), press: rows('pills-Press'), events: rows('pills-Events'), spotlight: rows('pills-spotlight'), lectures: rows('pills-lectureseries'), inmedia: rows('pills-inmedia'), exams: rows('pills-examsresults') }
const cards = (id) => $(`#${id} img`).map((_, im) => { const box = $(im).closest('.card, .col-lg-3, .col-md-3, .item, div'); const p = $(im).parents().filter((_, x) => /Nov|Oct|Sep|Aug|Jul|Jun|May|Apr|Mar|Feb|Jan|Dec/.test(T(x)) && T(x).length < 400).first(); const txt = T(p); const date = (txt.match(/[A-Z][a-z]{2} \d{1,2}, \d{4}/) || [])[0] || ''; return { title: txt.replace(date, '').trim(), date, img: local($(im).attr('src')), href: abs(p.find('a').first().attr('href') || $(im).closest('a').attr('href')) } }).get()
d.activities = { recent: cards('pills-recents'), initiatives: cards('pills-initiatives'), awards: cards('pills-awards'), linkages: cards('pills-linkages') }
d.quick = { stats: $('a').filter((_, a) => /^(16 Faculties|86 Departments|91 Colleges)/.test(T(a))).map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get(),
  psd: $('a').filter((_, a) => /Public Self/.test(T(a))).map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get()[0],
  syllabi: $('a').filter((_, a) => /^(NEP: PGCF 2024 Syllabi|NEP: UGCF 2022 Syllabi|Academic Bank of Credits)/.test(T(a))).map((_, a) => ({ label: T(a).replace(/\s*→$/, ''), href: abs($(a).attr('href')) })).get().filter((x, i, arr) => x.label.length < 40 && arr.findIndex(y => y.label === x.label) === i),
  rajbhasha: { label: 'राजभाषा प्रकोष्ठ', href: abs($('a').filter((_, a) => /राजभाषा/.test(T(a))).attr('href')), word: T($('*').filter((_, e) => /आज का शब्द/.test($(e).text()) && $(e).children().length < 4).last()) } }
d.icons = $('.container-fluid.spacer-40 .row.mt-5 a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')), img: local($(a).find('img').attr('src')) })).get()
d.gallery = { imgs: $('#GallerySlider img').map((_, i) => local($(i).attr('src'))).get(), links: $('a').filter((_, a) => /View Entire Gallery|^Highlights 2025$/.test(T(a))).map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get() }
d.cta = { href: abs($('a').filter((_, a) => /Admission Website/.test(T(a))).attr('href')) }
d.services = $('.row.spacer-100 .col-lg-3').map((_, c) => ({ label: T($(c).find('h6')), href: abs($(c).find('a').attr('href')), img: local($(c).find('img').attr('src')) })).get()
d.social = { facebook: 'https://www.facebook.com/officialunivofdelhi', x: 'https://x.com/UnivofDelhi', cyberdost: 'https://x.com/Cyberdost', youtube: $('a[href*="youtube.com/watch"]').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get().filter(x => x.label).slice(0, 4), icons: $('a').filter((_, a) => /facebook|youtube\.com\/(c|@|channel|user)|instagram|linkedin|x\.com\/UnivofDelhi$|twitter\.com\/UnivofDelhi$/.test($(a).attr('href') || '') && !T(a)).map((_, a) => abs($(a).attr('href'))).get().filter((v, i, s) => s.indexOf(v) === i) }
const foot = $('.container-fluid.bg-purple').last()
d.footer = { groups: foot.find('div.footer-text-head').map((_, h) => ({ heading: T(h), links: $(h).next('div').find('ul a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get() })).get(), all: foot.find('a').map((_, a) => ({ label: T(a), href: abs($(a).attr('href')) })).get().filter(x => x.label) }
d.logo = local($('img[src*="logo"]').first().attr('src'))
writeFileSync('docs/du-redesign/mockup/data.json', JSON.stringify(d, null, 1))
const c = (x) => Array.isArray(x) ? x.length : typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, c(v)])) : x
console.log(JSON.stringify(c({ utility: d.utility, menus: d.menus, menuLinks: d.menus.reduce((s, m) => s + m.links.length, 0), colleges: d.colleges.reduce((s, g) => s + g.links.length, 0), departments: d.departments.reduce((s, g) => s + g.links.length, 0), important: d.important.reduce((s, g) => s + g.links.length, 0), hero: d.hero, ticker: d.ticker, notices: d.notices, activities: d.activities, icons: d.icons, services: d.services, gallery: d.gallery.imgs, footerAll: d.footer.all })))
console.log('logo', d.logo, '| word:', d.quick.rajbhasha.word, '| hero0:', d.hero[0]?.title, d.hero[0]?.img, '| notif0:', JSON.stringify(d.notices.notifications[0]), '| spot0:', JSON.stringify(d.notices.spotlight[0]), '| act0:', JSON.stringify(d.activities.recent[0]), '| footer groups:', d.footer.groups.map(g => g.heading + ':' + g.links.length).join(', '))
