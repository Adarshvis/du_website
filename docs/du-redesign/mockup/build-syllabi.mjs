// Builds the Courses & Syllabi page (courses.html) and the Syllabi page (syllabi.html) mock-ups — minimal version (8 Dec).
// Plain, compact lists like du.ac.in today, but grouped by subject with one search box and framework tabs.
// Reuses the header/footer/scripts of index.html, so run build.mjs first, then:
//   node docs/du-redesign/mockup/syllabi-extract.mjs   (refresh syllabi.json from the du.ac.in cache)
//   node docs/du-redesign/mockup/build-syllabi.mjs
import fs from 'node:fs'
import path from 'node:path'

const DIR = import.meta.dirname
const home = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'syllabi.json'), 'utf8'))
const MAIN_OPEN = '<main id="main" tabindex="-1">'
const [before, rest] = home.split(MAIN_OPEN)
const after = rest.slice(rest.indexOf('</main>') + '</main>'.length)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const TODAY = '2026-12-08'
const NEW_FROM = '2026-10-08'
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmt = (d) => (d ? `${d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : '')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const TABS = [
  ['ugcf', 'UGCF 2022 (UG)', (d) => d.framework === 'UGCF 2022'],
  ['pgcf', 'PGCF 2024 (PG)', (d) => d.framework === 'PGCF 2024'],
  ['older', 'Older syllabi (CBCS / 2019)', (d) => d.framework === 'CBCS' || d.framework === 'Revised 2019'],
  ['cert', 'Certificate & Diploma', (d) => d.framework === 'Certificate & Diploma'],
]

const CSS = `
/* ---- Courses & Syllabi (minimal mock-up, 8 Dec) ---- */
.sy{padding-top:1.6rem;padding-bottom:3rem;font-size:.95rem}
.sy-crumb{font-size:.82rem;color:var(--c-muted);margin:0 0 .6rem}.sy-crumb a{color:var(--c-purple-700)}
.sy h1{font-size:1.7rem;margin:0 0 .3rem;color:var(--c-ink)}
.sy-lead{margin:0 0 1.2rem;color:var(--c-text)}
.sy-bar{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center;margin-bottom:1rem}
.sy-q{flex:1 1 320px;max-width:520px;font:inherit;padding:.55rem .8rem;border:1px solid #bdb3c6;border-radius:6px}
.sy-q:focus{outline:2px solid var(--c-purple-700);outline-offset:1px}
.sy-n{font-size:.85rem;color:var(--c-muted)}
.sy-tabs{display:flex;flex-wrap:wrap;gap:0;border-bottom:2px solid var(--c-purple-700);margin:0 0 .9rem;padding:0;list-style:none}
.sy-tabs button{font:inherit;font-size:.9rem;font-weight:600;padding:.5rem .9rem;border:1px solid var(--c-line);border-bottom:0;background:var(--c-surface);color:var(--c-ink);cursor:pointer;margin-right:2px;border-radius:5px 5px 0 0}
.sy-tabs button[aria-selected=true]{background:var(--c-purple-700);border-color:var(--c-purple-700);color:#fff}
.sy-az{display:flex;flex-wrap:wrap;gap:.1rem .8rem;font-size:.82rem;line-height:1.7;margin:0 0 1rem;color:var(--c-muted)}
.sy-az a{color:var(--c-purple-700);white-space:nowrap}
.sy-g{margin:0 0 1.1rem}
.sy-g h2{font-size:.95rem;font-weight:700;margin:0 0 .25rem;padding:.3rem .5rem;background:var(--c-purple-50);border-left:3px solid var(--c-purple-700);color:var(--c-purple-900);font-family:inherit}
.sy-g h2 small{font-weight:400;color:var(--c-muted)}
.sy-g ul{margin:0;padding:0 0 0 1.3rem}
.sy-g li{padding:.18rem 0;line-height:1.45}
.sy-g li a{color:#1a0dab}
.sy-g li a:visited{color:#609}
.sy-g li a:hover{color:var(--c-purple-700)}
.sy-d{font-size:.8rem;color:var(--c-muted);white-space:nowrap}
.sy-new{font-size:.68rem;font-weight:700;color:#fff;background:var(--c-red-700);padding:0 .3rem;border-radius:3px;margin-left:.3rem;vertical-align:1px}
.sy-pdf{font-size:.7rem;color:var(--c-red-700);font-weight:700;margin-left:.25rem}
.sy-none{padding:1rem 0;color:var(--c-muted)}
.sy-side{font-size:.9rem}
.sy-cols{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:2.2rem;align-items:start}
.sy-box{border:1px solid var(--c-line);padding:.9rem 1rem;border-radius:6px;margin-bottom:1rem}
.sy-box h2{font-size:1rem;margin:0 0 .5rem;font-family:inherit;color:var(--c-ink)}
.sy-box ul{margin:0;padding-left:1.2rem}.sy-box li{padding:.15rem 0}
.sy-box a{color:#1a0dab}
.sy-list{margin:0 0 1.4rem;padding-left:1.3rem}
.sy-list li{padding:.3rem 0}
.sy-list li a{font-weight:600;color:#1a0dab}
.sy-list li span{color:var(--c-muted);font-size:.88rem}
@media (max-width:900px){.sy-cols{grid-template-columns:1fr}}
@media (max-width:600px){.sy-tabs button{font-size:.82rem;padding:.45rem .6rem}}
`

const page = (title, body) =>
  before.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} — University of Delhi</title>`).replace('</style>', CSS + '</style>') +
  MAIN_OPEN + '\n' + body + '\n</main>' + after

const item = (d) =>
  `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a><span class="sy-pdf">PDF</span>${d.date ? ` <span class="sy-d">(${fmt(d.date)})</span>` : ''}${d.date >= NEW_FROM && d.date <= TODAY ? '<span class="sy-new">NEW</span>' : ''}</li>`

// ---------------- courses.html: a plain landing ----------------
const latest = docs.filter((d) => d.date && d.date <= TODAY && /UGCF|PGCF/.test(d.framework)).slice(0, 8)
const n = (f) => docs.filter(f).length
const courses = `
<div class="wrap sy">
  <p class="sy-crumb"><a href="index.html">Home</a> › Academics › Courses &amp; Syllabi</p>
  <h1>Courses &amp; Syllabi</h1>
  <p class="sy-lead">Syllabi depend on the year you joined. Choose your programme framework below.</p>
  <div class="sy-cols">
    <div>
      <ul class="sy-list">
        <li><a href="syllabi.html">NEP: UGCF 2022 Syllabi</a> <span>— Undergraduate, joined 2022 onwards (${n(TABS[0][2])} documents)</span></li>
        <li><a href="syllabi.html?fw=PGCF%202024">NEP: PGCF 2024 Syllabi</a> <span>— Postgraduate, joined 2024 onwards (${n(TABS[1][2])})</span></li>
        <li><a href="syllabi.html?fw=Older">Older syllabi: CBCS and Revised 2019-20</a> <span>— earlier batches, UG and PG (${n(TABS[2][2])})</span></li>
        <li><a href="syllabi.html?fw=Certificate%20%26%20Diploma">Certificate &amp; Diploma courses</a> <span>(${n(TABS[3][2])})</span></li>
        <li><a href="https://www.du.ac.in/uploads/UGCF-Flowchart.pdf">UGCF Flowchart</a><span class="sy-pdf">PDF</span> <span>— how majors, minors and electives work</span></li>
        <li><a href="#">Under-Graduate courses offered</a> · <a href="#">Post-Graduate</a> · <a href="#">Ph.D.</a></li>
      </ul>
    </div>
    <aside class="sy-side">
      <div class="sy-box">
        <h2>Latest syllabus notifications</h2>
        <ul>${latest.map((d) => `<li><a href="${esc(d.url)}">${esc(d.title)}</a> <span class="sy-d">(${fmt(d.date)})</span></li>`).join('')}</ul>
        <p style="margin:.6rem 0 0"><a href="syllabi.html">All notifications »</a></p>
      </div>
      <div class="sy-box">
        <h2>Related</h2>
        <ul><li><a href="#">Academic Calendar</a></li><li><a href="#">Previous year question papers</a></li><li><a href="#">Examinations</a></li><li><a href="#">NEP 2020</a></li></ul>
      </div>
    </aside>
  </div>
</div>`
fs.writeFileSync(path.join(DIR, 'courses.html'), page('Courses & Syllabi', courses))


// ---------------- syllabi.html v4: level tabs → faculty-grouped subject cards → subject list (8 Dec) ----------------
// Pattern borrowed from Melbourne Handbook (type tabs with counts, fixed fact line), Stanford ExploreCourses
// (browse-by-subject index grouped by school), Edinburgh (level first) and GOV.UK/EDGAR (updated-date sort, date presets).
const SPECIAL = ['Common courses — GE / SEC / VAC / AEC', 'General notifications & guidelines']
const groupOf = (d) =>
  d.departments[0]?.startsWith('Common pool') ? SPECIAL[0] : d.departments[0] || (/^Other/.test(d.faculty) ? SPECIAL[1] : `${d.faculty} (general)`)
const LEVELS = [['UGCF 2022', 'Undergraduate', 'UGCF 2022 · joined 2022 onwards'], ['PGCF 2024', 'Postgraduate', 'PGCF 2024 · joined 2024 onwards'], ['Older', 'Earlier batches', 'CBCS & Revised 2019-20'], ['Certificate & Diploma', 'Certificate & Diploma', 'Short programmes']]
const fwKey = (d) => (d.framework === 'CBCS' || d.framework === 'Revised 2019' ? 'Older' : d.framework)
const data = docs.map((d) => [d.title, fwKey(d), d.faculty, groupOf(d), d.semesters, d.type, d.date, d.url])
const CSS4 = `
.sv{padding-top:1.4rem;padding-bottom:3rem;font-size:.93rem}
.sv-crumb{font-size:.82rem;color:var(--c-muted);margin:0 0 .5rem}.sv-crumb a{color:var(--c-purple-700)}
.sv h1{font-size:1.7rem;margin:0 0 .25rem;color:var(--c-ink)}
.sv-lead{margin:0 0 1rem;color:var(--c-muted)}
.sv-search{display:flex;gap:.5rem;max-width:720px;margin:0 0 1.2rem}
.sv-search input{flex:1;min-width:0;font:inherit;padding:.6rem .8rem;border:1px solid #bdb3c6;border-radius:6px}
.sv-search input:focus{outline:2px solid var(--c-purple-700);outline-offset:1px}
.sv-search button{font:inherit;font-weight:600;padding:0 1.1rem;border:0;border-radius:6px;background:var(--c-purple-700);color:#fff;cursor:pointer}
.sv-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border:1px solid var(--c-line);border-radius:8px;overflow:hidden;margin:0 0 1.4rem}
.sv-tab{font:inherit;text-align:left;padding:.7rem .9rem;border:0;border-left:1px solid var(--c-line);background:#fff;cursor:pointer;color:var(--c-ink);display:flex;flex-direction:column;gap:.1rem;position:relative}
.sv-tab:first-child{border-left:0}
.sv-tab b{font-size:.98rem}.sv-tab small{font-size:.78rem;color:var(--c-muted)}
.sv-tab i{position:absolute;right:.8rem;top:.7rem;font-style:normal;font-size:.8rem;font-weight:700;color:var(--c-purple-700)}
.sv-tab:hover{background:var(--c-purple-50)}
.sv-tab[aria-pressed=true]{background:var(--c-purple-700);color:#fff}
.sv-tab[aria-pressed=true] small,.sv-tab[aria-pressed=true] i{color:#fff;opacity:.85}
.sv-tab:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:-3px}
.sv-grid{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:2rem;align-items:start}
.sv-latest{border:1px solid var(--c-line);border-radius:8px;padding:.9rem 1rem}
.sv-latest h2,.sv-useful h2{font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-muted);margin:0 0 .55rem;font-family:inherit}
.sv-latest ul,.sv-useful ul{list-style:none;margin:0;padding:0}
.sv-latest li{padding:.4rem 0;border-top:1px solid var(--c-line);font-size:.86rem;line-height:1.4}
.sv-latest li:first-child{border-top:0;padding-top:0}
.sv-latest a,.sv-useful a{color:#1a0dab}
.sv-latest .sv-meta{display:block;margin-bottom:.1rem}
.sv-more{display:none}
.sv-useful{border:1px solid var(--c-line);border-radius:8px;padding:.9rem 1rem;margin-top:1rem}
.sv-useful li{padding:.25rem 0;font-size:.88rem}
.sv-fac{margin:0 0 1.4rem}
.sv-fac h2{font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-purple-800);margin:0 0 .5rem;padding-bottom:.3rem;border-bottom:1px solid var(--c-line);font-family:inherit}
.sv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.55rem}
.sv-card{display:block;padding:.6rem .75rem;border:1px solid var(--c-line);border-radius:6px;background:#fff;text-decoration:none;color:var(--c-text);transition:border-color .12s,background .12s}
.sv-card:hover,.sv-card:focus-visible{border-color:var(--c-purple-700);background:var(--c-purple-50)}
.sv-card b{display:block;color:#1a0dab;font-size:.93rem;line-height:1.3;margin-bottom:.15rem}
.sv-card span{font-size:.78rem;color:var(--c-muted);white-space:nowrap}
.sv-card em{font-style:normal;font-size:.66rem;font-weight:700;color:#fff;background:var(--c-red-700);padding:0 .3rem;border-radius:3px;margin-left:.3rem}
.sv-cards--wide{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.sv-cards--wide .sv-card{border-left:3px solid var(--c-purple-700)}
.sv-back{font:inherit;font-size:.88rem;background:none;border:0;padding:0;color:var(--c-purple-700);cursor:pointer;text-decoration:underline;margin-bottom:.6rem}
.sv-subhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.4rem 1rem;border-bottom:2px solid var(--c-purple-700);padding-bottom:.4rem;margin-bottom:.6rem}
.sv-subhead h2{font-size:1.3rem;margin:0;color:var(--c-ink)}
.sv-n{font-size:.88rem;color:var(--c-muted)}
.sv-filters{display:flex;flex-wrap:wrap;gap:.5rem 1.2rem;align-items:center;font-size:.85rem;margin:0 0 .8rem}
.sv-filters label{display:inline-flex;gap:.35rem;align-items:center;color:var(--c-muted)}
.sv-filters select{font:inherit;font-size:.85rem;padding:.25rem .4rem;border:1px solid #bdb3c6;border-radius:4px;background:#fff;color:var(--c-ink)}
.sv-docs{list-style:none;margin:0;padding:0}
.sv-doc{padding:.6rem 0;border-bottom:1px solid var(--c-line);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.15rem 1rem}
.sv-doc a{color:#1a0dab;line-height:1.4}.sv-doc a:visited{color:#609}.sv-doc a:hover{color:var(--c-purple-700)}
.sv-meta{font-size:.78rem;color:var(--c-muted)}
.sv-meta b{font-weight:600;color:var(--c-text)}
.sv-doc .sv-meta{grid-column:1}
.sv-new{grid-row:1;grid-column:2;font-size:.66rem;font-weight:700;color:#fff;background:var(--c-red-700);padding:.05rem .35rem;border-radius:3px;align-self:start}
.sv-none{padding:1.2rem 0;color:var(--c-muted)}
@media (max-width:1000px){.sv-grid{grid-template-columns:1fr}.sv-aside{display:contents}.sv-latest{order:-1}.sv-useful{order:2}.sv-main{order:1}
  .sv-latest li:nth-child(n+3){display:none}.sv-latest.is-all li{display:block}.sv-more{display:inline-block;font:inherit;font-size:.85rem;background:none;border:0;padding:.3rem 0 0;color:var(--c-purple-700);text-decoration:underline;cursor:pointer}}
@media (max-width:700px){.sv-tabs{grid-template-columns:1fr 1fr}.sv-tab:nth-child(3){border-left:0}.sv-tab:nth-child(n+3){border-top:1px solid var(--c-line)}.sv-tab i{position:static}
  .sv-cards{grid-template-columns:1fr 1fr}.sv-cards--wide{grid-template-columns:1fr}}
`
const latest4 = docs.filter((d) => d.date && d.date <= TODAY && /UGCF|PGCF/.test(d.framework)).slice(0, 6)
const countFw = (k) => docs.filter((d) => fwKey(d) === k).length
const body4 = `
<div class="wrap sv">
  <p class="sv-crumb"><a href="index.html">Home</a> › Academics › Courses &amp; Syllabi</p>
  <h1>Courses &amp; Syllabi</h1>
  <p class="sv-lead">Choose your level, then your subject. Syllabi depend on the year you joined.</p>
  <form class="sv-search" role="search" onsubmit="return false">
    <label class="sr" for="sv-q">Search syllabi</label>
    <input id="sv-q" type="search" placeholder="Search all syllabi — e.g. History, B.Com, Sem VII, Generic Elective" autocomplete="off">
    <button type="submit">Search</button>
  </form>
  <div class="sv-tabs" role="group" aria-label="Level">
    ${LEVELS.map(([k, t, s]) => `<button type="button" class="sv-tab" data-fw="${esc(k)}" aria-pressed="false"><b>${esc(t)}</b><small>${esc(s)}</small><i>${countFw(k)}</i></button>`).join('\n    ')}
  </div>
  <div class="sv-grid">
    <div class="sv-main" id="sv-main" aria-live="polite"></div>
    <div class="sv-aside">
      <section class="sv-latest" id="sv-latest" aria-labelledby="sv-lh"><h2 id="sv-lh">Latest updates</h2><ul>${latest4.map((d) => `<li><span class="sv-meta">${fmt(d.date)} · ${esc(d.framework)}</span><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a></li>`).join('')}</ul>
        <button type="button" class="sv-more" id="sv-more" aria-expanded="false">See all ${latest4.length}</button></section>
      <section class="sv-useful" aria-labelledby="sv-uh"><h2 id="sv-uh">Useful</h2><ul><li><a href="#">Academic Calendar</a></li><li><a href="https://www.du.ac.in/uploads/UGCF-Flowchart.pdf">UGCF Flowchart (PDF)</a></li><li><a href="#">Previous year question papers</a></li><li><a href="#">Programmes offered (UG / PG / Ph.D.)</a></li><li><a href="#">NEP 2020</a></li></ul></section>
    </div>
  </div>
</div>
<script type="application/json" id="sv-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
(() => {
  const D = JSON.parse(document.getElementById('sv-data').textContent).map(([t, fw, fac, g, sem, ty, date, url]) => ({ t, fw, fac, g, sem, ty, date, url }))
  const SPECIAL = ${JSON.stringify(SPECIAL)}, TODAY = '${TODAY}', NEW_FROM = '${NEW_FROM}'
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)]
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const fmt = (d) => d ? +d.slice(8) + ' ' + MON[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4) : 'Date not stated'
  const short = (d) => d ? d.slice(8) + '.' + d.slice(5, 7) + '.' + d.slice(2, 4) : ''
  const norm = (s) => s.toLowerCase().replace(/[.]/g, '')
  const byDate = (a, b) => (b.date || '0').localeCompare(a.date || '0')
  const isNew = (d) => d.date >= NEW_FROM && d.date <= TODAY
  const S = { fw: 'UGCF 2022', s: '', q: '', sem: '', ty: '', when: '' }
  const P = new URLSearchParams(location.search)
  for (const k of Object.keys(S)) if (P.get(k)) S[k] = P.get(k)
  const save = () => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(S)) if (v && !(k === 'fw' && v === 'UGCF 2022')) u.set(k, v); history.replaceState(null, '', u.toString() ? '?' + u : location.pathname) }
  const q = $('#sv-q'); q.value = S.q
  const main = $('#sv-main')
  const docRow = (d, showSubject) => '<li class="sv-doc"><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.t) + '</a>' + (isNew(d) ? '<span class="sv-new">NEW</span>' : '') +
    '<span class="sv-meta">' + [showSubject ? '<b>' + esc(d.g) + '</b>' : '', d.ty === 'Notification' ? 'Change' : d.ty, d.sem.length ? 'Sem ' + d.sem.map((s) => ROM[s]).join(', ') : '', fmt(d.date), 'PDF'].filter(Boolean).join(' · ') + '</span></li>'
  // filters shared by the subject view and the search view
  const filterBar = (list) => {
    const sems = [...new Set(list.flatMap((d) => d.sem))].sort((a, b) => a - b)
    const opt = (v, l, cur) => '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + l + '</option>'
    return '<div class="sv-filters">' +
      (sems.length ? '<label>Semester <select data-f="sem">' + opt('', 'All', S.sem) + sems.map((s) => opt(s, ROM[s], S.sem)).join('') + '</select></label>' : '') +
      '<label>Type <select data-f="ty">' + opt('', 'All', S.ty) + opt('Syllabus', 'Syllabus', S.ty) + opt('Notification', 'Change notification', S.ty) + opt('Guidelines', 'Guidelines', S.ty) + '</select></label>' +
      '<label>Updated <select data-f="when">' + opt('', 'Any time', S.when) + opt('30', 'Last 30 days', S.when) + opt('365', 'Last 12 months', S.when) + '</select></label></div>'
  }
  const applyF = (list) => {
    const cut = S.when ? new Date(Date.parse(TODAY) - S.when * 864e5).toISOString().slice(0, 10) : ''
    return list.filter((d) => (!S.sem || d.sem.includes(+S.sem)) && (!S.ty || d.ty === S.ty) && (!cut || (d.date && d.date >= cut)))
  }
  function render() {
    save()
    $$('.sv-tab').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.fw === S.fw)))
    const inFw = D.filter((d) => d.fw === S.fw)
    // 1) search view: flat list across subjects of this level
    if (S.q) {
      const ws = norm(S.q).split(/\\s+/).filter((w) => w && !/^(sem|semester)$/.test(w))
      const hit = applyF(inFw.filter((d) => ws.every((w) => norm(d.t + ' ' + d.g).includes(w) || (ROM.map((r) => r.toLowerCase()).indexOf(w) > 0 && d.sem.includes(ROM.map((r) => r.toLowerCase()).indexOf(w)))))).sort(byDate)
      const other = D.filter((d) => d.fw !== S.fw && ws.every((w) => norm(d.t + ' ' + d.g).includes(w))).length
      main.innerHTML = '<div class="sv-subhead"><h2>Results for “' + esc(S.q) + '”</h2><span class="sv-n">' + hit.length + ' in this level' + (other ? ' · ' + other + ' in other levels' : '') + '</span></div>' + filterBar(inFw) +
        (hit.length ? '<ul class="sv-docs">' + hit.map((d) => docRow(d, true)).join('') + '</ul>' : '<p class="sv-none">No documents match in this level. Try another level above, or fewer words.</p>')
      return
    }
    // 2) subject view
    if (S.s) {
      const all = inFw.filter((d) => slug(d.g) === S.s)
      if (all.length) {
        const list = applyF(all).sort(byDate)
        main.innerHTML = '<button type="button" class="sv-back" data-back>← All subjects</button><div class="sv-subhead"><h2>' + esc(all[0].g) + '</h2><span class="sv-n">' + list.length + ' of ' + all.length + ' documents</span></div>' + filterBar(all) +
          (list.length ? '<ul class="sv-docs">' + list.map((d) => docRow(d, false)).join('') + '</ul>' : '<p class="sv-none">Nothing matches these filters.</p>')
        main.querySelector('[data-back]').focus({ preventScroll: true })
        return
      }
      S.s = ''
    }
    // 3) index view: subject cards grouped by faculty
    const groups = new Map()
    inFw.forEach((d) => { if (!groups.has(d.g)) groups.set(d.g, []); groups.get(d.g).push(d) })
    const facOf = (list) => { const c = {}; list.forEach((d) => (c[d.fac] = (c[d.fac] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0] }
    const card = (g) => { const l = groups.get(g).sort(byDate), last = l.find((d) => d.date)?.date
      return '<a class="sv-card" href="?' + new URLSearchParams({ ...(S.fw !== 'UGCF 2022' && { fw: S.fw }), s: slug(g) }) + '" data-s="' + slug(g) + '"><b>' + esc(g.replace(/ \\(general\\)$/, ' — general')) + '</b><span>' + l.length + ' document' + (l.length > 1 ? 's' : '') + (last ? ' · ' + short(last) : '') + '</span>' + (l.some(isNew) ? '<em>NEW</em>' : '') + '</a>' }
    const special = SPECIAL.filter((g) => groups.has(g))
    const byFac = new Map()
    ;[...groups.keys()].filter((g) => !SPECIAL.includes(g)).forEach((g) => { const f = facOf(groups.get(g)); if (!byFac.has(f)) byFac.set(f, []); byFac.get(f).push(g) })
    main.innerHTML = (special.length ? '<div class="sv-fac"><h2>For everyone</h2><div class="sv-cards sv-cards--wide">' + special.map(card).join('') + '</div></div>' : '') +
      [...byFac.keys()].sort((a, b) => /^Other/.test(a) - /^Other/.test(b) || a.localeCompare(b)).map((f) => '<div class="sv-fac"><h2>' + esc(/^Other/.test(f) ? 'Other' : 'Faculty of ' + f) + '</h2><div class="sv-cards">' + byFac.get(f).sort().map(card).join('') + '</div></div>').join('')
  }
  $$('.sv-tab').forEach((t) => t.addEventListener('click', () => { Object.assign(S, { fw: t.dataset.fw, s: '', sem: '', ty: '', when: '' }); render() }))
  main.addEventListener('click', (e) => {
    const c = e.target.closest('[data-s]'); if (c) { e.preventDefault(); Object.assign(S, { s: c.dataset.s, sem: '', ty: '', when: '' }); render(); main.scrollIntoView({ block: 'start', behavior: 'smooth' }) }
    if (e.target.closest('[data-back]')) { Object.assign(S, { s: '', sem: '', ty: '', when: '' }); render() }
  })
  main.addEventListener('change', (e) => { const f = e.target.dataset.f; if (f) { S[f] = e.target.value; render() } })
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value.trim(); render() }, 150) })
  const more = $('#sv-more'); more.addEventListener('click', () => { const o = !$('#sv-latest').classList.contains('is-all'); $('#sv-latest').classList.toggle('is-all', o); more.setAttribute('aria-expanded', String(o)); more.textContent = o ? 'Show less' : 'See all ' + $$('#sv-latest li').length })
  render()
})()
</script>`
const page4 = (title, body) =>
  before.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} — University of Delhi</title>`).replace('</style>', CSS4 + '</style>') + MAIN_OPEN + '\n' + body + '\n</main>' + after
fs.writeFileSync(path.join(DIR, 'syllabi.html'), page4('Courses & Syllabi', body4))
console.log(`courses.html + syllabi.html written (${docs.length} documents)`)
