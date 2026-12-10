// Builds the DU home page mock-up (docs/du-redesign/mockup/index.html) from data.json.
// Pipeline: node docs/du-redesign/mockup/extract.mjs  ->  images.mjs  ->  build.mjs
// Spec: docs/du-redesign/04-design-spec.md · Content map: 03-home-content-map.md (keep-all rule)
//
// Revision 2 (24 Nov 2026): Oxford-style visual language. Two-row header (white logo row + purple
// nav row), no bordered boxes around content, photo-led cards, underline tabs, typographic dates,
// white Oxford-style footer. Content is unchanged.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { localSyllabi } from './syllabi-links.mjs'

const D = JSON.parse(readFileSync('docs/du-redesign/mockup/data.json', 'utf8'))
const IMG = JSON.parse(readFileSync('docs/du-redesign/mockup/img/map.json', 'utf8'))
// --photos: same layout, DU posters swapped for glimpses.du.ac.in photographs (see photos.mjs)
// Default (26 Nov 2026): glimpses photos + full-width photo hero + white highlights strip.
// --posters builds index-posters.html with DU's original poster images, for comparison.
const PHOTOS = !process.argv.includes('--posters')
if (PHOTOS) Object.assign(IMG, JSON.parse(readFileSync('docs/du-redesign/mockup/img/photos.json', 'utf8')).overrides)
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const img = (rel) => IMG[rel] || ''
// photo-only slot from photos.mjs ('photo:<slot>'), with a DU image as the --posters fallback
const pimg = (slot, fallback) => IMG['photo:' + slot] || img(fallback)
const hasDeva = (s) => /[ऀ-ॿ]/.test(s)
const L = (s) => (hasDeva(s) && !/[A-Za-z]{3}/.test(s) ? `<span lang="hi">${esc(s)}</span>` : esc(s))
const ext = (href) => /^https?:/.test(href) && !/(^https?:\/\/)(www\.)?du\.ac\.in\//.test(href)
const A = (href, text, cls = '', attrs = '') => `<a href="${esc(href || '#')}"${cls ? ` class="${cls}"` : ''}${attrs}>${text}${ext(href) ? '<span class="sr"> (opens external site)</span>' : ''}</a>`
const byLabel = (arr, re) => arr.find((x) => re.test(x.label)) || { label: '', href: '#' }

// ---------------------------------------------------------------- icons
const I = {
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/><path d="M22 9v6"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8 12h8M8 16h6"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7"/>',
  books: '<path d="M3 4h6v16H3zM9 4h6v16H9z"/><path d="M15 5l4-1 3 15-4 1z"/>',
  credit: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  fb: '<path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  x: '<path d="M4 4l16 16M20 4L4 20"/>',
  yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  li: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 014 0v4M12 10v7"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  bldg: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
  columns: '<path d="M3 21h18M5 21V10M19 21V10M9.7 21V10M14.3 21V10M2 10l10-6 10 6z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 016 4.5"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>',
}
const svg = (n, s = 24) => `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`

// ---------------------------------------------------------------- shared bits
const U = (re) => byLabel(D.utility, re)
const utilLinks = [U(/Eminence/), U(/^NAAC/), U(/Samarth/), U(/Grievance/), U(/कुलगीत/), U(/UoD Foundation/), U(/Udhmodya/)]
const ic = (re) => D.icons.find((x) => re.test(x.label)) || { href: '#' }
const sy = (re) => D.quick.syllabi.find((x) => re.test(x.label)) || { href: '#' }
const st = (re) => D.quick.stats.find((x) => re.test(x.label)) || { href: '#' }
const gl = (re) => D.gallery.links.find((x) => re.test(x.label)) || { href: '#' }
const menus = D.menus.filter((m) => m.label)
const heroTitle = (t) => t.replace(/\s+/g, ' ').trim()

// Mega menus (29 Nov, after buffalo.edu): the five long DU menus open a full-width panel under the
// purple bar - headline, photo, intro, grouped links, an optional side box and an "Also in" strip.
// Every link of the menu is used exactly once (checked below), so nothing is dropped; the other
// menus keep the small dropdown. Labels are matched exactly against data.json.
// content lives in mega.json (shared with the CMS seed: src/scripts/seed-du.ts)
const MEGA = JSON.parse(readFileSync('docs/du-redesign/mockup/mega.json', 'utf8'))
for (const [label, cfg] of Object.entries(MEGA)) {
  const m = menus.find((x) => x.label === label)
  if (!m) throw new Error(`mega: no DU menu "${label}"`)
  const used = [...cfg.groups.flatMap(([, ls]) => ls), ...(cfg.box ? cfg.box[1] : []), ...(cfg.also || [])]
  const have = m.links.map((l) => l.label)
  const missing = have.filter((l) => !used.includes(l)), unknown = used.filter((l) => !have.includes(l))
  const dup = used.filter((l, i) => used.indexOf(l) !== i)
  if (missing.length || unknown.length || dup.length) throw new Error(`mega "${label}": missing ${JSON.stringify(missing)} unknown ${JSON.stringify(unknown)} duplicate ${JSON.stringify(dup)}`)
}
const megaPanel = (m, i) => {
  const cfg = MEGA[m.label], link = (lab) => m.links.find((l) => l.label === lab)
  const li = (lab) => { const l = link(lab); return `<li>${A(l.href, L(lab))}</li>` }
  const photo = existsSync(`docs/du-redesign/mockup/img/photos/${cfg.photo}.webp`) ? `img/photos/${cfg.photo}.webp` : ''
  return `<div class="dd__panel mega" id="dd-${i}" hidden><div class="wrap mega__in">
    <p class="mega__title">${esc(cfg.title)}</p>
    <div class="mega__body${cfg.box ? ' mega__body--box' : ''}" style="--mega-cols:${cfg.groups.length}">
      <div class="mega__intro">${photo ? `<img src="${photo}" alt="${esc(cfg.alt)}" width="220" height="150" loading="lazy">` : ''}<p>${esc(cfg.intro)}</p></div>
      ${cfg.groups.map(([h, ls]) => `<div class="mega__group"><p class="mega__h">${esc(h)}</p><ul>${ls.map(li).join('')}</ul></div>`).join('')}
      ${cfg.box ? `<div class="mega__box"><p class="mega__boxh">${esc(cfg.box[0])}</p><ul>${cfg.box[1].map(li).join('')}</ul></div>` : ''}
    </div>
  </div>${cfg.also ? `<div class="mega__also"><div class="wrap"><span>Also in ${esc(m.label)}:</span><ul>${cfg.also.map(li).join('')}</ul></div></div>` : ''}</div>`
}

// ---------------------------------------------------------------- HEADER (revision 4, 24 Nov)
// DU's own three rows, refined (variant B, light): utility row with "Quick links" dropdown ->
// logo row with Colleges/Departments/Important Links, search and the Admissions button ->
// purple nav row with all 12 DU menus. The purple row is a direct child of <body> so it can stay
// fixed while scrolling; three sticky behaviours are selectable with ?sticky=plain|compact|smart.
const panelHtml = (id, title, groups, cols = 3) => `
<div class="panel" id="${id}" hidden>
  <div class="wrap">
    <div class="panel__head"><h2>${title}</h2><button class="iconbtn" data-close="${id}">${svg('close', 20)}<span class="sr">Close ${title}</span></button></div>
    <div class="panel__grid" style="--cols:${cols}">
      ${groups.map((g) => `<div class="panel__group"><h3>${L(g.heading)}</h3><ul>${g.links.map((l) => `<li>${A(l.href, L(l.label))}</li>`).join('')}</ul></div>`).join('')}
    </div>
  </div>
</div>`
const recog = [U(/Eminence/), U(/^NAAC/), U(/Grievance/)] // Student Grievance shown in the bar (5 Dec), not hidden in Quick links
const quick = [U(/Samarth/), U(/कुलगीत/), U(/UoD Foundation/), U(/Udhmodya/)]
const DIRECTORY = [['p-colleges', 'Colleges', 'Colleges A–Z', D.colleges, 4], ['p-depts', 'Departments', 'Departments by faculty', D.departments, 3], ['p-imp', 'Important Links', 'Important links', D.important, 3]]
const header = `
<a class="skip" href="#main">Skip to main content</a>
<header class="site-header">
 <div class="wrap hdr2">
  <a class="logo hdr2__logo" href="#"><img src="${img(D.logo)}" alt="University of Delhi — दिल्ली विश्वविद्यालय" width="260" height="79"></a>
  <div class="ubar">
    <div class="ubar__in">
      <span class="ubar__rec">${recog.map((x) => A(x.href, esc(x.label))).join('<i class="ubar__dot" aria-hidden="true"></i>')}</span>
      <span class="quick">
        <button class="utility__toggle" aria-expanded="false" aria-controls="quicklinks">Quick links ${svg('down', 16)}</button>
        <ul id="quicklinks" class="quick__menu">${recog.map((x) => `<li class="quick__rec">${A(x.href, esc(x.label))}</li>`).join('')}${quick.map((x) => `<li>${A(x.href, L(x.label))}</li>`).join('')}</ul>
      </span>
      <span class="tools" role="group" aria-label="Accessibility and language">
        ${A(U(/^Home/).href, svg('home', 16) + '<span>Home</span>', 'tools__home')}
        <a href="#" class="tools__sr">Screen reader access</a>
        <span class="lang"><a href="${esc(U(/हिंदी/).href)}" hreflang="hi" lang="hi">हिंदी</a><a href="#" aria-current="true">English</a></span>
        <span class="tsize" role="group" aria-label="Text size"><button data-size="0.9" aria-label="Decrease text size">A−</button><button data-size="1" aria-label="Normal text size" aria-pressed="true">A</button><button data-size="up" aria-label="Increase text size">A+</button></span>
        <button class="contrast" aria-pressed="false" aria-label="High contrast">◐</button>
      </span>
    </div>
  </div>
  <div class="logorow">
    <div class="logorow__in">
      <div class="logorow__right">
        <div class="dirbtns">${DIRECTORY.map(([id, label]) => `<button aria-expanded="false" aria-controls="${id}">${label} ${svg('down', 16)}</button>`).join('')}</div>
        <form class="hsearch" role="search" onsubmit="return false"><label class="sr" for="hq">Search du.ac.in</label><input id="hq" type="search" placeholder="Search du.ac.in"><button aria-label="Search">${svg('search', 18)}</button></form>
        ${A(D.cta.href, 'Admissions 2026-27', 'hcta')}
      </div>
    </div>
  </div>
 </div>
</header>
<nav class="navrow" id="navrow" aria-label="Main">
  <div class="wrap navrow__in">
    <a class="navrow__emblem" href="#" aria-label="University of Delhi — home"><img src="img/emblem.png" alt="" width="83" height="79"></a>
    <ul class="navrow__menus">
      ${menus.map((m, i) => m.links.length
        ? MEGA[m.label]
          ? `<li class="dd dd--mega"><button aria-expanded="false" aria-controls="dd-${i}">${esc(m.label)} ${svg('down', 14)}</button>${megaPanel(m, i)}</li>`
          : `<li class="dd${i >= 7 ? ' dd--right' : ''}"><button aria-expanded="false" aria-controls="dd-${i}">${esc(m.label)} ${svg('down', 14)}</button><div class="dd__panel${m.links.length > 9 ? ' dd__panel--2' : ''}" id="dd-${i}" hidden><ul>${m.links.map((l) => `<li>${A(l.href, L(l.label))}</li>`).join('')}</ul></div></li>`
        : `<li>${A(m.href || '#', esc(m.label), i === 0 ? 'is-current' : '')}</li>`).join('')}
    </ul>
    <div class="navrow__bar">
      <button class="menu-btn" aria-expanded="false" aria-controls="menu">${svg('menu', 20)} Menu</button>
    </div>
    <div class="navrow__compact">
      <button class="iconbtn iconbtn--light" aria-expanded="false" aria-controls="p-search">${svg('search', 20)}<span class="sr">Search</span></button>
      ${A(D.cta.href, 'Admissions 2026-27', 'hcta hcta--sm')}
    </div>
  </div>
  <div class="panel" id="p-search" hidden><div class="wrap"><form class="search" role="search" onsubmit="return false"><label for="q">Search du.ac.in</label><div class="search__row"><input id="q" type="search" placeholder="Admissions, syllabus, a college name…"><button class="btn btn--primary">${svg('search', 18)} Search</button></div></form></div></div>
  ${DIRECTORY.map(([id, , title, groups, cols]) => panelHtml(id, title, groups, cols)).join('')}
</nav>
<div class="menu" id="menu" hidden role="dialog" aria-modal="true" aria-label="Main menu">
  <div class="wrap">
    <div class="menu__top"><img src="${img(D.logo)}" alt="" class="menu__logo"><button class="iconbtn iconbtn--light" data-close="menu">${svg('close', 22)}<span>Close</span></button></div>
    <div class="menu__body">
      <ul class="menu__list" role="tablist" aria-orientation="vertical">
        ${DIRECTORY.map(([id, label], j) => `<li><button role="tab" id="mt-d${j}" aria-controls="mp-d${j}" aria-selected="${j === 0}">${label} ${svg('arrow', 22)}</button></li>`).join('')}
        ${menus.map((m, i) => `<li><button role="tab" id="mt-${i}" aria-controls="mp-${i}" aria-selected="false">${esc(m.label)} ${svg('arrow', 22)}</button></li>`).join('')}
      </ul>
      <div class="menu__panels">
        ${DIRECTORY.map(([id, label, title, groups], j) => `<div role="tabpanel" id="mp-d${j}" aria-labelledby="mt-d${j}" ${j === 0 ? '' : 'hidden'}><h2>${title}</h2>${groups.map((g) => `<h3 class="menu__group">${L(g.heading)}</h3><ul>${g.links.map((l) => `<li>${A(l.href, L(l.label))}</li>`).join('')}</ul>`).join('')}</div>`).join('')}
        ${menus.map((m, i) => `<div role="tabpanel" id="mp-${i}" aria-labelledby="mt-${i}" hidden><h2>${esc(m.label)}</h2>${m.links.length ? `<ul>${m.links.map((l) => `<li>${A(l.href, L(l.label))}</li>`).join('')}</ul>` : `<p>${A(m.href || '#', 'Go to ' + esc(m.label))}</p>`}</div>`).join('')}
      </div>
    </div>
  </div>
</div>`

const PAUSE_ICO = '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
const PLAY_ICO = '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'
// ---------------------------------------------------------------- highlights (running text, option A)
// Replaces DU's <marquee>. CSS transform loop over two copies of the list (the copy is inert and
// aria-hidden, so keyboards and screen readers meet each link once). Visible pause button (WCAG 2.2.2),
// pauses on hover and keyboard focus, static and scrollable under prefers-reduced-motion.
const tickItems = D.ticker.map((t) => { const urgent = /Refund/.test(t.label); return `<li${urgent ? ' class="urgent"' : ''}>${urgent ? '<b class="tag">Urgent</b> ' : ''}${A(t.href, L(t.label))}</li>` }).join('')
const highlights = `
<div class="highlights" role="region" aria-label="Highlights">
  <div class="wrap highlights__in">
    <span class="highlights__label">Highlights</span>
    <div class="marquee">
      <div class="marquee__track">
        <ul class="marquee__list">${tickItems}</ul>
        <ul class="marquee__list" aria-hidden="true" inert>${tickItems}</ul>
      </div>
    </div>
    <button class="marquee__btn" aria-pressed="false" aria-label="Pause highlights"><span class="i-pause">${PAUSE_ICO}</span><span class="i-play" hidden>${PLAY_ICO}</span></button>
  </div>
</div>`

// ---------------------------------------------------------------- featured: hero + more highlights
// Title clean-up (presentation only): a trailing "(November 20, 2026)" moves into the date chip,
// ALL-CAPS English is set in title case.
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
const splitDate = (t) => { const m = t.match(new RegExp(`^(.*?)\\s*\\(((?:${MONTHS}) \\d{1,2}, \\d{4})\\)\\s*$`)); return m ? { title: m[1], date: m[2] } : { title: t, date: '' } }
// Title case when most Latin letters are capitals ("103rd ANNUAL CONVOCATION" -> "103rd Annual Convocation")
const SHORT = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }
const longDate = (d) => { const m = d.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/); return m ? `${m[2]} ${SHORT[m[1]]} ${m[3]}` : d }
const titleCase = (t) => { const L = t.replace(/[^A-Za-z]/g, ''); const up = L.replace(/[^A-Z]/g, '').length
  return L.length && up / L.length > 0.7 ? t.toLowerCase().replace(/(^|\s)([a-z])/g, (x, sp, c) => sp + c.toUpperCase()) : t }
const SLIDE_META = [
  { date: '20 November 2026', sum: 'The 103rd Annual Convocation of the University of Delhi. Watch the ceremony and the Vice-Chancellor’s address.', cta: 'Watch the convocation' },
  { date: '29 October 2026', sum: 'An international conference on advanced materials for energy and textile applications.', cta: 'Watch the session' },
  { date: '', sum: 'The inaugural graduating cohort of the Faculty of Technology, 2027. Recruiters can register with the Training and Placement Cell.', cta: 'Recruit with us' },
  { date: '8 September 2026', sum: 'A programme on Hindi language and literature.', cta: 'Read more' },
  { date: '30 October 2026', sum: 'A campaign to promote cybersecurity awareness and digital safety.', cta: 'Read more' },
]
const slides = D.hero.map((h, i) => {
  let t = heroTitle(h.title)
  const bi = t.match(/^(.*[ऀ-ॿ].*?)\s*\(([^()]*[A-Za-z]{4}[^()]*)\)\s*$/) // "Hindi (ENGLISH)" -> English
  if (bi && !/\d{4}\)$/.test(t)) t = bi[2]
  let { title } = splitDate(t)
  if (/ - /.test(title)) title = title.split(' - ')[0] // the rest of the line is in the summary
  return { ...h, title: titleCase(title), date: SLIDE_META[i]?.date || '', sum: SLIDE_META[i]?.sum || '', cta: SLIDE_META[i]?.cta || 'Read more' }
})
const featured = `
<section class="hero" aria-roledescription="carousel" aria-label="Highlights from the University">
  <div class="hero__slides" aria-live="off">
    ${slides.map((sl, i) => `<div class="slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}"${i === 0 ? '' : ' aria-hidden="true"'}>
      <div class="wrap slide__grid">
        <div class="slide__body">
          ${sl.date ? `<span class="chip">${esc(sl.date)}</span>` : '<span class="chip chip--ghost">Featured highlight</span>'}
          <h2 class="hero__title${sl.title.length > 48 ? ' hero__title--long' : ''}">${L(sl.title)}</h2>
          ${sl.sum ? `<p class="hero__sum">${esc(sl.sum)}</p>` : ''}
          ${A(sl.href, esc(sl.cta) + ' ' + svg('chev', 18), 'btn btn--accent', i === 0 ? '' : ' tabindex="-1"')}
        </div>
        <div class="slide__media">
          <img class="slide__img" src="${img(sl.img)}" alt="" width="1600" height="900"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>
        </div>
      </div>
    </div>`).join('')}
  </div>
  <div class="wrap hero__controls">
    <button class="hero__pause" aria-pressed="false" aria-label="Pause automatic slide show"><span class="i-pause">${PAUSE_ICO}</span><span class="i-play" hidden>${PLAY_ICO}</span></button>
    <div class="hero__dots" role="group" aria-label="Choose slide">${slides.map((sl, i) => `<button aria-label="Slide ${i + 1}: ${esc(sl.title)}"${i === 0 ? ' aria-current="true"' : ''}><span></span></button>`).join('')}</div>
    <span class="hero__count" aria-hidden="true"><b>1</b> / ${slides.length}</span>
    <button class="hero__arrow" data-dir="-1" aria-label="Previous slide">${svg('chev', 20)}</button>
    <button class="hero__arrow" data-dir="1" aria-label="Next slide">${svg('chev', 20)}</button>
  </div>
</section>`

// ---------------------------------------------------------------- find a course + top tasks (dark band)
const tasks = [
  ['cap', 'Admissions 2026-27', 'Programmes, eligibility and how to apply', ic(/Study at DU/).href],
  ['clip', 'Examination & Results', 'Date sheets, results and notices', ic(/Examination/).href],
  ['brief', 'Work with DU', 'Recruitment and vacancies', ic(/Work with DU/).href],
  ['book', 'NEP: UGCF 2022 Syllabi', 'Undergraduate curriculum framework', sy(/UGCF/).href],
  ['books', 'NEP: PGCF 2024 Syllabi', 'Postgraduate curriculum framework', sy(/PGCF/).href],
  ['credit', 'Academic Bank of Credits (ABC)', 'Registration and guidance', sy(/Academic Bank/).href],
]
// Start your DU journey (26 Nov): one white card - intro, level switch + course search, browse chips
// (every chip is an existing link from DU's Courses & Syllabi and Academics menus)
const ml = (menuRe, linkRe) => { const m = menus.find((x) => menuRe.test(x.label)); return (m && m.links.find((l) => linkRe.test(l.label))) || null }
const browse = [
  [/Courses/, /^Under-Graduate$/, 'Undergraduate'], [/Courses/, /^Post-Graduate$/, 'Postgraduate'], [/Courses/, /^Ph\.D\.$/, 'Ph.D.'], [/Courses/, /^Other Courses$/, 'Other courses'],
  [/Academics/, /^Colleges$/, 'Colleges'], [/Academics/, /^Departments$/, 'Departments'], [/Academics/, /^Faculties$/, 'Faculties'],
  [/Academics/, /^Academic Calendar$/, 'Academic calendar'], [/Academics/, /^International Students$/i, 'International students'], [/Academics/, /^Campus of Open Learning$/, 'Campus of Open Learning'],
].map(([m, l, label]) => { const x = ml(m, l); return x ? [label, x.href] : null }).filter(Boolean)
const browseLinks = browse
// Quick access (restored 26 Nov): the six top tasks as cards in one white panel over the foot of the hero.
const quickAccess = `
<nav class="qa" aria-label="Quick access">
  <div class="wrap">
    <ul class="qa__list">
      ${tasks.map(([i, t, d, h]) => `<li>${A(h, `<span class="qa__ico">${svg(i, 26)}</span><b>${esc(t).replace(/(\d)-(\d)/g, '$1&#8209;$2')}</b><span class="qa__sub">${esc(d)}</span>`, 'qa__link')}</li>`).join('')}
    </ul>
  </div>
</nav>`
// Compact search (26 Nov, after LAPL "What can we help you find?"): one bar - scope, field, one button -
// and a single line of popular links.
const popular = [/^Undergraduate$/, /^Postgraduate$/, /^Ph\.D\.$/, /^Colleges$/, /^Departments$/, /^Academic calendar$/]
  .map((re) => browseLinks.find(([l]) => re.test(l))).filter(Boolean)
const find = `
<section class="find" aria-labelledby="course-h">
  <div class="wrap">
    <form class="findbar" role="search" onsubmit="return false">
      <h2 id="course-h" class="findbar__title">What can we help you find?</h2>
      <div class="findbar__box">
        <fieldset class="seg seg--sm"><legend class="sr">Search in</legend><label><input type="radio" name="scope" checked><span>Courses</span></label><label><input type="radio" name="scope"><span>Whole website</span></label></fieldset>
        <div class="find__field">${svg('search', 20)}<label class="sr" for="cq">Search</label><input id="cq" type="search" placeholder="e.g. B.Com (Hons), Hindu College, admissions"></div>
        <button class="btn btn--dark">Search</button>
      </div>
    </form>
    <p class="findbar__pop"><span>Popular:</span> ${popular.map(([l, h]) => A(h, esc(l))).join('')}</p>
  </div>
</section>`

// ---------------------------------------------------------------- notices
// Events moved out of the tabs into their own column (26 Nov)
const NOTICE_TABS = [['notifications', 'Notifications'], ['latest', 'Latest News'], ['press', 'Press Releases'], ['spotlight', 'Spotlight'], ['lectures', 'Lecture Series'], ['inmedia', 'In Media'], ['exams', 'Examinations & Results']]
const STACK = 10
const isNew = (r) => r.mon === 'Nov' && Number(r.day) >= 17 && (!r.posted || /2026/.test(r.posted))
const noticeRow = (r) => `<li class="notice"><span class="date" aria-hidden="true"><b>${esc(r.day)}</b>${esc(r.mon)}</span><div class="notice__text">${A(r.href, L(r.title))}<span class="notice__meta"><span class="sr">Posted ${esc(r.day)} ${esc(r.mon)}${r.posted ? ' ' + r.posted.slice(-4) : ''}. </span>${isNew(r) ? '<span class="tag tag--new">New</span>' : ''}${r.pdf ? '<span class="tag">PDF</span>' : ''}${r.posted && !/2026/.test(r.posted) ? `<span class="tag">${esc(r.posted.slice(-4))}</span>` : ''}</span></div></li>`
const EVENTS = 6
const eventRow = (r) => `<li>${A(r.href, `<span class="ev__date" aria-hidden="true"><span>${esc(r.mon)}</span><b>${esc(r.day)}</b></span><span class="ev__title"><span class="sr">Posted ${esc(r.day)} ${esc(r.mon)}. </span>${L(r.title)}</span>${svg('arrow', 18)}`, 'ev')}</li>`
const notices = `
<section class="section section--tint" id="notices" aria-labelledby="notices-h">
  <div class="wrap ne">
    <div class="ne__main">
      <div class="section__head"><h2 id="notices-h">Notices &amp; updates</h2>${A('https://www.du.ac.in/index.php?page=notice-board-view-all', 'View all notices ' + svg('chev', 18), 'btn btn--outline')}</div>
      <div class="tabs" data-tabs>
        <div class="tabs__list" role="tablist" aria-label="Notice categories">
          ${NOTICE_TABS.map(([k, t], i) => `<button role="tab" id="nt-${k}" aria-controls="np-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}
        </div>
        ${NOTICE_TABS.map(([k, t], i) => { const list = D.notices[k].slice(0, STACK); return `<div role="tabpanel" id="np-${k}" aria-labelledby="nt-${k}" ${i === 0 ? '' : 'hidden'} tabindex="0">
          <ol class="notices">${list.map(noticeRow).join('')}</ol>
          <div class="notices__foot"><button class="more" hidden>Show ${Math.max(0, list.length - 6)} more</button>${A('https://www.du.ac.in/index.php?page=notice-board-view-all', `All ${esc(t.toLowerCase())} (${D.notices[k].length}) ` + svg('chev', 16), 'textlink')}</div>
        </div>` }).join('')}
      </div>
    </div>
    <aside class="ne__side" aria-labelledby="events-h">
      <div class="section__head"><h2 id="events-h">Latest events</h2>${A('https://www.du.ac.in/index.php?page=events', 'All events ' + svg('chev', 18), 'btn btn--outline btn--sm')}</div>
      <ul class="events">${D.notices.events.slice(0, EVENTS).map(eventRow).join('')}</ul>
      <p class="events__foot">${A('https://www.du.ac.in/index.php?page=events', `All events (${D.notices.events.length}) ` + svg('chev', 16), 'textlink')}</p>
    </aside>
  </div>
</section>`

// ---------------------------------------------------------------- activities (Oxford news cards)
const ACT_TABS = [['recent', 'Recent Activities'], ['initiatives', 'New Initiatives'], ['awards', 'Awards'], ['linkages', 'Global Linkages']]
const actTitle = (c) => L(splitDate(c.title || 'Untitled').title)
const actImg = (c, w, h) => img(c.img) ? `<img src="${img(c.img)}" alt="" loading="lazy" width="${w}" height="${h}">` : ''
const focusPanel = (items) => { const [f, ...rest] = items; return `<div class="focus">
          ${A(f.href, `<span class="focus__img">${actImg(f, 900, 600)}</span><span class="focus__body"><span class="focus__tag">Feature</span>${f.date ? `<span class="focus__date">${esc(longDate(f.date))}</span>` : ''}<span class="focus__title">${actTitle(f)}</span><span class="focus__go">${svg('arrow', 20)}</span></span>`, 'focus__feature')}
          <ul class="focus__list">${rest.map((c) => `<li>${A(c.href, `<span class="focus__thumb">${actImg(c, 320, 213)}</span><span class="focus__text">${c.date ? `<span class="story__meta">${esc(longDate(c.date))}</span>` : ''}<span class="focus__ttl">${actTitle(c)}</span></span>`, 'focus__item')}</li>`).join('')}</ul>
        </div>` }
const activities = `
<section class="section" aria-labelledby="act-h">
  <div class="wrap">
    <div class="section__head"><div><h2 id="act-h">DU in Focus</h2><p class="section__sub">Activities, new initiatives, awards and global linkages from across the University.</p></div>${A('https://www.du.ac.in/index.php?page=news', 'View all activities ' + svg('chev', 18), 'btn btn--outline')}</div>
    <div class="tabs" data-tabs>
      <div class="tabs__list" role="tablist" aria-label="Activity categories">
        ${ACT_TABS.map(([k, t], i) => `<button role="tab" id="at-${k}" aria-controls="ap-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}
      </div>
      ${ACT_TABS.map(([k], i) => `<div role="tabpanel" id="ap-${k}" aria-labelledby="at-${k}" ${i === 0 ? '' : 'hidden'} tabindex="0">
        ${focusPanel(D.activities[k])}
      </div>`).join('')}
    </div>
  </div>
</section>`

// ---------------------------------------------------------------- stats
const statsData = [['1922', 'Established', null, 'cal'], ['16', 'Faculties', st(/Faculties/).href, 'layers'], ['86', 'Departments', st(/Departments/).href, 'bldg'], ['91', 'Colleges', st(/Colleges/).href, 'columns'], ['7<small> lakh+</small>', 'Students', null, 'users'], ['A++', 'NAAC grade', null, 'award']]
const stats = `
<section class="stats" aria-labelledby="stats-h">
  <div class="wrap">
    <h2 id="stats-h" class="stats__title">DU at a glance</h2>
    <ul class="stats__list">${statsData.map(([n, l, h, ico]) => `<li>${h ? `<a href="${esc(h)}"><span class="stats__ico">${svg(ico, 30)}</span><b>${n}</b><span>${l} ${svg('arrow', 16)}</span></a>` : `<span class="stats__ico">${svg(ico, 30)}</span><b>${n}</b><span>${l}</span>`}</li>`).join('')}</ul>
  </div>
</section>`

// ---------------------------------------------------------------- spotlight (after LAPL: photo + overlapping colour panel)
const spotlight = `
<section class="section" aria-labelledby="spot-h">
  <div class="wrap">
    <div class="section__head"><h2 id="spot-h">Spotlight</h2></div>
    <div class="spot">
      <article class="spot__item">
        <div class="spot__media"><img src="${pimg('spot-1', D.gallery.imgs[2])}" alt="" loading="lazy"></div>
        <div class="spot__panel spot__panel--purple">
          <h3>${A(ic(/Centenary/).href, 'DU Centenary ' + svg('arrow', 24))}</h3>
          <p>A hundred years of the University of Delhi, 1922–2022: the celebrations, the commemorative coin and the stories of a century.</p>
        </div>
      </article>
      <article class="spot__item spot__item--rev">
        <div class="spot__media"><img src="${pimg('spot-2', D.gallery.imgs[1])}" alt="" loading="lazy"></div>
        <div class="spot__panel spot__panel--gold">
          <h3>${A(gl(/^Highlights 2025/).href, 'University Highlights 2025 ' + svg('arrow', 24))}</h3>
          <p>The year at DU in one report: academics, research, students, sport and the University’s achievements (PDF).</p>
        </div>
      </article>
    </div>
  </div>
</section>`

// ---------------------------------------------------------------- find a college (after LAPL "Find your branch")
const collegeList = D.colleges.flatMap((g) => g.links).filter((l) => l.label).map((l) => ({ n: l.label.trim(), h: l.href }))
const findCollege = `
<section class="fcol" aria-labelledby="fcol-h">
  <img class="fcol__img" src="${pimg('college', D.gallery.imgs[0])}" alt="" loading="lazy">
  <div class="wrap">
    <div class="fc">
      <p class="find__kicker">Find a college</p>
      <h2 id="fcol-h">${collegeList.length} colleges and institutions, one University</h2>
      <form class="fc__form" role="search" onsubmit="return false">
        <div class="fc__row"><div class="find__field">${svg('search', 20)}<label class="sr" for="fq">College name</label><input id="fq" type="search" placeholder="Type a college name, e.g. Hindu" autocomplete="off" aria-describedby="fc-status"></div><button class="btn btn--dark">Find ${svg('chev', 16)}</button></div>
      </form>
      <p class="fc__status" id="fc-status" aria-live="polite"></p>
      <ul class="fc__results"></ul>
      <p class="fc__all">${A(st(/Colleges/).href, 'Browse all colleges A–Z ' + svg('chev', 16), 'textlink')}</p>
      <script type="application/json" id="colleges-data">${JSON.stringify(collegeList).replace(/</g, '\\u003c')}</script>
    </div>
  </div>
  <span class="fcol__cap">Vice Regal Lodge, University of Delhi</span>
</section>`

// ---------------------------------------------------------------- information for (after LAPL event cards)
const audiences = [
  ['aud-1', 'Prospective students', 'Admissions 2026-27', D.cta.href, 't1'],
  ['aud-2', 'Students', 'Opportunities and scholarships', (D.important.flatMap((g) => g.links).find((l) => /^Opportunities \/ Scholarships$/.test(l.label)) || {}).href || '#', 't2'],
  ['aud-3', 'International students', "Foreign Students' Registry", ml(/Academics/, /^International Students$/i)?.href || '#', 't3'],
  ['aud-4', 'Researchers', 'Research opportunities', ml(/Research/, /^Research Opportunities$/)?.href || '#', 't3'],
  ['aud-5', 'Faculty', 'Faculty members', ml(/Academics/, /^Faculty Members$/)?.href || '#', 't1'],
  ['aud-6', 'Alumni', 'Alumni website', ml(/Alumni/, /^Alumni Website$/)?.href || '#', 't2'],
]
const audience = `
<div class="wrap" aria-hidden="true"><div class="motif"></div></div>
<section class="section" aria-labelledby="aud-h">
  <div class="wrap">
    <div class="section__head"><div><h2 id="aud-h">Information for</h2><p class="section__sub">Start from who you are.</p></div></div>
    <ul class="aud">${audiences.map(([ph, t, sub, h, tone]) => `<li>${A(h, `<span class="aud__img"><img src="${pimg(ph, D.gallery.imgs[0])}" alt="" loading="lazy"></span><span class="aud__bar aud__bar--${tone}"><span><b>${esc(t)}</b><small>${esc(sub)}</small></span><span class="aud__go">${svg('arrow', 18)}</span></span>`, 'aud__link')}</li>`).join('')}</ul>
  </div>
</section>`

// ---------------------------------------------------------------- points of pride (after LAPL)
const prideTiles = [
  ['award', 'Recognised as an Institution of Eminence by the Government of India.', 'Institution of Eminence', U(/Eminence/).href, 'p1'],
  ['award', 'Accredited with the highest A++ grade by NAAC.', 'DU and NAAC', ml(/About DU/, /^DU - NAAC$/)?.href || U(/^NAAC/).href, 'p2'],
  ['layers', 'The University’s data and standing in the National Institutional Ranking Framework.', 'DU and NIRF', ml(/About DU/, /^DU-NIRF$/)?.href || '#', 'p3'],
  ['columns', 'How the University of Delhi places in national and international rankings.', 'DU rankings', ml(/About DU/, /^DU Ranking$/)?.href || '#', 'p4'],
]
const pride = `
<section class="pride" aria-labelledby="pride-h">
  <div class="pride__photos"><img src="${pimg('pride-1', D.gallery.imgs[0])}" alt="" loading="lazy"><img src="${pimg('pride-2', D.gallery.imgs[1])}" alt="" loading="lazy"><img src="${pimg('pride-3', D.gallery.imgs[2])}" alt="" loading="lazy"></div>
  <div class="wrap">
    <div class="pride__card">
      <h2 id="pride-h">Points of pride</h2>
      <ul class="pride__list">${prideTiles.map(([ico, text, cta, h, tone]) => `<li class="pride__tile pride__tile--${tone}"><span class="pride__ico">${svg(ico, 24)}</span><p>${esc(text)}</p>${A(h, esc(cta) + ' ' + svg('arrow', 16), 'btn btn--sm pride__btn')}</li>`).join('')}</ul>
    </div>
  </div>
</section>`

// ---------------------------------------------------------------- explore (photo cards with overlay titles)
const word = (D.quick.rajbhasha.word.match(/आज का शब्द\s*-\s*(.+)/) || [])[1] || 'उत्पादकता - Productivity'
const [wHi, wEn] = word.split(/\s*-\s*/)
const exploreCard = (src, title, text, href) => `<li class="story">${A(href, `<span class="story__img"><img src="${img(src)}" alt="" loading="lazy"></span><span class="story__title">${title}</span><span class="story__text">${text}</span>`, 'story__link')}</li>`
const photoCard = (src, title, text, href) => `<li class="photo">${A(href, `<img src="${img(src)}" alt="" loading="lazy"><span class="photo__body"><span class="photo__title">${title}</span><span class="photo__text">${text}</span></span>`, 'photo__link')}</li>`
const explore = `
<section class="section section--tint" aria-labelledby="explore-h">
  <div class="wrap">
    <div class="section__head"><h2 id="explore-h">Explore the University</h2>${A(menus.find((m) => /About DU/.test(m.label))?.links[0]?.href || '#', 'More about DU ' + svg('chev', 18), 'btn btn--outline')}</div>
    <ul class="explore">
      ${exploreCard(D.gallery.imgs[0], 'Colleges A–Z', 'Links to all 91 colleges of the University of Delhi.', st(/Colleges/).href)}
      ${exploreCard(D.gallery.imgs[1], 'Departments by faculty', '86 departments across the University’s 16 faculties.', st(/Departments/).href)}
      ${exploreCard(D.gallery.imgs[2], 'Public Self Disclosure', 'Statutory disclosures of the University.', D.quick.psd.href)}
      <li class="word">
        <span class="word__label">${A(D.quick.rajbhasha.href, '<span lang="hi">राजभाषा प्रकोष्ठ</span>')}</span>
        <span class="word__kicker" lang="hi">आज का शब्द</span>
        <b lang="hi">${esc(wHi)}</b>
        <span class="word__en">${esc(wEn || '')}</span>
      </li>
    </ul>
  </div>
</section>`

// ---------------------------------------------------------------- admissions CTA (split editorial banner)
const cta = `
<section class="section" aria-labelledby="cta-h">
  <div class="wrap">
    <div class="cta">
      <div class="cta__in">
        <p class="cta__kicker">Want to know more about University of Delhi?</p>
        <h2 id="cta-h">Ready to start your exciting journey?</h2>
        <p>Check the registration process for the academic session 2026-27.</p>
        ${A(D.cta.href, 'Go to the Admission Website ' + svg('chev', 18), 'btn btn--accent')}
      </div>
      <div class="cta__media">
        <img src="${img(D.gallery.imgs[0])}" alt="" loading="lazy" class="cta__img">
      </div>
    </div>
  </div>
</section>`

// ---------------------------------------------------------------- media (Oxford split feature + gallery)
const tile = (href, src, title, text, big = false) => A(href, `<img src="${src}" alt="" loading="lazy">${big ? `<span class="mosaic__play">${svg('play', 26)}</span>` : ''}<span class="mosaic__body"><b>${title}</b><span>${text}</span></span>`, `mosaic__tile${big ? ' mosaic__tile--big' : ''}`)
const media = `
<section class="section" aria-labelledby="media-h">
  <div class="wrap">
    <div class="section__head"><div><h2 id="media-h">DU in pictures and film</h2><p class="section__sub">A century of the University of Delhi, its campus and its people.</p></div>${A(gl(/View Entire Gallery/).href, 'View Entire Gallery ' + svg('chev', 18), 'btn btn--outline')}</div>
    <div class="mosaic">
      ${tile(ic(/Short Movie/).href, pimg('mosaic-1', D.gallery.imgs[1]), 'DU – Short Movie', 'Watch the DU short movie: a century of the University of Delhi (YouTube)', true)}
      ${tile(ic(/Glimpses/).href, pimg('mosaic-2', D.gallery.imgs[0]), esc(ic(/Glimpses/).label), 'The University’s photo gallery')}
      ${tile(ic(/Centenary/).href, pimg('mosaic-3', D.gallery.imgs[2]), esc(ic(/Centenary/).label), 'A hundred years of the University, 1922–2022')}
    </div>
    <p class="mosaic__more">${A(gl(/^Highlights 2025/).href, 'Highlights 2025 (PDF) ' + svg('arrow', 18), 'textlink')}</p>
  </div>
</section>`

// ---------------------------------------------------------------- services (light editorial cards)
const svcCard = (src, title, href) => `<li class="svc">${A(href, `<span class="svc__img"><img src="${img(src)}" alt="" loading="lazy"></span><span class="svc__body"><span class="svc__title">${title}</span>${svg('arrow', 18)}</span>`, 'svc__link')}</li>`
const services = `
<section class="section section--tint" aria-labelledby="svc-h">
  <div class="wrap">
    <div class="section__head"><h2 id="svc-h">Services</h2></div>
    <ul class="grid4">${D.services.map((s) => svcCard(s.img, esc(s.label), s.href)).join('')}</ul>
  </div>
</section>`

// ---------------------------------------------------------------- social (structured channel cards)
const social = `
<section class="section" aria-labelledby="social-h">
  <div class="wrap">
    <div class="section__head"><h2 id="social-h">DU@Social Media</h2></div>
    <div class="social">
      <div class="social__col"><div class="social__head"><span class="social__ico">${svg('fb', 20)}</span><h3>Facebook</h3></div><p>Posts load when this section scrolls into view.</p><div class="social__foot">${A(D.social.facebook, 'View posts on Facebook ' + svg('arrow', 16), 'textlink')}</div></div>
      <div class="social__col"><div class="social__head"><span class="social__ico">${svg('x', 18)}</span><h3>Posts from UnivofDelhi</h3></div><p>Posts load when this section scrolls into view.</p><div class="social__foot">${A(D.social.x, 'View posts on X ' + svg('arrow', 16), 'textlink')}</div></div>
      <div class="social__col"><div class="social__head"><span class="social__ico">${svg('yt', 20)}</span><h3>YouTube</h3></div><ul>${D.social.youtube.map((v) => `<li>${A(v.href, esc(v.label))}</li>`).join('')}</ul></div>
      <div class="social__col"><div class="social__head"><span class="social__ico">${svg('x', 18)}</span><h3>Posts from CyberDost</h3></div><p>Posts load when this section scrolls into view.</p><div class="social__foot">${A(D.social.cyberdost, 'View posts on X ' + svg('arrow', 16), 'textlink')}</div></div>
    </div>
  </div>
</section>`

// ---------------------------------------------------------------- footer (Oxford-style: white, then dark bar)
const fg = D.footer.groups.filter((x) => !/Copyright/.test(x.heading))
const legal = D.footer.all.filter((l) => /^(Privacy Policy|Disclaimer|Site Map)$/.test(l.label))
const socials = [['fb', 'Facebook', D.social.facebook], ['x', 'X', D.social.x], ['yt', 'YouTube', 'https://www.youtube.com/c/UnivofDelhi'], ['ig', 'Instagram', 'https://www.instagram.com/univofdelhi/'], ['li', 'LinkedIn', 'https://www.linkedin.com/company/univ-of-delhi/']]
const domains = D.footer.all.filter((l) => /भारत/.test(l.label))
const footer = `
<footer class="footer">
  <div class="wrap footer__main">
    <div class="footer__brand">
      <img src="${img(D.logo)}" alt="University of Delhi" width="260" height="79" loading="lazy">
      <address>${svg('pin', 20)}<span><b>North Campus</b>Delhi – 110007</span></address>
      <address>${svg('pin', 20)}<span><b>South Campus</b>Benito Juarez Marg, South Moti Bagh, New Delhi – 110021</span></address>
      ${A('https://maps.google.com/?q=University+of+Delhi', 'DU Map ' + svg('arrow', 16), 'textlink')}
    </div>
    ${fg.map((x) => `<div class="footer__col"><h2>${esc(x.heading)}</h2><ul>${x.links.map((l) => `<li>${A(l.href, L(l.label))}</li>`).join('')}</ul></div>`).join('')}
    <div class="footer__col"><h2>Website policies</h2><ul>${legal.map((l) => `<li>${A(l.href, esc(l.label))}</li>`).join('')}<li><a href="#">Accessibility Statement</a></li><li><a href="#">Help</a></li><li><a href="#">Feedback</a></li><li><a href="#">Terms of Use</a></li><li><a href="#">Copyright Policy</a></li><li><a href="#">Hyperlinking Policy</a></li></ul></div>
  </div>
  <div class="wrap footer__social">
    <h2>Connect with us</h2>
    <ul>${socials.map(([i, n, u]) => `<li><a href="${esc(u)}" aria-label="DU on ${n}">${svg(i, 22)}</a></li>`).join('')}</ul>
  </div>
  <div class="footer__bar">
    <div class="wrap footer__bar-in">
      <p>© 2026 University of Delhi · Powered by ${A('https://du.samarth.ac.in', 'Samarth')} · Maintained by ${A('https://www.du.ac.in/index.php?page=ducc', 'DUCC')} · Security audited (OWASP Top 10)</p>
      <p>${domains.map((l) => A(l.href, `<span lang="hi">${esc(l.label)}</span>`)).join(' · ')}</p>
      <p>Last updated: 24 November 2026</p>
    </div>
  </div>
</footer>`

// ---------------------------------------------------------------- CSS
const css = `
:root{
  --c-purple-50:#f7f2fa;--c-purple-100:#efe4f5;--c-purple-200:#dcc5e9;--c-purple-700:#652b7c;--c-purple-800:#51216a;--c-purple-900:#3e1952;--c-purple-950:#291036;
  --c-gold-100:#fdf3d3;--c-gold-200:#fbe6a4;--c-gold-300:#f5c84c;--c-ink:#1d1622;--c-text:#4a4352;--c-muted:#655e6d;--c-line:#e3dce8;--c-surface:#f4f1f6;--c-red-700:#b3261e;
  --font-body:"DM Sans",Arial,sans-serif;--font-heading:"Newsreader",Georgia,serif; /* alternative: "Plus Jakarta Sans","DM Sans",Arial,sans-serif */
  --fluid-bp:calc((min(100vw,1920px) - 20rem)/1600);
  --fs-sm:calc(.88875rem + 3.38*var(--fluid-bp));--fs-base:calc(1rem + 6*var(--fluid-bp));--fs-lg:calc(1.125rem + 9.5*var(--fluid-bp));
  --fs-xl:calc(1.265625rem + 14.13*var(--fluid-bp));--fs-3xl:calc(1.601875rem + 28.08*var(--fluid-bp));--fs-4xl:calc(1.801875rem + 38.31*var(--fluid-bp));
  --gutter:calc(1rem + 50*var(--fluid-bp));--section-pad:calc(3rem + 40*var(--fluid-bp));--gap:calc(1rem + 12*var(--fluid-bp));
  --r:10px;--focus:0 0 0 2px #fff,0 0 0 5px #1d1622;
}
html.hc{--c-text:#000;--c-muted:#1d1622;--c-purple-700:#3e1952;--c-surface:#fff;--c-line:#000}
*{box-sizing:border-box}html{font-size:var(--root,100%)}
body{margin:0;font-family:var(--font-body);font-size:var(--fs-base);line-height:1.6;color:var(--c-text);background:#fff;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}a{color:var(--c-purple-700);text-underline-offset:.18em}
:focus-visible{outline:none;box-shadow:var(--focus);border-radius:4px}
h1,h2,h3{font-family:var(--font-heading);font-weight:700;letter-spacing:-.02em;color:var(--c-purple-800);line-height:1.15;margin:0}
ul,ol{list-style:none;margin:0;padding:0}button{font:inherit;cursor:pointer;color:inherit}
.sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;left:0;top:0}
main{position:relative}
.wrap{max-width:calc(1440px + 2*var(--gutter));margin:0 auto;padding:0 var(--gutter)}
.ico{flex:none}
.skip{position:absolute;left:1rem;top:-80px;z-index:500;background:var(--c-purple-950);color:#fff;padding:.6rem 1rem;border-radius:6px}.skip:focus{top:.6rem}

/* buttons & links */
.btn{display:inline-flex;align-items:center;gap:.5rem;padding:.8rem 1.4rem;border-radius:999px;font-weight:500;text-decoration:none;font-size:var(--fs-sm);line-height:1.2;border:2px solid transparent;transition:background .2s,color .2s}
.btn--accent{background:var(--c-gold-300);color:var(--c-purple-950)}.btn--accent:hover{background:#fff;color:var(--c-purple-950)}
.btn--primary{background:var(--c-purple-700);color:#fff}.btn--primary:hover{background:var(--c-purple-900)}
.btn--outline{border-color:var(--c-purple-700);color:var(--c-purple-700)}.btn--outline:hover{background:var(--c-purple-700);color:#fff}
.textlink{display:inline-flex;align-items:center;gap:.3rem;font-weight:500;text-decoration:none;font-size:var(--fs-sm)}.textlink:hover{text-decoration:underline}
.chip{display:inline-block;background:var(--c-gold-300);color:var(--c-purple-950);font-size:var(--fs-sm);font-weight:500;padding:.25rem .65rem;border-radius:4px}
.iconbtn{display:inline-grid;place-items:center;grid-auto-flow:column;gap:.4rem;min-width:44px;min-height:44px;border:0;background:none;border-radius:999px;color:var(--c-purple-700)}
.iconbtn--solid{background:var(--c-purple-700);color:#fff}.iconbtn--light{color:#fff}

/* ---- header (revision 5: Oxford + LAPL minimal) ---- */
.site-header{position:relative;z-index:210;background:#fff;border-bottom:1px solid var(--c-line)}
/* utility row: light, crisp 36 px line */
.ubar{background:var(--c-purple-50);color:var(--c-purple-900);font-size:.84rem;border-bottom:1px solid var(--c-line)}
.ubar__in{display:flex;align-items:center;gap:1.25rem;min-height:36px;white-space:nowrap}
.ubar a{color:var(--c-purple-900);text-decoration:none}.ubar a:hover{text-decoration:underline}
.ubar__rec{display:flex;align-items:center;gap:.8rem}.ubar__rec a{font-weight:700;color:var(--c-purple-800)}
.ubar__dot{width:4px;height:4px;border-radius:50%;background:var(--c-purple-200)}
.quick{position:relative;padding-left:1.4rem;border-left:1px solid var(--c-purple-200)}
.utility__toggle{display:inline-flex;align-items:center;gap:.3rem;background:none;border:0;padding:.3rem 0;font-weight:500;color:var(--c-purple-900);min-height:32px}
.utility__toggle[aria-expanded=true] .ico{transform:rotate(180deg)}
.quick__menu{display:none;position:absolute;top:calc(100% + 6px);left:1rem;z-index:260;background:#fff;border-radius:10px;box-shadow:0 16px 36px rgb(41 16 54/.22);padding:.5rem;min-width:260px}
.quick__menu.open{display:block}.quick__menu a{display:block;padding:.6rem .8rem;border-radius:6px;color:var(--c-ink);white-space:normal}.quick__menu a:hover{background:var(--c-purple-50);text-decoration:none}
.quick__rec{display:none}
.tools{margin-left:auto;display:flex;align-items:center;gap:1rem}
.tools__home{display:inline-flex;align-items:center;gap:.35rem}
.lang{display:inline-flex;border:1px solid var(--c-purple-200);border-radius:999px;overflow:hidden}.lang a{padding:.1rem .75rem}.lang a[aria-current]{background:var(--c-purple-700);color:#fff}
.tsize{display:inline-flex;gap:2px}.tsize button,.contrast{background:none;border:0;color:var(--c-purple-900);font-weight:500;padding:.2rem .55rem;border-radius:999px;min-height:28px}
.tsize button[aria-pressed=true],.contrast[aria-pressed=true]{background:var(--c-purple-100)}
/* logo row */
.logorow__in{display:flex;align-items:center;gap:1.5rem;min-height:82px}
.logo img{height:clamp(48px,4.4vw,62px);width:auto}
.logorow__right{margin-left:auto;display:flex;align-items:center;gap:.9rem}
/* two-column header (5 Dec): logo on the left spanning both rows; utility row + directory/search row on the right.
   Below 1281px it falls back to the stacked layout (utility bar full width on top, logo + buttons under it). */
.hdr2{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-areas:"logo ubar" "logo row";column-gap:2.2rem}
.hdr2__logo{grid-area:logo;align-self:center;display:block;padding:.7rem 0}
.hdr2__logo img{height:clamp(78px,6.4vw,94px);width:auto;display:block}
.hdr2 > .ubar{grid-area:ubar;background:none;border-bottom:1px solid var(--c-line);font-size:.82rem}
.hdr2 > .ubar .ubar__in{min-height:40px;gap:1rem}
.hdr2 > .logorow{grid-area:row}
.hdr2 > .logorow .logorow__in{min-height:0;padding:.75rem 0}
.hdr2 > .logorow .logorow__right{margin-left:0;width:100%}
.hdr2 .hsearch{flex:1;min-width:0}.hdr2 .hsearch input{width:100%}
.hdr2 .tools{margin-left:auto}
@media (max-width:1280px){
  .hdr2{grid-template-columns:auto minmax(0,1fr);grid-template-areas:"ubar ubar" "logo row";column-gap:1.5rem}
  .hdr2 > .ubar{background:var(--c-purple-50);box-shadow:0 0 0 100vmax var(--c-purple-50);clip-path:inset(0 -100vmax)}
  .hdr2__logo{padding:.6rem 0}.hdr2__logo img{height:clamp(48px,4.4vw,62px)}
  .hdr2 > .logorow .logorow__right{justify-content:flex-end}.hdr2 .hsearch{flex:0 1 300px}
}
@media (max-width:767px){.hdr2__logo img{height:46px}}
/* two-column: the "Colleges" label lines up with "Institution of Eminence" above it (pill padding pulled into the gap) */
@media (min-width:1281px){.hdr2 .dirbtns{margin-left:-.95rem}}
@media (min-width:768px){.hdr2 .tools{gap:.55rem}.hdr2 .quick{padding-left:1rem}}
@media (max-width:1560px) and (min-width:1281px){.hdr2 .tools__home span{display:none}.hdr2 > .ubar .ubar__in{gap:.75rem}.hdr2 .ubar__rec{gap:.55rem}.hdr2 .tsize button,.hdr2 .contrast{padding:.2rem .4rem}}
@media (max-width:1400px) and (min-width:1281px){.hdr2 > .ubar{font-size:.78rem}.hdr2 .tools__sr{display:none}}
@media (max-width:1280px){.hdr2 > .logorow .logorow__in{padding:.45rem 0}.hdr2__logo{padding:.4rem 0}}
.dirbtns{display:flex;gap:.2rem}
.dirbtns button{display:inline-flex;align-items:center;gap:.35rem;background:none;border:0;padding:.6rem .95rem;border-radius:999px;font-weight:500;font-size:var(--fs-sm);color:var(--c-purple-800);min-height:44px}
.dirbtns button:hover,.dirbtns button[aria-expanded=true]{background:var(--c-purple-50)}
.dirbtns button[aria-expanded=true] .ico{transform:rotate(180deg)}
.hsearch{display:flex;align-items:center;border:1.5px solid #8a8291;border-radius:999px;overflow:hidden;width:min(300px,24vw);padding:3px;background:#fff}
.hsearch input{flex:1;min-width:0;border:0;padding:.55rem .6rem .55rem 1rem;background:none;font:inherit;font-size:.95rem;outline:none}
.hsearch:focus-within{box-shadow:var(--focus)}
.hsearch button{border:0;background:var(--c-purple-700);color:#fff;width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center}.hsearch button:hover{background:var(--c-purple-800)}
.hcta{display:inline-flex;align-items:center;background:var(--c-gold-300);color:var(--c-purple-950);text-decoration:none;font-weight:700;font-size:var(--fs-sm);padding:.75rem 1.35rem;border-radius:999px;white-space:nowrap;min-height:44px}
.hcta:hover{background:var(--c-gold-200);color:var(--c-purple-950)}
.hcta--sm{padding:.5rem .9rem;min-height:40px;font-size:.92rem}
/* purple nav row: sticky */
.navrow{position:sticky;top:0;z-index:200;background:var(--c-purple-700);color:#fff;transition:transform .25s ease,box-shadow .25s ease}
.navrow.is-stuck{box-shadow:0 6px 18px rgb(41 16 54/.25)}
html[data-sticky=smart] .navrow.is-hidden{transform:translateY(-100%)}
.navrow__in{display:flex;align-items:center;min-height:52px;gap:1rem}
.navrow__menus{display:flex;justify-content:space-between;flex:1}
.navrow__menus > li > a,.navrow__menus > li > button{display:inline-flex;align-items:center;gap:.3rem;color:#fff;text-decoration:none;background:none;border:0;font-weight:500;font-size:.94rem;min-height:52px;padding:0 .1rem;white-space:nowrap;box-shadow:inset 0 -3px 0 transparent;transition:box-shadow .2s}
.navrow__menus > li > a:hover,.navrow__menus > li > button:hover,.navrow__menus > li > button[aria-expanded=true],.navrow__menus .is-current{box-shadow:inset 0 -3px 0 var(--c-gold-300)}
.navrow__menus > li > button[aria-expanded=true] .ico{transform:rotate(180deg)}
.dd{position:relative}
.dd__panel{position:absolute;top:100%;left:-1rem;z-index:230;background:#fff;color:var(--c-ink);border-radius:0 0 10px 10px;box-shadow:0 18px 36px rgb(41 16 54/.25);padding:.6rem;min-width:280px;border-top:3px solid var(--c-gold-300)}
.dd--right .dd__panel{left:auto;right:-1rem}
.dd__panel--2{min-width:560px}.dd__panel--2 ul{columns:2;column-gap:.5rem}
.dd__panel li{break-inside:avoid}.dd__panel a{display:block;padding:.5rem .75rem;border-radius:6px;color:var(--c-ink);text-decoration:none;font-size:.93rem;line-height:1.35}
.dd__panel a:hover{background:var(--c-purple-50);color:var(--c-purple-800)}
/* smooth dropdowns (29 Nov): fade + slide in and out, including from/to display:none
   (transition-behavior: allow-discrete + @starting-style; browsers without it simply show/hide) */
.dd__panel{display:block;opacity:1;transform:none;transition:opacity .2s ease,transform .26s cubic-bezier(.2,.8,.2,1),display .26s allow-discrete;transition-behavior:allow-discrete}
.dd__panel[hidden]{display:none;opacity:0;transform:translateY(-8px);transition-duration:.14s,.14s,.14s}
@starting-style{.dd__panel:not([hidden]){opacity:0;transform:translateY(-8px)}}
.dd__panel.mega{transform-origin:top center}
.dd__panel.mega[hidden]{transform:translateY(-12px)}
@starting-style{.dd__panel.mega:not([hidden]){opacity:0;transform:translateY(-12px)}}
/* switching menu to menu: panel stays put, only its content cross-fades */
.navrow.is-switching .dd__panel{transition:none}
.dd__panel.mega:not([hidden]) .mega__in,.dd__panel.mega:not([hidden]) .mega__also{animation:megaIn .32s cubic-bezier(.2,.8,.2,1) both}
@keyframes megaIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.navrow__menus .ico{transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.navrow__menus > li > button{transition:box-shadow .2s ease,color .2s ease}
/* directory panels (Colleges, Departments, Important Links) and search: same fade + slide */
.panel{display:block;opacity:1;transform:none;transition:opacity .2s ease,transform .26s cubic-bezier(.2,.8,.2,1),display .26s allow-discrete;transition-behavior:allow-discrete}
.panel[hidden]{display:none;opacity:0;transform:translateY(-12px);transition-duration:.14s,.14s,.14s}
@starting-style{.panel:not([hidden]){opacity:0;transform:translateY(-12px)}}
.navrow.is-switching .panel{transition:none}
.panel:not([hidden]) > .wrap{animation:megaIn .32s cubic-bezier(.2,.8,.2,1) both}
.dirbtns .ico{transition:transform .25s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){.panel:not([hidden]) > .wrap{animation:none}}
/* page dims softly behind a mega panel */
html::after{content:"";position:fixed;inset:0;z-index:150;background:rgb(41 16 54/.28);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s ease,visibility 0s linear .25s}
html:is(.mega-open,.dir-open)::after{opacity:1;visibility:visible;transition:opacity .25s ease,visibility 0s}
@media (prefers-reduced-motion:reduce){.dd__panel.mega:not([hidden]) .mega__in,.dd__panel.mega:not([hidden]) .mega__also{animation:none}}
/* mega menus (29 Nov, after buffalo.edu): full width under the purple bar */
.dd.dd--mega{position:static}
.dd__panel.mega{left:0;right:0;top:100%;min-width:0;padding:0;border-radius:0;max-height:calc(100vh - 60px);overflow:auto;box-shadow:0 24px 40px rgb(41 16 54/.22)}
.mega__in{padding-top:1.6rem;padding-bottom:1.8rem}
.mega__title{margin:0 0 1.1rem;font-family:var(--font-heading);font-weight:700;letter-spacing:-.02em;font-size:1.6rem;line-height:1.2;color:var(--c-purple-900)}
.mega__body{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(3,minmax(0,1fr));gap:0 2rem}
.mega__body--box{grid-template-columns:minmax(0,1.3fr) repeat(var(--mega-cols,3),minmax(0,1fr)) minmax(0,1.15fr)}
.mega__intro img{display:block;width:100%;max-width:260px;aspect-ratio:3/2;object-fit:cover;border-radius:10px;margin-bottom:.8rem}
.mega__intro p{margin:0;color:var(--c-text);font-size:.95rem;line-height:1.55}
.mega__group{border-left:1px dotted var(--c-purple-200);padding-left:1.2rem}
.mega__h,.mega__boxh{margin:0 0 .5rem;font-weight:700;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-800)}
.dd__panel.mega ul{margin:0;padding:0;list-style:none;columns:auto}
.dd__panel.mega li a{position:relative;display:block;padding:.38rem .2rem .38rem 1rem;border-radius:0;border-bottom:1px dotted var(--c-line);font-size:.92rem;line-height:1.35;color:var(--c-ink)}
.dd__panel.mega li a::before{content:"›";position:absolute;left:.2rem;top:.36rem;color:var(--c-purple-700);font-weight:700}
.dd__panel.mega li a:hover{background:none;color:var(--c-purple-700);text-decoration:underline;text-underline-offset:3px}
.mega__box{background:var(--c-purple-50);border-top:3px solid var(--c-purple-700);border-radius:0 0 10px 10px;padding:.9rem 1rem 1rem}
.mega__box li:last-child a{border-bottom:0}
.mega__also{background:var(--c-purple-100);font-size:.85rem}
.mega__also .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem 1.2rem;padding-top:.65rem;padding-bottom:.65rem}
.mega__also span{font-weight:700;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-900)}
.mega__also ul{display:flex;flex-wrap:wrap;gap:.2rem 1.2rem}
.dd__panel.mega .mega__also li a{border:0;padding:.2rem 0 .2rem .9rem;font-size:.86rem;color:var(--c-purple-800)}
.dd__panel.mega .mega__also li a::before{left:0;top:.18rem}
@media (max-width:1280px){.mega__body,.mega__body--box{grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2rem 1.6rem}.mega__intro{grid-column:1/-1;display:flex;gap:1.2rem;align-items:center}.mega__intro img{width:180px;margin:0}.mega__group:nth-child(2){border-left:0;padding-left:0}}
.navrow__emblem,.navrow__compact,.navrow__bar{display:none}
.navrow__emblem img{height:38px;width:auto;background:#fff;border-radius:50%;padding:2px}
.navrow__compact{align-items:center;gap:.5rem}
.navrow__bar .menu-btn{display:inline-flex;align-items:center;gap:.4rem;background:none;border:0;color:#fff;font-weight:500;min-height:52px;padding:0}
/* compact sticky: emblem + search + Admissions appear once the bar is stuck (Home moves to the emblem) */
html:is([data-sticky=compact],[data-sticky=smart]) .navrow.is-stuck .navrow__emblem{display:block}
html:is([data-sticky=compact],[data-sticky=smart]) .navrow.is-stuck .navrow__compact{display:flex}
html:is([data-sticky=compact],[data-sticky=smart]) .navrow.is-stuck .navrow__menus > li:first-child{display:none}
html:is([data-sticky=compact],[data-sticky=smart]) .navrow.is-stuck .navrow__menus > li > a,html:is([data-sticky=compact],[data-sticky=smart]) .navrow.is-stuck .navrow__menus > li > button{font-size:.88rem}
.navrow .panel{top:100%}
/* panels */
.panel{position:absolute;left:0;right:0;z-index:220;background:#fff;color:var(--c-text);box-shadow:0 20px 40px rgb(41 16 54/.18);max-height:75vh;overflow:auto;padding:2rem 0 2.5rem}
.panel__head{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem}.panel__head h2{font-size:var(--fs-xl)}
.panel__grid{column-count:var(--cols);column-gap:2.5rem}.panel__group{break-inside:avoid;margin-bottom:1.4rem}
.panel__group h3{font-family:var(--font-body);font-size:.8rem;font-weight:700;color:var(--c-purple-800);letter-spacing:.06em;text-transform:uppercase;margin-bottom:.4rem}
.panel__group li{padding:.18rem 0;font-size:var(--fs-sm)}.panel__group a{text-decoration:none}.panel__group a:hover{text-decoration:underline}
.search label{display:block;font-family:var(--font-heading);font-weight:700;font-size:var(--fs-xl);color:var(--c-purple-800);margin-bottom:.8rem}
.search__row{display:flex;gap:.5rem}.search__row input{flex:1;min-width:0;padding:.85rem 1.25rem;border:1px solid #8a8291;border-radius:999px;font:inherit;background:#fff}
/* menu overlay */
.menu{position:fixed;inset:0;z-index:300;background:var(--c-purple-950);color:#fff;overflow:auto;padding-bottom:3rem}
.menu__top{display:flex;justify-content:space-between;align-items:center;min-height:104px}
.menu__logo{height:56px;width:auto;background:#fff;border-radius:6px;padding:4px 8px}
.menu__body{display:grid;grid-template-columns:minmax(280px,1fr) 1.8fr;gap:4rem;margin-top:1rem}
.menu__list button{width:100%;display:flex;justify-content:space-between;align-items:center;background:none;border:0;border-bottom:1px solid rgb(255 255 255/.14);color:#fff;font-family:var(--font-heading);font-weight:600;letter-spacing:-.01em;font-size:var(--fs-xl);padding:.7rem 0;text-align:left}
.menu__list button .ico{color:var(--c-gold-300);opacity:0;transition:opacity .2s}
.menu__list button[aria-selected=true],.menu__list button:hover{color:var(--c-gold-300)}.menu__list button[aria-selected=true] .ico,.menu__list button:hover .ico{opacity:1}
.menu__panels h2{color:#fff;font-size:var(--fs-3xl);margin-bottom:1.2rem}
.menu__group{font-family:var(--font-body);font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--c-gold-200);margin:1.2rem 0 .3rem}
.menu__panels ul{columns:2;column-gap:2.5rem}.menu__panels li{break-inside:avoid;padding:.45rem 0;border-bottom:1px solid rgb(255 255 255/.08)}
.menu__panels a{color:var(--c-purple-100);text-decoration:none}.menu__panels a:hover{color:#fff;text-decoration:underline}

/* highlights: running text */
.highlights{background:#faf6ea;border-bottom:1px solid var(--c-line);font-size:var(--fs-sm);color:var(--c-purple-950)}
.highlights__in{display:flex;align-items:center;gap:1rem;min-height:40px}
.highlights__label{flex:none;font-weight:700;letter-spacing:.05em;text-transform:uppercase;font-size:.74rem;color:var(--c-purple-800)}
.marquee{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 28px,#000 calc(100% - 28px),transparent)}
.marquee__track{display:flex;width:max-content;animation:marquee var(--mq-dur,30s) linear infinite}
.marquee:hover .marquee__track,.marquee:focus-within .marquee__track,.highlights.is-paused .marquee__track{animation-play-state:paused}
@keyframes marquee{to{transform:translateX(-50%)}}
.marquee__list{display:flex;flex-wrap:nowrap;white-space:nowrap;padding:.3rem 0}
.marquee__list li{display:flex;align-items:center;gap:.45rem}
.marquee__list li::after{content:"";width:5px;height:5px;border-radius:50%;background:var(--c-gold-300);margin:0 1.4rem}
.highlights a{color:var(--c-purple-950);text-decoration:none}.highlights a:hover,.highlights a:focus-visible{text-decoration:underline}
.highlights .tag{font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:var(--c-red-700);color:#fff;padding:.1rem .4rem;border-radius:3px}
.marquee__btn{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1px solid var(--c-line);background:#fff;color:var(--c-purple-800);cursor:pointer}
.marquee__btn:hover{background:#f4effa}
/* ---- look trials (26 Nov): ?hero=white|tint|photo  ?bar=white|lavender|gold ---- */
/* hero: light backgrounds (white / DU lavender tint) */
html:is([data-hero=white],[data-hero=tint]) .hero{background:#fff;color:var(--c-ink);border-bottom:1px solid var(--c-line)}
html[data-hero=tint] .hero{background:var(--c-purple-50)}
html:is([data-hero=white],[data-hero=tint]) .hero__title{color:var(--c-purple-950)}
html:is([data-hero=white],[data-hero=tint]) .hero__sum{color:var(--c-text)}
html:is([data-hero=white],[data-hero=tint]) .slide__media{box-shadow:0 18px 40px rgb(41 16 54/.16);background:var(--c-purple-100)}
html:is([data-hero=white],[data-hero=tint]) .hero .btn--accent{background:var(--c-purple-700);color:#fff}
html:is([data-hero=white],[data-hero=tint]) .hero .btn--accent:hover{background:var(--c-purple-800)}
html:is([data-hero=white],[data-hero=tint]) .chip--ghost{background:var(--c-purple-100);color:var(--c-purple-800)}
html:is([data-hero=white],[data-hero=tint]) .hero__controls button{background:var(--c-purple-100);color:var(--c-purple-800)}
html:is([data-hero=white],[data-hero=tint]) .hero__controls button:hover{background:var(--c-purple-200)}
html:is([data-hero=white],[data-hero=tint]) .hero__dots button{background:none!important}
html:is([data-hero=white],[data-hero=tint]) .hero__dots span{background:var(--c-purple-200)}
html:is([data-hero=white],[data-hero=tint]) .hero__dots button[aria-current] span{background:var(--c-purple-700)}
html:is([data-hero=white],[data-hero=tint]) .hero__count{color:var(--c-muted)}html:is([data-hero=white],[data-hero=tint]) .hero__count b{color:var(--c-ink)}
/* hero: LAPL-style full-width photo, text over a darkened lower edge */
html[data-hero=photo] .hero{background:#140a1b}
html[data-hero=photo] .slide{min-height:min(74vh,620px);align-items:flex-end}
html[data-hero=photo] .slide__grid{grid-template-columns:1fr;padding-top:9rem;padding-bottom:5.5rem}
html[data-hero=photo] .slide__media{position:absolute;inset:0;border-radius:0;aspect-ratio:auto;box-shadow:none;order:0}
html[data-hero=photo] .slide__media::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgb(20 8 28/.92) 0%,rgb(20 8 28/.62) 38%,rgb(20 8 28/.08) 72%),linear-gradient(90deg,rgb(20 8 28/.7) 0%,rgb(20 8 28/.35) 45%,transparent 65%)}
html[data-hero=photo] .slide__body{max-width:760px}
html[data-hero=photo] .hero__title{text-shadow:0 2px 18px rgb(0 0 0/.35)}
html[data-hero=photo] .hero__sum{color:#f1e9f6}
/* marquee strip */
html[data-bar=white] .highlights{background:#fff}
html[data-bar=lavender] .highlights{background:var(--c-purple-50)}
html:is([data-bar=white],[data-bar=lavender]) .highlights__label{background:var(--c-purple-700);color:#fff;padding:.3rem .6rem;border-radius:4px}
html[data-bar=gold] .highlights{background:var(--c-gold-300);border-bottom-color:#e2b43a}
html[data-bar=gold] .highlights__label{background:var(--c-purple-950);color:var(--c-gold-300);padding:.3rem .6rem;border-radius:4px}
html[data-bar=gold] .marquee__list li::after{background:var(--c-purple-950)}
html[data-bar=gold] .highlights a{font-weight:500}
html[data-bar=gold] .urgent a{color:var(--c-purple-950)!important;font-weight:700}
html[data-bar=gold] .marquee__btn{border-color:rgb(41 16 54/.25);background:rgb(255 255 255/.55);color:var(--c-purple-950)}
@media (prefers-reduced-motion:reduce){.marquee{overflow-x:auto;-webkit-mask-image:none;mask-image:none}.marquee__track{animation:none}.marquee__list[aria-hidden]{display:none}.marquee__btn{display:none}}
.urgent a{color:var(--c-red-700)!important;font-weight:500}

/* hero carousel (editorial split: zero text-on-text collision) */
.hero{position:relative;background:var(--c-purple-950);color:#fff;overflow:hidden}
.hero__slides{display:grid}
.slide{grid-area:1/1;position:relative;min-height:min(62vh,540px);display:flex;align-items:center;opacity:0;visibility:hidden;transition:opacity .5s ease,visibility 0s .5s}
.slide.is-active{opacity:1;visibility:visible;transition:opacity .5s ease}
.slide__grid{display:grid;grid-template-columns:1.05fr 1fr;gap:clamp(1.75rem,4vw,4rem);align-items:center;padding-top:2.5rem;padding-bottom:4.75rem;width:100%}
.slide__body{position:relative;z-index:1}
.chip--ghost{background:rgb(255 255 255/.12);color:var(--c-gold-200)}
.slide__media{position:relative;border-radius:var(--r);overflow:hidden;aspect-ratio:16/10;background:var(--c-purple-900);box-shadow:0 20px 44px rgb(0 0 0/.28)}
.slide__img{width:100%;height:100%;object-fit:cover;display:block}
.hero__title{color:#fff;font-size:var(--fs-4xl);line-height:1.1;max-width:19ch;margin:.85rem 0 .75rem}.hero__title--long{font-size:var(--fs-3xl);max-width:24ch}
.hero__sum{font-size:var(--fs-lg);max-width:42ch;margin:0 0 1.5rem;color:var(--c-purple-100)}
.hero__controls{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;gap:.9rem;padding-bottom:1.35rem}
.hero__controls button{display:grid;place-items:center;border:0;background:rgb(255 255 255/.14);color:#fff;border-radius:50%;width:44px;height:44px;transition:background .2s}
.hero__controls button:hover{background:rgb(255 255 255/.28)}
.hero__arrow[data-dir="-1"] svg{transform:rotate(180deg)}
.hero__dots{display:flex;gap:.2rem;margin-left:.4rem}
.hero__dots button{width:44px;height:44px;background:none!important;border-radius:0}
.hero__dots span{display:block;width:36px;height:4px;border-radius:2px;background:rgb(255 255 255/.4);transition:background .2s}
.hero__dots button[aria-current] span{background:var(--c-gold-300)}
.hero__count{margin-left:auto;font-size:var(--fs-sm);color:var(--c-purple-100)}.hero__count b{color:#fff}

/* sections */
.section{padding:var(--section-pad) 0}.section--tint{background:var(--c-surface)}
.section__head{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-bottom:calc(1.2rem + 10*var(--fluid-bp))}
.section__head h2{font-size:var(--fs-3xl)}.h-hi{color:var(--c-muted);font-size:.7em;margin-left:.3em}

/* stories (borderless cards, clean eyebrow below image) */
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.story__link{display:block;text-decoration:none;color:inherit}
.story__img{display:block;position:relative;border-radius:var(--r);overflow:hidden;background:var(--c-purple-100);aspect-ratio:3/2}
.story__img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.story__meta{display:block;margin-top:.85rem;font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-muted)}
.story__title{display:block;margin-top:.35rem;font-family:var(--font-heading);font-weight:500;letter-spacing:-.01em;font-size:var(--fs-lg);line-height:1.3;color:var(--c-purple-800)}
.story__img + .story__title{margin-top:.9rem}
.story__link:hover img{transform:scale(1.04)}.story__link:hover .story__title{text-decoration:underline;text-decoration-thickness:1px}

/* light editorial band: course search + tasks (breaks up dark hero) */
.band{background:var(--c-surface);color:var(--c-ink);padding:calc(var(--section-pad)*.85) 0;border-bottom:1px solid var(--c-line)}
.course{display:grid;grid-template-columns:1fr 1.25fr;gap:2.5rem;align-items:end;padding-bottom:calc(var(--section-pad)*.6);border-bottom:1px solid var(--c-line)}
.course h2{color:var(--c-purple-800);font-size:var(--fs-3xl)}
.course fieldset{border:0;padding:0;margin:0 0 .9rem;display:flex;gap:1.5rem;flex-wrap:wrap}
.course fieldset label{display:flex;align-items:center;gap:.5rem;cursor:pointer;font-weight:500;color:var(--c-purple-900)}.course input[type=radio]{accent-color:var(--c-purple-700);width:18px;height:18px}
.course .search__row input{border:1.5px solid var(--c-line);padding:.95rem 1.1rem;background:#fff}
.tasks{display:grid;grid-template-columns:repeat(3,1fr);column-gap:var(--gap);margin-top:calc(var(--section-pad)*.35)}
.tasks li{display:flex}.task{flex:1;display:flex;align-items:center;gap:1.1rem;padding:1.25rem 0;border-bottom:1px solid var(--c-line);color:var(--c-ink);text-decoration:none}
.task .ico:first-child{color:var(--c-purple-700)}.task__text{flex:1}.task__text b{display:block;font-family:var(--font-heading);font-weight:500;letter-spacing:-.01em;font-size:var(--fs-lg);line-height:1.25;color:var(--c-purple-800)}
.task__text span{font-size:var(--fs-sm);color:var(--c-muted)}
.task .ico:last-child{color:var(--c-purple-700);transition:transform .2s}.task:hover b{text-decoration:underline}.task:hover .ico:last-child{transform:translateX(4px)}

/* tabs (underline) */
.tabs__list{display:flex;gap:.5rem;margin-bottom:1.5rem;overflow-x:auto;scrollbar-width:thin;padding:2px}
.tabs__list [role=tab]{background:#fff;border:1px solid var(--c-purple-200);border-radius:999px;padding:.55rem 1.15rem;font-weight:500;font-size:var(--fs-sm);color:var(--c-purple-900);white-space:nowrap;min-height:44px;transition:background .2s,color .2s}
.tabs__list [role=tab]:hover{background:var(--c-purple-100);color:var(--c-purple-800)}
.tabs__list [role=tab][aria-selected=true]{background:var(--c-purple-700);border-color:var(--c-purple-700);color:#fff}

/* notices (rows, no box) */
.notices{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(5,auto);column-gap:calc(2rem + 30*var(--fluid-bp))}
.notice{display:flex;gap:1.15rem;padding:1.1rem .4rem;border-bottom:1px solid var(--c-line);transition:background .15s}
.notice:hover{background:rgb(101 43 124/.03)}
.date{flex:none;width:4rem;padding-right:.9rem;border-right:1px solid var(--c-line);text-align:center;color:var(--c-muted);font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;line-height:1.15}
.date b{display:block;font-family:var(--font-heading);font-weight:700;font-size:1.8rem;color:var(--c-purple-700);letter-spacing:0;line-height:1}
.notice__text a{font-weight:500;color:var(--c-ink);text-decoration:none;line-height:1.45}.notice__text a:hover{color:var(--c-purple-700);text-decoration:underline}
.notice__meta{display:flex;gap:.4rem;margin-top:.35rem}
.tag{font-size:.73rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--c-purple-700)}
.tag--new{background:var(--c-gold-300);color:var(--c-purple-950);padding:.06rem .45rem;border-radius:3px}
.notices__foot{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-top:1.25rem}
.more{background:none;border:0;color:var(--c-purple-700);font-weight:500;text-decoration:underline;min-height:44px;padding:0}

/* stats */
.stats{background:var(--c-purple-700);color:#fff;padding:calc(var(--section-pad)*.85) 0}
.stats__title{color:var(--c-gold-200);font-family:var(--font-body);font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:1.5rem}
.stats__list{display:grid;grid-template-columns:repeat(6,1fr);gap:1.5rem}
.stats__list > li + li{border-left:1px solid rgb(255 255 255/.18);padding-left:1.5rem}
.stats b{display:block;font-family:var(--font-heading);font-weight:700;letter-spacing:-.025em;font-size:var(--fs-4xl);color:#fff;line-height:1}
.stats span{display:inline-flex;align-items:center;gap:.3rem;margin-top:.5rem;color:var(--c-purple-100);font-size:var(--fs-sm)}
.stats a{color:#fff;text-decoration:none}.stats a:hover span{text-decoration:underline;color:#fff}

/* explore */
.explore{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.photo__link{position:relative;display:block;border-radius:var(--r);overflow:hidden;aspect-ratio:4/5;color:#fff;text-decoration:none;background:var(--c-purple-950)}
.photo__link img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.photo__link::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgb(41 16 54/.92) 0%,rgb(41 16 54/.35) 45%,rgb(41 16 54/0) 70%)}
.photo__body{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:1.3rem}
.photo__title{display:block;font-family:var(--font-heading);font-weight:600;letter-spacing:-.01em;font-size:var(--fs-xl);line-height:1.2}.photo__text{display:block;font-size:var(--fs-sm);margin-top:.3rem;color:var(--c-purple-100)}
.photo__link:hover img{transform:scale(1.04)}.photo__link:hover .photo__title{text-decoration:underline;text-decoration-thickness:1px}
.story__text{display:block;margin-top:.4rem;font-size:var(--fs-sm);color:var(--c-text)}
.word{border-radius:var(--r);background:var(--c-gold-100);border:1px solid var(--c-line);border-top:3px solid var(--c-purple-700);padding:1.6rem;display:flex;flex-direction:column}
.word__label a{font-weight:700;text-decoration:none;color:var(--c-purple-800)}.word__label a:hover{text-decoration:underline}
.word__kicker{margin-top:auto;font-size:var(--fs-sm);color:var(--c-muted)}
.word b{font-weight:500;font-size:var(--fs-4xl);color:var(--c-purple-800);line-height:1.25}
.word__en{font-size:var(--fs-lg);color:var(--c-purple-800)}

/* CTA (split banner: clean text panel + framed photo) */
.cta{display:grid;grid-template-columns:1.15fr 1fr;border-radius:var(--r);overflow:hidden;background:var(--c-purple-950);color:#fff}
.cta__in{padding:clamp(2rem,4vw,3.5rem);display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.cta__kicker{color:var(--c-gold-200);margin:0 0 .5rem;font-size:var(--fs-sm);font-weight:500}.cta h2{color:#fff;font-size:var(--fs-3xl);max-width:17ch}.cta p{max-width:42ch;margin:.8rem 0 1.6rem;color:var(--c-purple-100)}
.cta__media{position:relative;min-height:280px;background:var(--c-purple-900)}
.cta__img{width:100%;height:100%;object-fit:cover;display:block}

/* media split */
.split{display:grid;grid-template-columns:1.25fr 1fr;border-radius:var(--r);overflow:hidden;background:var(--c-purple-950);color:#fff}
.video{position:relative;border:0;padding:0;background:#000;display:block;width:100%;min-height:100%}
.video img{width:100%;height:100%;object-fit:cover;aspect-ratio:16/10;opacity:.85}
.video__play{position:absolute;inset:0;display:grid;place-items:center}.video__play svg{width:76px;height:76px;padding:20px;border-radius:50%;background:var(--c-gold-300);color:var(--c-purple-950);fill:var(--c-purple-950);transition:transform .2s}
.video:hover .video__play svg{transform:scale(1.08)}
.split__text{padding:calc(1.5rem + 30*var(--fluid-bp));display:flex;flex-direction:column;justify-content:center}
.split__text h3{color:#fff;font-size:var(--fs-3xl)}.split__text p{color:var(--c-purple-100);margin:.8rem 0 1.4rem}
.arrowlist li{border-top:1px solid rgb(255 255 255/.14)}.arrowlist a{display:flex;justify-content:space-between;align-items:center;padding:.85rem 0;color:#fff;text-decoration:none;font-weight:500}
.arrowlist a:hover{color:var(--c-gold-300)}
.strip{margin-top:calc(var(--gap)*1.5)}.strip__track{display:flex;gap:var(--gap);overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none}
.strip figure{margin:0;flex:0 0 calc((100% - 2*var(--gap))/3);scroll-snap-align:start}.strip img{border-radius:var(--r);aspect-ratio:16/9;object-fit:cover;width:100%}
.strip__ctrl{display:flex;gap:.6rem;align-items:center;margin-top:1rem}
.strip__ctrl button{width:44px;height:44px;border-radius:50%;border:0;background:var(--c-purple-700);color:#fff;display:grid;place-items:center}
.strip__ctrl button:first-child svg{transform:rotate(180deg)}.strip__ctrl button:hover{background:var(--c-purple-900)}.strip__ctrl .textlink{margin-left:auto}

/* services (light editorial cards) */
.svc__link{display:flex;flex-direction:column;height:100%;background:#fff;border:1px solid var(--c-line);border-radius:var(--r);overflow:hidden;text-decoration:none;color:inherit;transition:border-color .2s,transform .2s,box-shadow .2s}
.svc__link:hover{border-color:var(--c-purple-700);transform:translateY(-2px);box-shadow:0 10px 24px rgb(41 16 54/.08)}
.svc__img{display:block;aspect-ratio:16/10;overflow:hidden;background:var(--c-purple-100)}
.svc__img img{width:100%;height:100%;object-fit:cover;transition:transform .35s}
.svc__link:hover .svc__img img{transform:scale(1.04)}
.svc__body{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:1rem 1.15rem;margin-top:auto}
.svc__title{font-family:var(--font-heading);font-weight:500;font-size:var(--fs-lg);line-height:1.25;color:var(--c-purple-800)}
.svc__body .ico{color:var(--c-purple-700);flex:none;transition:transform .2s}
.svc__link:hover .svc__body .ico{transform:translateX(3px)}

/* social (structured channel cards) */
.social{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.social__col{background:var(--c-surface);border:1px solid var(--c-line);border-top:3px solid var(--c-purple-700);border-radius:0 0 var(--r) var(--r);padding:1.35rem;display:flex;flex-direction:column}
.social__head{display:flex;align-items:center;gap:.65rem;margin-bottom:.75rem}
.social__ico{width:34px;height:34px;border-radius:50%;background:var(--c-purple-700);color:#fff;display:grid;place-items:center;flex:none}
.social__col h3{font-family:var(--font-body);font-weight:700;font-size:var(--fs-base);color:var(--c-purple-800);margin:0}
.social__col p{color:var(--c-muted);font-size:var(--fs-sm);margin:.25rem 0 .5rem}
.social__col li{padding:.55rem 0;border-bottom:1px solid var(--c-line);font-size:var(--fs-sm)}.social__col li:last-child{border-bottom:0}.social__col li a{text-decoration:none;color:var(--c-ink)}.social__col li a:hover{color:var(--c-purple-700);text-decoration:underline}
.social__foot{margin-top:auto;padding-top:1rem}

/* footer */
.footer{background:#fff;border-top:1px solid var(--c-line);font-size:var(--fs-sm)}
.footer__main{display:grid;grid-template-columns:1.5fr repeat(5,1fr);gap:2rem;padding-top:var(--section-pad);padding-bottom:2.5rem}
.footer__brand img{height:64px;width:auto;margin-bottom:1.2rem}
.footer address{font-style:normal;display:flex;gap:.6rem;margin-bottom:.8rem;color:var(--c-text)}.footer address .ico{color:var(--c-purple-700);margin-top:2px}
.footer address b{display:block;color:var(--c-purple-800)}
.footer__col h2{font-size:var(--fs-base);font-weight:700;margin-bottom:.9rem}
.footer__col li{padding:.3rem 0}.footer__col a{color:var(--c-text);text-decoration:none}.footer__col a:hover{color:var(--c-purple-700);text-decoration:underline}
.footer__social{display:flex;align-items:center;gap:2rem;padding-top:1.6rem;padding-bottom:1.6rem;border-top:1px solid var(--c-line)}
.footer__social h2{font-size:var(--fs-xl)}.footer__social ul{display:flex;gap:.7rem}
.footer__social a{width:48px;height:48px;border-radius:50%;background:var(--c-purple-700);color:#fff;display:grid;place-items:center}.footer__social a:hover{background:var(--c-purple-900)}
.footer__bar{background:var(--c-purple-950);color:var(--c-purple-200)}
.footer__bar-in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.4rem 2rem;padding-top:1.1rem;padding-bottom:1.1rem}.footer__bar p{margin:0}
.footer__bar a{color:#fff;text-decoration:none}.footer__bar a:hover{text-decoration:underline}

.mockflag{position:fixed;right:12px;bottom:12px;z-index:150;background:var(--c-ink);color:#fff;font-size:12px;padding:5px 10px;border-radius:999px;opacity:.85;pointer-events:none}

/* serif headings at the weight that is actually loaded (500), like Oxford; never synthesize bold */
h1,h2,h3,.hero__title,.task__text b,.story__title,.date b,.stats b,.photo__title,.menu__list button,.search label,.footer__col h2{font-weight:500;letter-spacing:-.005em}
html{font-synthesis:none}

/* responsive */
@media (max-width:1180px){
  .dirbtns,.tools__sr,.tools__home span{display:none}.navrow__menus,.navrow__emblem{display:none!important}.navrow__bar{display:flex;flex:1}.navrow__compact{display:flex!important;margin-left:auto}
  .navrow .navrow__compact .iconbtn{display:grid}.hsearch{display:none}.logorow__right .hcta{display:none}
  .slide__grid{grid-template-columns:1fr;gap:1.75rem;padding-top:2rem;padding-bottom:4.5rem}.slide__media{order:-1}
  html[data-hero=photo] .slide__grid{padding-top:12rem;padding-bottom:5rem}html[data-hero=photo] .slide__media{order:0}
  .grid4,.explore,.social{grid-template-columns:repeat(2,1fr)}.tasks{grid-template-columns:repeat(2,1fr)}
  .stats__list{grid-template-columns:repeat(3,1fr)}.stats__list > li + li{border-left:0;padding-left:0}
  .footer__main{grid-template-columns:repeat(3,1fr)}
  .course,.cta,.split{grid-template-columns:1fr}
  .menu__body{grid-template-columns:1fr 1.5fr;gap:2rem}
}
@media (max-width:767px){
  .ubar__in{gap:.8rem;min-height:44px}.ubar__rec{display:none}.quick{padding-left:0;border-left:0}.quick__rec{display:block}.quick__menu{left:0}
  .tools{gap:.5rem}.tools__home{display:none}.lang a{padding:.1rem .6rem}
  .logorow__in{min-height:72px}.logo img{height:46px}
  .hcta--sm{padding:.45rem .7rem;font-size:.85rem}
  .slide{min-height:0}.slide__grid{padding-top:1.25rem;padding-bottom:4.75rem}.hero__controls{gap:.4rem}.hero__dots span{width:20px}.hero__count{display:none}
  .grid4{grid-template-columns:1fr;gap:1.4rem}
  .section .grid4 .story__link{display:grid;grid-template-columns:110px 1fr;gap:1rem;align-items:center}
  .section .grid4 .story__img{aspect-ratio:1;grid-row:span 2}.section .grid4 .story__meta{margin-top:0}.section .grid4 .story__title{margin-top:.2rem;font-size:1.05rem}
  .tasks{grid-template-columns:1fr}.task{padding:1.1rem 0}
  .notices{grid-template-columns:1fr;grid-auto-flow:row;grid-template-rows:none}
  .tabs__list{gap:1.4rem}
  .highlights__in{gap:.6rem}.highlights__label{font-size:.68rem}
  .stats__list{grid-template-columns:repeat(2,1fr);row-gap:1.8rem}
  .explore{grid-template-columns:1fr}.explore .story__link{display:grid;grid-template-columns:110px 1fr;column-gap:1rem;align-items:start}.explore .story__img{aspect-ratio:1;grid-row:span 2}.explore .story__title{margin-top:0;font-size:1.05rem}.explore .story__text{margin-top:.2rem}.word{padding:1.2rem}
  .strip figure{flex:0 0 84%}
  .section--tint .grid4:has(.svc){grid-template-columns:1fr 1fr}
  .social{grid-template-columns:1fr}.footer__main{grid-template-columns:1fr 1fr}.footer__brand{grid-column:1/-1}
  .footer__social{flex-direction:column;align-items:flex-start;gap:1rem}
  .menu__body{grid-template-columns:1fr}.menu__panels ul{columns:1}.menu__top{min-height:76px}
  .panel__grid{column-count:1}
}
/* ---- 26 Nov: quick access, notices + events, DU in Focus, stats icons, campus mosaic ---- */
:root{--qa-lift:56px}
.hero__controls{bottom:var(--qa-lift)}
.slide__grid{padding-bottom:calc(4.75rem + var(--qa-lift))}
html[data-hero=photo] .slide__grid{padding-bottom:calc(5.5rem + var(--qa-lift))}
.qa{position:relative;z-index:5;margin-top:calc(-1*var(--qa-lift));background:linear-gradient(transparent var(--qa-lift),var(--c-purple-100) var(--qa-lift))}
.qa__list{display:grid;grid-template-columns:repeat(6,1fr);gap:.25rem;background:#fff;border-radius:22px;box-shadow:0 18px 44px rgb(41 16 54/.16);padding:.5rem}
.qa__list li{display:flex}.qa__list li + li{position:relative}
.qa__list li + li::before{content:"";position:absolute;left:-.15rem;top:22%;bottom:22%;width:1px;background:var(--c-line)}
.qa__link{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:.3rem;padding:1.1rem .7rem 1rem;border-radius:16px;text-decoration:none;color:var(--c-ink);transition:background .2s}
.qa__link:hover{background:var(--c-purple-50)}
.qa__ico{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--c-purple-50);color:var(--c-purple-700);margin-bottom:.35rem;transition:background .2s,color .2s}
.qa__link:hover .qa__ico{background:var(--c-purple-700);color:#fff}
.qa__link b{font-weight:600;font-size:.98rem;line-height:1.25;color:var(--c-purple-900)}
.qa__sub{font-size:.8rem;line-height:1.35;color:var(--c-muted)}
.band{border-bottom:0;padding-top:calc(var(--section-pad)*.7)}
.course{padding-bottom:0;border-bottom:0}
/* notices + events */
.ne{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:calc(2rem + 40*var(--fluid-bp));align-items:start}
.ne .tabs__list{flex-wrap:wrap}
.ne .notices{grid-template-columns:1fr;grid-auto-flow:row;grid-template-rows:none}
.ne .notice{padding:.9rem .4rem}
.notices.collapsed .notice:nth-child(n+7){display:none}
.more{border:1px solid var(--c-purple-200)!important;border-radius:999px;padding:.5rem 1.1rem!important;text-decoration:none!important;background:#fff!important}.more:hover{background:var(--c-purple-50)!important}
.ne__side{background:#fff;border-radius:20px;padding:calc(1.25rem + 10*var(--fluid-bp));box-shadow:0 10px 30px rgb(41 16 54/.06)}
.ne__side .section__head h2{font-size:var(--fs-xl)}
.btn--sm{padding:.5rem 1rem}
.events li + li{border-top:1px solid var(--c-line)}
.ev{display:flex;align-items:center;gap:1rem;padding:.85rem 0;text-decoration:none;color:var(--c-ink)}
.ev__date{flex:none;width:3.4rem;padding:.4rem 0;border-radius:12px;background:var(--c-purple-50);border:1px solid var(--c-purple-100);text-align:center;line-height:1.1}
.ev__date span{display:block;font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-purple-700)}
.ev__date b{display:block;font-family:var(--font-heading);font-weight:500;font-size:1.45rem;color:var(--c-purple-900)}
.ev__title{flex:1;font-weight:500;font-size:var(--fs-sm);line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ev .ico{flex:none;color:var(--c-purple-700);transition:transform .2s}
.ev:hover .ev__title{color:var(--c-purple-700);text-decoration:underline}.ev:hover .ico{transform:translateX(3px)}
.events__foot{margin-top:1rem}
.section__sub{margin:.4rem 0 0;color:var(--c-muted);font-size:var(--fs-sm)}
/* DU in Focus */
.focus{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:var(--gap);align-items:start}
.focus__feature{display:grid;grid-template-columns:1.35fr 1fr;border-radius:20px;overflow:hidden;background:var(--c-purple-800);color:#fff;text-decoration:none;min-height:100%}
.focus__img{display:block;background:var(--c-purple-100);aspect-ratio:3/2;overflow:hidden}
.focus__img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.focus__body{display:flex;flex-direction:column;gap:.6rem;padding:calc(1.25rem + 14*var(--fluid-bp))}
.focus__tag{align-self:flex-start;background:#fff;color:var(--c-purple-800);font-size:.72rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:.2rem .7rem;border-radius:999px}
.focus__date{font-size:.78rem;color:var(--c-purple-100);letter-spacing:.04em;text-transform:uppercase;font-weight:700}
.focus__title{font-family:var(--font-heading);font-weight:500;font-size:var(--fs-xl);line-height:1.25;color:#fff}
.focus__go{margin-top:auto;align-self:flex-end;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgb(255 255 255/.16);transition:background .2s}
.focus__feature:hover .focus__go{background:var(--c-gold-300);color:var(--c-purple-950)}.focus__feature:hover img{transform:scale(1.04)}
.focus__list{display:flex;flex-direction:column;gap:.9rem}
.focus__item{display:grid;grid-template-columns:132px 1fr;gap:1rem;align-items:center;text-decoration:none;color:inherit;padding:.5rem;margin:-.5rem;border-radius:16px;transition:background .2s}
.focus__item:hover{background:var(--c-purple-50)}
.focus__thumb{display:block;border-radius:12px;overflow:hidden;aspect-ratio:3/2;background:var(--c-purple-100)}.focus__thumb img{width:100%;height:100%;object-fit:cover}
.focus__text .story__meta{margin-top:0}
.focus__ttl{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:.25rem;font-family:var(--font-heading);font-weight:500;font-size:1.05rem;line-height:1.3;color:var(--c-purple-800)}
.focus__item:hover .focus__ttl{text-decoration:underline}
/* stats icons */
.stats__list li{text-align:center}
.stats b{white-space:nowrap}.stats b small{font-size:.55em;letter-spacing:0;margin-left:.1em}
.stats__ico{display:block;color:var(--c-gold-300);margin:0 auto .7rem;width:30px}
/* campus mosaic */
.mosaic{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);grid-template-rows:1fr 1fr;gap:var(--gap);height:clamp(420px,38vw,560px)}
.mosaic__tile{position:relative;display:block;border-radius:20px;overflow:hidden;color:#fff;text-decoration:none;background:var(--c-purple-900)}
.mosaic__tile--big{grid-row:span 2}
.mosaic__tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.mosaic__tile::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgb(20 8 28/.86) 0%,rgb(20 8 28/.3) 50%,transparent 75%)}
.mosaic__tile:hover img{transform:scale(1.04)}
.mosaic__body{position:absolute;left:0;right:0;bottom:0;z-index:1;display:flex;flex-direction:column;gap:.25rem;padding:calc(1.1rem + 10*var(--fluid-bp)) calc(1.2rem + 12*var(--fluid-bp))}
.mosaic__body b{font-family:var(--font-heading);font-weight:500;font-size:var(--fs-xl);line-height:1.2}
.mosaic__tile--big .mosaic__body b{font-size:var(--fs-3xl)}
.mosaic__body span{font-size:var(--fs-sm);color:#f1e9f6}
.mosaic__play{position:absolute;z-index:1;top:50%;left:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:76px;height:76px;border-radius:50%;background:var(--c-gold-300);color:var(--c-purple-950);transition:transform .2s}
.mosaic__play svg{fill:currentColor}
.mosaic__tile--big:hover .mosaic__play{transform:translate(-50%,-50%) scale(1.08)}
.mosaic__more{margin-top:1rem;text-align:right}
@media (max-width:1180px){
  .qa__list{grid-template-columns:repeat(3,1fr)}.qa__list li:nth-child(4)::before{display:none}
  .ne,.focus{grid-template-columns:1fr}
  .stats__list li{text-align:left}.stats__ico{margin:0 0 .6rem}
}
@media (max-width:767px){
  :root{--qa-lift:40px}
  .qa__list{grid-template-columns:repeat(2,1fr);border-radius:18px}.qa__list li::before{display:none}
  .qa__link{padding:.9rem .5rem}.qa__ico{width:44px;height:44px}.qa__sub{display:none}
  .focus__feature{grid-template-columns:1fr}
  .focus__item{grid-template-columns:104px 1fr}
  .mosaic{grid-template-columns:1fr;grid-template-rows:none;height:auto}
  .mosaic__tile{aspect-ratio:16/10}.mosaic__tile--big{grid-row:auto;aspect-ratio:4/3}
  .mosaic__more{text-align:left}
}
/* Start your DU journey card */
.band{padding:calc(var(--section-pad)*.55) 0 calc(var(--section-pad)*.15)}
.journey{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:1.5rem calc(2rem + 40*var(--fluid-bp));align-items:center;background:#fff;border-radius:22px;padding:calc(1.4rem + 18*var(--fluid-bp));box-shadow:0 10px 30px rgb(41 16 54/.06)}
.journey__intro h2{color:var(--c-purple-800);font-size:var(--fs-3xl)}
.journey__intro p{margin:.5rem 0 0;color:var(--c-muted);max-width:44ch}
.journey .course{display:block;padding:0;border:0}
.seg{display:inline-flex;gap:.25rem;background:var(--c-purple-50);border:1px solid var(--c-purple-100);border-radius:999px;padding:4px;margin:0 0 .8rem}
.seg label{position:relative;display:block;padding:.45rem 1.05rem;border-radius:999px;cursor:pointer;font-weight:500;font-size:var(--fs-sm);color:var(--c-purple-900);transition:background .2s,color .2s}
.seg input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.seg label:has(input:checked){background:var(--c-purple-700);color:#fff}
.seg label:has(input:focus-visible){box-shadow:var(--focus)}
.journey__browse{grid-column:1/-1;display:flex;align-items:center;gap:.75rem 1rem;flex-wrap:wrap;padding-top:1.25rem;border-top:1px solid var(--c-line)}
.journey__label{font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-muted)}
.chips{display:flex;flex-wrap:wrap;gap:.5rem}
.chips a{display:inline-block;padding:.45rem 1rem;border-radius:999px;border:1px solid var(--c-purple-200);background:#fff;color:var(--c-purple-900);font-size:var(--fs-sm);font-weight:500;text-decoration:none;transition:background .2s,color .2s,border-color .2s}
.chips a:hover{background:var(--c-purple-700);border-color:var(--c-purple-700);color:#fff}
@media (max-width:1180px){.journey{grid-template-columns:minmax(0,1fr)}.journey .search__row{min-width:0}}
@media (max-width:767px){.seg{display:flex}.seg label{flex:1;text-align:center;padding:.45rem .5rem}.journey__browse{align-items:flex-start;flex-direction:column}}
/* ---- 26 Nov (LAPL ideas): find card, spotlight, find a college, information for, points of pride ---- */
.btn--dark{background:var(--c-purple-950);color:#fff}.btn--dark .ico{color:var(--c-gold-300)}.btn--dark:hover{background:var(--c-purple-800);color:#fff}
.btn--line{background:#fff;color:var(--c-purple-950);border-color:var(--c-purple-950)}.btn--line:hover{background:var(--c-purple-50)}
.find{position:relative;padding:calc(var(--section-pad)*.4) 0 calc(var(--section-pad)*.45);background:var(--c-purple-100)}
.find::after{content:"";position:absolute;left:0;right:0;bottom:-15px;height:16px;background:radial-gradient(circle at 50% 0,var(--c-purple-100) 13px,transparent 14px) 0 0/30px 16px repeat-x;z-index:1;pointer-events:none}
.find__card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,320px);gap:calc(1.5rem + 30*var(--fluid-bp));background:#fff;border-radius:22px;box-shadow:0 18px 44px rgb(41 16 54/.16);padding:calc(1.5rem + 22*var(--fluid-bp))}
.find__kicker{margin:0 0 .35rem;font-size:.76rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-700)}
.find__main h2{font-size:var(--fs-3xl);color:var(--c-purple-900);margin:0 0 1rem}
.find__field{display:flex;align-items:center;gap:.6rem;border:1.5px solid #8a8291;border-radius:999px;padding:0 1.15rem;background:#fff;margin:.1rem 0 .9rem;flex:1;min-width:0}
.find__field:focus-within{box-shadow:var(--focus);border-color:var(--c-purple-700)}
.find__field .ico{flex:none;color:var(--c-muted)}
.find__field input{flex:1;min-width:0;border:0;outline:none;padding:.95rem 0;font:inherit;font-size:1.05rem;background:none}
.find__field input:focus,.find__field input:focus-visible{outline:none!important;box-shadow:none!important}
.find__btns{display:flex;flex-wrap:wrap;gap:.6rem}
.find .journey__browse{margin-top:1.4rem}
.find__side{border-left:1px solid var(--c-line);padding-left:calc(1.25rem + 20*var(--fluid-bp));display:flex;align-items:center}
.find__links{display:flex;flex-direction:column;gap:.1rem;width:100%}
.find__links a{display:grid;grid-template-columns:auto 1fr;column-gap:.8rem;align-items:center;padding:.55rem .6rem;border-radius:12px;text-decoration:none;color:var(--c-ink);transition:background .2s}
.find__links a:hover{background:var(--c-purple-50)}
.find__links .ico{grid-row:span 2;color:var(--c-purple-700)}
.find__links b{font-weight:600;font-size:.95rem;color:var(--c-purple-900);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--c-purple-200)}
.find__links a:hover b{text-decoration-color:currentColor}
.find__links small{font-size:.78rem;color:var(--c-muted);line-height:1.3}
#notices{padding-top:calc(var(--section-pad) + 10px)}
/* spotlight */
.spot{display:grid;gap:calc(2rem + 30*var(--fluid-bp))}
.spot__item{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));align-items:center}
.spot__media{grid-column:1/9;grid-row:1;border-radius:20px;overflow:hidden;aspect-ratio:16/8;background:var(--c-purple-900)}
.spot__media img{width:100%;height:100%;object-fit:cover}
.spot__panel{grid-column:7/13;grid-row:1;position:relative;z-index:1;border-radius:20px;padding:calc(1.5rem + 20*var(--fluid-bp));box-shadow:0 20px 44px rgb(41 16 54/.22)}
.spot__item--rev .spot__media{grid-column:5/13}.spot__item--rev .spot__panel{grid-column:1/7}
.spot__panel--purple{background:linear-gradient(120deg,var(--c-purple-800),#8b3aa6);color:#fff}
.spot__panel--purple h3{color:#fff}.spot__panel--gold h3{color:var(--c-purple-950)}
.spot__panel--gold{background:linear-gradient(120deg,var(--c-gold-300),#f2a93b);color:var(--c-purple-950)}
.spot__panel h3{font-size:var(--fs-3xl);line-height:1.15;margin:0 0 .7rem}
.spot__panel h3 a{color:inherit;text-decoration:none;display:inline}.spot__panel h3 a .ico{vertical-align:-.1em;transition:transform .2s}
.spot__panel h3 a:hover{text-decoration:underline;text-decoration-thickness:1px}.spot__panel h3 a:hover .ico{transform:translateX(4px)}
.spot__panel p{margin:0;max-width:46ch}.spot__panel--purple p{color:#f1e9f6}
/* find a college */
.fcol{position:relative;min-height:clamp(480px,40vw,600px);padding:calc(var(--section-pad)*.8) 0;overflow:hidden;background:var(--c-purple-900)}
.fcol__img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fcol .wrap{position:relative;z-index:1}
.fc{max-width:500px;background:#fff;border-radius:20px;padding:calc(1.3rem + 14*var(--fluid-bp));box-shadow:0 20px 44px rgb(20 8 28/.3)}
.fc h2{font-size:var(--fs-xl);color:var(--c-purple-900);margin:0 0 1rem;line-height:1.25}
.fc__row{display:flex;gap:.5rem;align-items:center}.fc__row .find__field{margin:0}.fc__row .find__field input{padding:.75rem 0;font-size:1rem}
.fc__status{min-height:1.3em;margin:.6rem 0 .2rem;font-size:.82rem;color:var(--c-muted)}
.fc__results a{display:block;padding:.5rem .75rem;border-radius:10px;color:var(--c-ink);text-decoration:none;font-weight:500}
.fc__results a:hover,.fc__results a:focus-visible{background:var(--c-purple-50);color:var(--c-purple-800)}
.fc__all{margin:.6rem 0 0}
.fcol__cap{position:absolute;right:0;bottom:0;z-index:1;background:rgb(20 8 28/.72);color:#fff;font-size:.75rem;padding:.4rem .9rem;border-top-left-radius:10px}
/* jaali divider */
.motif{height:18px;margin-top:calc(var(--section-pad)*.4);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='18'%3E%3Cpath d='M0 9L9 0l9 9-9 9zM18 9l9-9 9 9-9 9z' fill='none' stroke='%23b48fc6' stroke-width='1.6'/%3E%3Ccircle cx='9' cy='9' r='1.6' fill='%23d8a93a'/%3E%3Ccircle cx='27' cy='9' r='1.6' fill='%23d8a93a'/%3E%3C/svg%3E") repeat-x center/36px 18px}
/* information for */
.aud{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gap)}
.aud__link{display:flex;flex-direction:column;height:100%;border-radius:18px;overflow:hidden;text-decoration:none;color:var(--c-purple-950)}
.aud__img{display:block;aspect-ratio:16/9;overflow:hidden;background:var(--c-purple-100)}.aud__img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.aud__link:hover img{transform:scale(1.04)}
.aud__bar{flex:1;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem 1.2rem}
.aud__bar b{display:block;font-family:var(--font-heading);font-weight:500;font-size:var(--fs-lg);line-height:1.2}
.aud__bar small{display:block;margin-top:.15rem;font-size:.82rem;opacity:.85}
.aud__bar--t1{background:var(--c-purple-100)}.aud__bar--t2{background:var(--c-gold-200)}.aud__bar--t3{background:var(--c-purple-700);color:#fff}
.aud__go{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--c-purple-950);color:#fff;transition:transform .2s}
.aud__bar--t3 .aud__go{background:#fff;color:var(--c-purple-900)}
.aud__link:hover .aud__go{transform:translateX(3px)}.aud__link:hover b{text-decoration:underline;text-decoration-thickness:1px}
/* points of pride */
.pride{padding-bottom:var(--section-pad)}
.pride__photos{display:grid;grid-template-columns:repeat(3,1fr);height:clamp(240px,26vw,380px)}
.pride__photos img{width:100%;height:100%;object-fit:cover}
.pride__card{position:relative;margin-top:calc(-1*clamp(80px,8vw,130px));background:#fff;border-radius:22px;padding:calc(1.4rem + 20*var(--fluid-bp));box-shadow:0 18px 44px rgb(41 16 54/.14)}
.pride__card h2{font-size:var(--fs-3xl);color:var(--c-purple-800)}
.pride__list{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;margin-top:1.4rem}
.pride__tile{display:flex;flex-direction:column;gap:.9rem;padding:1.3rem;border-radius:16px;min-height:220px}
.pride__tile p{flex:1;margin:0;font-weight:500;line-height:1.45}
.pride__ico{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:rgb(255 255 255/.22)}
.pride__tile--p1{background:var(--c-purple-700);color:#fff}.pride__tile--p2{background:var(--c-gold-300);color:var(--c-purple-950)}
.pride__tile--p3{background:var(--c-purple-100);color:var(--c-purple-950)}.pride__tile--p4{background:var(--c-purple-900);color:#fff}
.pride__tile--p2 .pride__ico,.pride__tile--p3 .pride__ico{background:rgb(41 16 54/.08)}
.pride__btn{align-self:flex-start;background:var(--c-purple-950);color:#fff}.pride__btn:hover{background:var(--c-purple-800);color:#fff}
.pride__tile--p1 .pride__btn,.pride__tile--p4 .pride__btn{background:#fff;color:var(--c-purple-950)}
@media (max-width:1180px){
  .find__card{grid-template-columns:minmax(0,1fr)}.find__side{border-left:0;border-top:1px solid var(--c-line);padding:1.25rem 0 0}
  .find__links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .spot__item,.spot__item--rev{grid-template-columns:minmax(0,1fr)}
  .spot__media,.spot__item--rev .spot__media{grid-column:1;grid-row:1}
  .spot__panel,.spot__item--rev .spot__panel{grid-column:1;grid-row:2;margin:-3rem 1rem 0}
  .aud{grid-template-columns:repeat(2,minmax(0,1fr))}.pride__list{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:767px){
  .find__links{grid-template-columns:minmax(0,1fr)}.find__btns{flex-direction:column}.find__btns .btn{width:100%;justify-content:center}
  .find .chips{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:.4rem;scrollbar-width:thin}.find .chips li{flex:none}
  .fc__row{flex-direction:column;align-items:stretch}.fc__row .btn{justify-content:center}
  .aud,.pride__list{grid-template-columns:minmax(0,1fr)}.pride__tile{min-height:0}
  .pride__photos{grid-template-columns:1fr 1fr}.pride__photos img:nth-child(3){display:none}
}
/* compact search bar (26 Nov) */
.findbar{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:.9rem 2rem;background:#fff;border-radius:20px;padding:.7rem .7rem .7rem 1.6rem;box-shadow:0 10px 28px rgb(41 16 54/.08)}
.findbar__title{margin:0;font-size:var(--fs-xl);color:var(--c-purple-900);white-space:nowrap}
.findbar__box{display:flex;align-items:center;gap:.6rem;min-width:0}
.findbar__box .find__field{margin:0}.findbar__box .find__field input{padding:.7rem 0;font-size:1rem}
.seg.seg--sm{margin:0;flex:none}.seg--sm label{padding:.38rem .85rem;font-size:.85rem}
.findbar__pop{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem 1.1rem;margin:.85rem 0 0 1.6rem;font-size:var(--fs-sm);color:var(--c-muted)}
.findbar__pop span{font-weight:700;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase}
.findbar__pop a{color:var(--c-purple-800);font-weight:500;text-decoration:underline;text-decoration-color:var(--c-purple-200);text-underline-offset:3px}
.findbar__pop a:hover{text-decoration-color:currentColor}
.spot__panel--purple h3 a,.spot__panel--purple h3 a:visited{color:#fff}.spot__panel--gold h3 a,.spot__panel--gold h3 a:visited{color:var(--c-purple-950)}
@media (max-width:1180px){.findbar{grid-template-columns:minmax(0,1fr);padding:1.1rem 1.1rem 1.1rem 1.3rem}.findbar__pop{margin-left:0}}
@media (max-width:767px){.findbar__box{flex-wrap:wrap}.seg.seg--sm{display:flex;width:100%}.seg--sm label{flex:1;text-align:center}.findbar__box .find__field{flex:1 1 100%}.findbar__box .btn{width:100%;justify-content:center}.findbar__title{white-space:normal}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
`

// ---------------------------------------------------------------- JS
const js = `
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const panels = () => $$('[aria-controls^="p-"]')
  const closeAll = () => { panels().forEach(b => b.setAttribute('aria-expanded', 'false')); $$('.panel').forEach(p => p.hidden = true); document.documentElement.classList.remove('dir-open') }
  panels().forEach(b => b.addEventListener('click', () => { const id = b.getAttribute('aria-controls'); const open = b.getAttribute('aria-expanded') === 'true'; closeAll(); if (!open) { $$('[aria-controls="' + id + '"]').forEach(x => x.setAttribute('aria-expanded', 'true')); const p = document.getElementById(id); p.hidden = false; document.documentElement.classList.add('dir-open'); p.querySelector('input,a,button')?.focus() } }))
  const menu = document.getElementById('menu'); let opener = null
  const closeMenu = () => { menu.hidden = true; $$('.menu-btn').forEach(b => b.setAttribute('aria-expanded', 'false')); document.body.style.overflow = ''; opener?.focus() }
  $$('.menu-btn').forEach(b => b.addEventListener('click', () => { opener = b; closeAll(); menu.hidden = false; b.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; menu.querySelector('[aria-selected=true]').focus() }))
  $$('[data-close]').forEach(b => b.addEventListener('click', () => { if (b.dataset.close === 'menu') closeMenu(); else { closeAll(); $$('[aria-controls="' + b.dataset.close + '"]').find(x => x.offsetParent)?.focus() } }))
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!menu.hidden) closeMenu(); else closeAll() })
  menu.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('a,button', menu).filter(x => x.offsetParent); const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() } })
  const tabify = (list) => { const tabs = $$('[role=tab]', list); const select = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on }); if (focus) t.focus() }
    tabs.forEach((t, i) => { t.addEventListener('click', () => select(t)); t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true) } }) }) }
  $$('[role=tablist]').forEach(tabify)
  const mq = matchMedia('(max-width: 767px)')
  const applyMore = () => $$('.notices').forEach(ol => { const btn = ol.parentElement.querySelector('.more'); if (ol.children.length > 6 && !ol.dataset.expanded) { ol.classList.add('collapsed'); btn.hidden = false } else { ol.classList.remove('collapsed'); btn.hidden = true } })
  $$('.more').forEach(b => b.addEventListener('click', () => { const ol = b.parentElement.previousElementSibling; ol.dataset.expanded = '1'; applyMore(); ol.children[6]?.querySelector('a')?.focus() }))
  mq.addEventListener('change', applyMore); applyMore()
  const ql = document.querySelector('.utility__toggle'), qm = document.getElementById('quicklinks')
  const setQuick = (o) => { ql.setAttribute('aria-expanded', String(o)); qm.classList.toggle('open', o) }
  ql.addEventListener('click', (e) => { e.stopPropagation(); setQuick(ql.getAttribute('aria-expanded') !== 'true') })
  // Colleges / Departments / Important Links (29 Nov): hover to open too, same feel as the menus.
  // The button sits in the logo row and its panel under the purple bar, so the pointer has to cross the
  // bar to reach it: a 320 ms grace period keeps the panel open on the way down, and while a directory
  // panel is open the menus in the bar wait longer before opening, so crossing the bar never swaps panels.
  // Hover never moves keyboard focus; a click after a hover-open keeps the panel open (pins it).
  const dirBtns = $$('.dirbtns > button')
  const dirOpenBtn = () => dirBtns.find((b) => b.getAttribute('aria-expanded') === 'true')
  let dirTimer = 0, dirHover = false, dirOpenedAt = 0
  const openDir = (b) => {
    clearTimeout(dirTimer)
    const cur = dirOpenBtn()
    if (cur === b) return
    const nav = document.getElementById('navrow')
    if (cur) { nav.classList.add('is-switching'); requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove('is-switching'))) }
    if (typeof closeDd === 'function') closeDd()
    closeAll()
    const id = b.getAttribute('aria-controls')
    $$('[aria-controls="' + id + '"]').forEach((x) => x.setAttribute('aria-expanded', 'true'))
    document.getElementById(id).hidden = false
    document.documentElement.classList.add('dir-open')
    dirHover = true; dirOpenedAt = Date.now()
  }
  const schedDirClose = () => { clearTimeout(dirTimer); dirTimer = setTimeout(() => { if (dirHover) { closeAll(); dirHover = false } }, 320) }
  const hoverOk = () => matchMedia('(hover: hover) and (pointer: fine)').matches
  dirBtns.forEach((b) => {
    b.addEventListener('mouseenter', () => { if (!hoverOk()) return; clearTimeout(dirTimer); if (dirOpenBtn() && dirHover) openDir(b); else if (!dirOpenBtn()) dirTimer = setTimeout(() => openDir(b), 90) })
    b.addEventListener('mouseleave', () => { if (hoverOk() && (dirHover || !dirOpenBtn())) schedDirClose() })
  })
  // a click right after a hover-open must not close the panel: it pins it instead
  document.querySelector('.dirbtns')?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (dirHover && dirOpenBtn() === b) { e.stopImmediatePropagation(); dirHover = false; if (Date.now() - dirOpenedAt > 600) closeAll() } else dirHover = false }, true)
  dirBtns.forEach((b) => { const pn = document.getElementById(b.getAttribute('aria-controls'))
    pn.addEventListener('mouseenter', () => clearTimeout(dirTimer))
    pn.addEventListener('mouseleave', () => { if (hoverOk() && dirHover) schedDirClose() }) })
  // 12 menu dropdowns (29 Nov, smoothed): hover or click; one open at a time; Esc / outside click closes.
  // ONE shared timer for open + close (the old per-menu timers let the menu you just left close the one
  // you moved onto). Hover intent: a short delay before the first open (no flicker when the pointer just
  // crosses the bar), instant switching while a menu is already open, a forgiving delay before closing.
  // Switching between two open menus swaps the panel without replaying the drop-in animation.
  const dds = $$('.dd > button'), navEl = document.getElementById('navrow')
  const panelOf = (b) => document.getElementById(b.getAttribute('aria-controls'))
  const openBtn = () => dds.find((b) => b.getAttribute('aria-expanded') === 'true')
  let ddTimer = 0, hoverOpenedAt = 0
  const setMegaOpen = () => document.documentElement.classList.toggle('mega-open', !!openBtn()?.parentElement.classList.contains('dd--mega'))
  const closeDd = (except) => { dds.forEach((b) => { if (b !== except && b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', 'false'); panelOf(b).hidden = true } }); setMegaOpen() }
  const openDd = (b, byHover) => {
    clearTimeout(ddTimer)
    const cur = openBtn()
    if (cur === b) return
    if (cur) { navEl.classList.add('is-switching'); requestAnimationFrame(() => requestAnimationFrame(() => navEl.classList.remove('is-switching'))) }
    closeDd(b)
    if (byHover) hoverOpenedAt = Date.now()
    if (dirOpenBtn()) { clearTimeout(dirTimer); closeAll(); dirHover = false }
    b.setAttribute('aria-expanded', 'true'); panelOf(b).hidden = false; setMegaOpen()
  }
  const canHover = matchMedia('(hover: hover) and (pointer: fine)')
  dds.forEach((b) => {
    b.addEventListener('click', (e) => { e.stopPropagation(); clearTimeout(ddTimer); if (b.getAttribute('aria-expanded') === 'true' && Date.now() - hoverOpenedAt > 600) closeDd(); else openDd(b) })
    const li = b.parentElement
    li.addEventListener('mouseenter', () => { if (!canHover.matches) return; clearTimeout(ddTimer); if (openBtn()) openDd(b, true); else ddTimer = setTimeout(() => openDd(b, true), dirHover && dirOpenBtn() ? 420 : 90) })
    li.addEventListener('mouseleave', () => { if (!canHover.matches) return; clearTimeout(ddTimer); ddTimer = setTimeout(() => closeDd(), 260) })
  })
  // the gaps between menu labels belong to the bar: moving along it never closes the open menu
  navEl.querySelector('.navrow__menus').addEventListener('mouseenter', () => { if (openBtn()) clearTimeout(ddTimer) })
  document.addEventListener('click', (e) => { if (!e.target.closest('.dd')) closeDd(); if (!e.target.closest('.quick')) setQuick(false) })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const open = dds.find(b => b.getAttribute('aria-expanded') === 'true'); closeDd(); setQuick(false); open?.focus() } })
  // look: default hero=photo, bar=white (set on <html>); other trials via ?hero=white|tint|photo|classic and ?bar=white|lavender|gold|cream
  { const q = new URLSearchParams(location.search), h = q.get('hero'), br = q.get('bar')
    if (['white', 'tint', 'photo', 'classic'].includes(h)) document.documentElement.dataset.hero = h
    if (['white', 'lavender', 'gold', 'cream'].includes(br)) document.documentElement.dataset.bar = br }
  // sticky purple bar: ?sticky=plain|compact|smart (default compact)
  const mode = new URLSearchParams(location.search).get('sticky'); document.documentElement.dataset.sticky = ['plain', 'compact', 'smart'].includes(mode) ? mode : 'compact'
  const nav = document.getElementById('navrow'); let lastY = scrollY
  const onScroll = () => { const stuck = nav.getBoundingClientRect().top <= 0 && scrollY > 0; nav.classList.toggle('is-stuck', stuck)
    if (document.documentElement.dataset.sticky === 'smart') { const down = scrollY > lastY + 4, up = scrollY < lastY - 4; if (down && scrollY > 400 && !nav.querySelector('[aria-expanded=true]')) nav.classList.add('is-hidden'); else if (up) nav.classList.remove('is-hidden') }
    if (Math.abs(scrollY - lastY) > 4) lastY = scrollY }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()
  let size = 1; const setSize = (s) => { size = s; document.documentElement.style.setProperty('--root', (s * 100) + '%'); $$('.tsize button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.size === '0.9' && s === 0.9) || (b.dataset.size === '1' && s === 1) || (b.dataset.size === 'up' && s > 1)))); try { localStorage.setItem('du-size', s) } catch {} }
  $$('.tsize button').forEach(b => b.addEventListener('click', () => setSize(b.dataset.size === 'up' ? (size >= 1.15 ? 1.3 : 1.15) : Number(b.dataset.size))))
  try { const s = Number(localStorage.getItem('du-size')); if (s) setSize(s) } catch {}
  const hc = document.querySelector('.contrast'); hc.addEventListener('click', () => { const on = hc.getAttribute('aria-pressed') !== 'true'; hc.setAttribute('aria-pressed', on); document.documentElement.classList.toggle('hc', on) })
  // highlights marquee: constant reading speed (~50 px/s); a short list is padded to the strip width so
  // the loop has no gap; the button pauses it
  const hl = document.querySelector('.highlights')
  if (hl) {
    const mq = hl.querySelector('.marquee'), lists = $$('.marquee__list', hl), btn = hl.querySelector('.marquee__btn')
    const fit = () => { lists.forEach(l => l.style.minWidth = ''); const w = lists[0].scrollWidth, box = mq.clientWidth; if (w < box) lists.forEach(l => l.style.minWidth = box + 'px'); mq.style.setProperty('--mq-dur', (Math.max(w, box) / 50).toFixed(1) + 's') }
    fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit)
    btn.addEventListener('click', () => { const p = !hl.classList.contains('is-paused'); hl.classList.toggle('is-paused', p); btn.setAttribute('aria-pressed', String(p)); btn.setAttribute('aria-label', p ? 'Play highlights' : 'Pause highlights'); btn.querySelector('.i-pause').hidden = p; btn.querySelector('.i-play').hidden = !p })
  }
  // find a college: filters the 91 colleges/institutions as you type; Enter opens the first match
  const fc = document.querySelector('.fc')
  if (fc) {
    const list = JSON.parse(document.getElementById('colleges-data').textContent), inp = fc.querySelector('#fq'), out = fc.querySelector('.fc__results'), status = fc.querySelector('.fc__status')
    const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
    const render = () => {
      const q = norm(inp.value); out.textContent = ''
      if (!q) { status.textContent = ''; return }
      const hits = list.filter((c) => norm(c.n).includes(q))
      status.textContent = hits.length ? hits.length + (hits.length === 1 ? ' match' : ' matches') + (hits.length > 6 ? ', showing 6' : '') : 'No college matches that name. Try part of the name, or browse all colleges A–Z.'
      hits.slice(0, 6).forEach((c) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = c.h; a.textContent = c.n; li.appendChild(a); out.appendChild(li) })
    }
    inp.addEventListener('input', render)
    fc.querySelector('form').addEventListener('submit', () => { const a = out.querySelector('a'); if (a) location.href = a.href })
  }
  // hero carousel: 7 s auto-advance with a visible pause button; holds while hovered or focused;
  // stops after any manual navigation; no autoplay when the device asks for reduced motion
  const hero = document.querySelector('.hero')
  if (hero) {
    const sl = $$('.slide', hero), dots = $$('.hero__dots button', hero), pauseBtn = hero.querySelector('.hero__pause'), count = hero.querySelector('.hero__count b'), live = hero.querySelector('.hero__slides')
    let cur = 0, timer = null, stopped = matchMedia('(prefers-reduced-motion: reduce)').matches, held = false
    const show = (n, announce) => {
      cur = (n + sl.length) % sl.length
      sl.forEach((x, i) => { const on = i === cur; x.classList.toggle('is-active', on); x.setAttribute('aria-hidden', String(!on)); $$('a,button', x).forEach(y => y.tabIndex = on ? 0 : -1); if (on) { const im = x.querySelector('img'); if (im.loading === 'lazy') im.loading = 'eager' } })
      dots.forEach((d, i) => i === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))
      count.textContent = cur + 1; live.setAttribute('aria-live', announce ? 'polite' : 'off')
    }
    const setPaused = (p) => { stopped = p; pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.setAttribute('aria-label', p ? 'Play automatic slide show' : 'Pause automatic slide show'); pauseBtn.querySelector('.i-pause').hidden = p; pauseBtn.querySelector('.i-play').hidden = !p }
    const tick = () => { clearTimeout(timer); timer = setTimeout(() => { if (!stopped && !held && !document.hidden) show(cur + 1, false); tick() }, 7000) }
    pauseBtn.addEventListener('click', () => setPaused(!stopped))
    $$('.hero__arrow', hero).forEach(b => b.addEventListener('click', () => { setPaused(true); show(cur + Number(b.dataset.dir), true) }))
    dots.forEach((d, i) => d.addEventListener('click', () => { setPaused(true); show(i, true) }))
    hero.addEventListener('mouseenter', () => { held = true }); hero.addEventListener('mouseleave', () => { held = false })
    hero.addEventListener('focusin', () => { held = true }); hero.addEventListener('focusout', () => { held = false })
    setPaused(stopped); show(0, false); tick()
  }
  $$('[data-strip]').forEach(b => b.addEventListener('click', () => { const t = document.querySelector('.strip__track'); t.scrollBy({ left: Number(b.dataset.strip) * t.clientWidth * 0.7 }) }))
})()
`

const html = `<!doctype html>
<html lang="en" data-hero="photo" data-bar="white">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>University of Delhi — home page mock-up</title>
<link rel="icon" type="image/png" sizes="32x32" href="img/favicon-32.png">
<link rel="icon" type="image/png" sizes="48x48" href="img/favicon-48.png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="description" content="Design mock-up of the redesigned University of Delhi home page (Template 4). Not the live site.">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Newsreader:opsz,wght@6..72,500&display=swap">
<style>${css}</style>
</head>
<body>
${header}
<main id="main" tabindex="-1">
<h1 class="sr">University of Delhi — <span lang="hi">दिल्ली विश्वविद्यालय</span></h1>
${highlights}
${featured}
${quickAccess}
${find}
${notices}
${activities}
${stats}
${spotlight}
${findCollege}
${explore}
${cta}
${audience}
${media}
${pride}
${services}
${social}
</main>
${footer}
<div class="mockflag" aria-hidden="true">Mock-up · not the live site</div>
<script>${js}</script>
<!-- Accessibility button (4 Dec 2026): own, no third-party script. Text size and contrast reuse the
     header's controls; every choice is remembered on this device (localStorage "du-a11y"). -->
<div class="a11y" id="a11y">
  <button class="a11y__fab" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-label="Accessibility options">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.2" r="1.9"/><path d="M4.5 8.2c2.4.7 4.9 1 7.5 1s5.1-.3 7.5-1"/><path d="M12 9.2v5.3"/><path d="M8.6 21l3.4-6.5 3.4 6.5"/></svg>
  </button>
  <div class="a11y__panel" id="a11y-panel" role="dialog" aria-label="Accessibility options" hidden>
    <div class="a11y__head"><p class="a11y__title">Accessibility</p><button type="button" class="a11y__close" aria-label="Close accessibility options">&times;</button></div>
    <div class="a11y__row"><span class="a11y__label" id="a11y-size-l">Text size</span>
      <div class="a11y__seg" role="group" aria-labelledby="a11y-size-l"><button type="button" data-size="0.9" aria-label="Smaller text">A&minus;</button><button type="button" data-size="1" aria-label="Normal text">A</button><button type="button" data-size="1.15" aria-label="Larger text">A+</button><button type="button" data-size="1.3" aria-label="Largest text">A++</button></div></div>
    <div class="a11y__grid">
      <button type="button" class="a11y__opt" data-opt="hc" aria-pressed="false"><span aria-hidden="true">◐</span>High contrast</button>
      <button type="button" class="a11y__opt" data-opt="dys" aria-pressed="false"><span aria-hidden="true">Aa</span>Readable font</button>
      <button type="button" class="a11y__opt" data-opt="space" aria-pressed="false"><span aria-hidden="true">↔</span>Text spacing</button>
      <button type="button" class="a11y__opt" data-opt="links" aria-pressed="false"><span aria-hidden="true">🔗</span>Underline links</button>
      <button type="button" class="a11y__opt" data-opt="cursor" aria-pressed="false"><span aria-hidden="true">➤</span>Big cursor</button>
      <button type="button" class="a11y__opt" data-opt="still" aria-pressed="false"><span aria-hidden="true">⏸</span>Stop animations</button>
      <button type="button" class="a11y__opt" data-opt="guide" aria-pressed="false"><span aria-hidden="true">▭</span>Reading guide</button>
      <button type="button" class="a11y__opt" data-opt="gray" aria-pressed="false"><span aria-hidden="true">◑</span>Greyscale</button>
    </div>
    <div class="a11y__foot"><button type="button" class="a11y__reset">Reset all</button><a href="#">Screen reader access</a></div>
  </div>
</div>
<div class="a11y-rguide" aria-hidden="true" hidden></div>
<style>
.a11y{position:fixed;right:20px;bottom:20px;z-index:400;font-family:var(--font-body)}
.a11y__fab{width:56px;height:56px;border-radius:50%;border:0;background:var(--c-purple-700);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 24px rgb(41 16 54/.35),0 0 0 3px #fff;transition:transform .2s cubic-bezier(.2,.8,.2,1),background .2s}
.a11y__fab:hover,.a11y__fab[aria-expanded=true]{background:var(--c-purple-900);transform:scale(1.06)}
.a11y__fab:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:3px}
.a11y__panel{position:absolute;right:0;bottom:70px;width:340px;max-width:calc(100vw - 32px);max-height:calc(100vh - 110px);overflow:auto;background:#fff;color:var(--c-ink);border-radius:16px;box-shadow:0 24px 48px rgb(41 16 54/.3);border-top:4px solid var(--c-gold-300);padding:1rem 1.1rem 1.1rem;transform-origin:bottom right;transition:opacity .2s ease,transform .24s cubic-bezier(.2,.8,.2,1),display .24s allow-discrete;transition-behavior:allow-discrete}
.a11y__panel[hidden]{display:none;opacity:0;transform:translateY(8px) scale(.97)}
@starting-style{.a11y__panel:not([hidden]){opacity:0;transform:translateY(8px) scale(.97)}}
.a11y__head{display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem}
.a11y__title{margin:0;font-family:var(--font-heading);font-weight:700;font-size:1.25rem;color:var(--c-purple-900)}
.a11y__close{border:0;background:var(--c-purple-50);color:var(--c-purple-900);width:34px;height:34px;border-radius:50%;font-size:1.4rem;line-height:1;cursor:pointer}
.a11y__row{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.8rem}
.a11y__label{font-weight:600;font-size:.9rem;color:var(--c-purple-900)}
.a11y__seg{display:flex;background:var(--c-purple-50);border-radius:999px;padding:3px}
.a11y__seg button{border:0;background:none;border-radius:999px;padding:.35rem .7rem;font-weight:600;color:var(--c-purple-900);cursor:pointer;min-width:40px}
.a11y__seg button[aria-pressed=true]{background:var(--c-purple-700);color:#fff}
.a11y__grid{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.a11y__opt{display:flex;flex-direction:column;align-items:center;gap:.3rem;padding:.75rem .4rem;border:1.5px solid var(--c-line);border-radius:12px;background:#fff;color:var(--c-ink);font-size:.85rem;font-weight:500;cursor:pointer;transition:border-color .15s,background .15s}
.a11y__opt span{font-size:1.2rem;line-height:1;color:var(--c-purple-700)}
.a11y__opt:hover{border-color:var(--c-purple-200);background:var(--c-purple-50)}
.a11y__opt[aria-pressed=true]{border-color:var(--c-purple-700);background:var(--c-purple-100);color:var(--c-purple-900);box-shadow:inset 0 0 0 1px var(--c-purple-700)}
.a11y__foot{display:flex;justify-content:space-between;align-items:center;margin-top:.9rem;font-size:.85rem}
.a11y__reset{border:0;background:var(--c-gold-300);color:var(--c-purple-950);font-weight:700;border-radius:999px;padding:.5rem 1rem;cursor:pointer}
.a11y__foot a{color:var(--c-purple-800)}
/* the effects */
html.a11y-dys body{font-family:"Atkinson Hyperlegible",Verdana,Arial,sans-serif}
html.a11y-dys :is(h1,h2,h3,h4,p,a,li,span,button,input){font-family:"Atkinson Hyperlegible",Verdana,Arial,sans-serif!important}
html.a11y-space body :is(p,li,a,span,h1,h2,h3,h4){letter-spacing:.06em!important;word-spacing:.16em!important;line-height:1.8!important}
html.a11y-links main a,html.a11y-links footer a{text-decoration:underline!important;text-underline-offset:3px}
html.a11y-cursor,html.a11y-cursor *{cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l15 11-7 1 4 8-3 1-4-8-5 5z' fill='%23000' stroke='%23fff' stroke-width='1.3'/%3E%3C/svg%3E") 6 3,auto!important}
html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html.a11y-gray body > *:not(.a11y){filter:grayscale(1)}
.a11y-rguide{position:fixed;left:0;right:0;height:44px;z-index:390;pointer-events:none;border-top:2px solid var(--c-gold-300);border-bottom:2px solid var(--c-gold-300);background:rgb(245 200 76/.1);box-shadow:0 0 0 100vmax rgb(20 10 30/.35)}
@media (max-width:767px){.a11y{right:12px;bottom:12px}.a11y__fab{width:50px;height:50px}}
</style>
<script>
(() => {
  const root = document.documentElement, box = document.getElementById('a11y')
  const fab = box.querySelector('.a11y__fab'), panel = document.getElementById('a11y-panel'), guide = document.querySelector('.a11y-rguide')
  const KEY = 'du-a11y'
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)) } catch {} }
  const hcBtn = document.querySelector('.contrast')
  const fontOnce = () => { if (document.getElementById('a11y-font')) return; const l = document.createElement('link'); l.id = 'a11y-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap'; document.head.appendChild(l) }
  const moveGuide = (e) => { guide.style.top = (e.clientY - 22) + 'px' }
  const apply = (opt, on) => {
    if (opt === 'hc') { root.classList.toggle('hc', on); hcBtn?.setAttribute('aria-pressed', String(on)) }
    else root.classList.toggle('a11y-' + opt, on)
    if (opt === 'dys' && on) fontOnce()
    if (opt === 'still') {
      const hl = document.querySelector('.highlights'), mb = hl && hl.querySelector('.marquee__btn')
      if (mb && on !== hl.classList.contains('is-paused')) mb.click()
      const hp = document.querySelector('.hero__pause')
      if (hp && on && !/play/i.test(hp.getAttribute('aria-label') || '')) hp.click()
    }
    if (opt === 'guide') { guide.hidden = !on; if (on) addEventListener('mousemove', moveGuide); else removeEventListener('mousemove', moveGuide) }
    const b = box.querySelector('[data-opt="' + opt + '"]'); if (b) b.setAttribute('aria-pressed', String(on))
  }
  const setSize = (s) => {
    const hb = [...document.querySelectorAll('.tsize button')]
    // reuse the header's A- A A+ logic where it exists, else set the root size directly
    root.style.setProperty('--root', (s * 100) + '%')
    hb.forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.size === '0.9' && s === 0.9) || (x.dataset.size === '1' && s === 1) || (x.dataset.size === 'up' && s > 1))))
    try { localStorage.setItem('du-size', s) } catch {}
    box.querySelectorAll('[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.size) === s)))
  }
  const curSize = () => { try { return Number(localStorage.getItem('du-size')) || 1 } catch { return 1 } }
  Object.keys(st).forEach((k) => { if (st[k]) apply(k, true) })
  setSize(curSize())
  const open = (o) => { panel.hidden = !o; fab.setAttribute('aria-expanded', String(o)); if (o) panel.querySelector('.a11y__close').focus() }
  fab.addEventListener('click', (e) => { e.stopPropagation(); open(panel.hidden) })
  panel.querySelector('.a11y__close').addEventListener('click', () => { open(false); fab.focus() })
  panel.addEventListener('click', (e) => e.stopPropagation())
  document.addEventListener('click', (e) => { if (e.isTrusted && !panel.hidden) open(false) })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { open(false); fab.focus() } })
  box.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => { const o = b.dataset.opt, on = b.getAttribute('aria-pressed') !== 'true'; st[o] = on; save(); apply(o, on) }))
  box.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => setSize(Number(b.dataset.size))))
  // keep the panel in step when the header's own contrast / text-size buttons are used
  hcBtn?.addEventListener('click', () => setTimeout(() => { const on = root.classList.contains('hc'); st.hc = on; save(); box.querySelector('[data-opt="hc"]').setAttribute('aria-pressed', String(on)) }))
  document.querySelectorAll('.tsize button').forEach((b) => b.addEventListener('click', () => setTimeout(() => { const s = curSize(); box.querySelectorAll('[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.size) === s))) })))
  box.querySelector('.a11y__reset').addEventListener('click', () => { Object.keys(st).forEach((k) => apply(k, false)); st = {}; save(); setSize(1) })
})()
</script>
</body>
</html>`
// keep-all check: every link label from the current DU home page must appear in the mock-up
const norm = (t) => esc(t).replace(/\s+/g, ' ').trim()
const required = [...D.utility, ...D.menus.flatMap((m) => [{ label: m.label }, ...m.links]), ...[D.colleges, D.departments, D.important].flatMap((g) => g.flatMap((x) => x.links)),
  ...D.ticker, ...D.icons, ...D.services, ...D.footer.all.filter((l) => !/OWASP/.test(l.label)), ...D.quick.syllabi, D.quick.psd, ...D.gallery.links, ...D.social.youtube].map((x) => x.label).filter(Boolean)
const missing = [...new Set(required)].filter((t) => !html.includes(norm(t)) && !html.includes(norm(t).replace(/&amp;/g, '&')))
const known = { 'Study at DUAdmissions 2026-27': 'Admissions 2026-27', 'DU - Short Movie': 'DU – Short Movie', '-A A A+': 'A− A A+ buttons', '© Copyrights - University of Delhi Powered by': '© 2026 University of Delhi · Powered by (content decision 8.3)' }
const real = missing.filter((t) => !(t in known))
console.log(`keep-all check: ${required.length} labels, ${missing.length - real.length} intentionally reworded, ${real.length} missing${real.length ? ': ' + real.join(' | ') : ''}`)
writeFileSync(`docs/du-redesign/mockup/${PHOTOS ? 'index' : 'index-posters'}.html`, localSyllabi(html)) // syllabi links open the mock-up's syllabi page
console.log(`index.html: ${(html.length / 1024).toFixed(0)} KB, links: ${(html.match(/<a /g) || []).length}`)
