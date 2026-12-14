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
const CRUMB_JS = '<script>document.addEventListener("click",function(e){var a=e.target.closest("[data-menu]");if(!a)return;var d=document.querySelector("[aria-controls="+a.dataset.menu+"]"),m=document.querySelector(".menu-btn");if(d&&d.offsetParent){e.preventDefault();scrollTo(0,0);setTimeout(function(){if(d.getAttribute("aria-expanded")!=="true")d.click();d.focus()},0)}else if(m&&m.offsetParent){e.preventDefault();m.click();setTimeout(function(){var t=document.getElementById(a.dataset.tab);if(t)t.click()},50)}})</script>'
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
  <p class="sy-crumb"><a href="index.html">Home</a> › <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> › Courses &amp; Syllabi</p>${CRUMB_JS}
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
const fwKey = (d) => (['CBCS', 'Revised 2019', 'Older UG', 'Older PG', 'Ph.D.', 'M.Phil.'].includes(d.framework) ? 'Older' : d.framework)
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
/* v5 (10 Dec): clean, minimal, small type — overrides only */
.sv{font-size:.85rem;padding-top:1.1rem}
.sv-crumb{font-size:.75rem}
.sv h1{font-size:1.35rem;font-weight:700}
.sv-lead{font-size:.8rem;margin-bottom:.8rem}
.sv-search{max-width:520px;margin-bottom:.9rem}
.sv-search input{font-size:.85rem;padding:.4rem .65rem;border-radius:4px}
.sv-search button{font-size:.8rem;padding:0 .9rem;border-radius:4px}
.sv-tabs{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:1.4rem;border:0;border-bottom:1px solid var(--c-line);border-radius:0;margin-bottom:1rem;scrollbar-width:none}
.sv-tab,.sv-tab:first-child{flex:none;flex-direction:row;align-items:baseline;gap:.35rem;padding:.45rem 0;border:0;background:none;white-space:nowrap}
.sv-tab b{font-size:.85rem;font-weight:600}.sv-tab small{display:none}
.sv-tab i{position:static;font-size:.72rem;font-weight:400;color:var(--c-muted)}
.sv-tab:hover{background:none;color:var(--c-purple-700)}
.sv-tab[aria-pressed=true]{background:none;color:var(--c-purple-800);box-shadow:inset 0 -2px 0 var(--c-purple-700)}
.sv-tab[aria-pressed=true] i{color:var(--c-purple-700);opacity:1}
.sv-grid{grid-template-columns:minmax(0,1fr) 230px;gap:2.2rem}
.sv-jump{display:flex;flex-wrap:wrap;gap:0 .75rem;font-size:.75rem;color:var(--c-muted);margin:0 0 1rem;line-height:1.9}
.sv-jump a{color:var(--c-purple-700);white-space:nowrap}
.sv-fac{margin-bottom:1.1rem;scroll-margin-top:110px}
.sv-fac h2{font-size:.7rem;margin-bottom:.2rem;padding-bottom:.2rem}
.sv-cards,.sv-cards--wide{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 1.6rem}
.sv-card,.sv-cards--wide .sv-card{display:flex;align-items:baseline;gap:.4rem;padding:.26rem 0;border:0;border-bottom:1px dotted var(--c-line);border-radius:0;background:none}
.sv-card:hover,.sv-card:focus-visible{background:none;border-color:var(--c-line)}
.sv-card:hover b{text-decoration:underline}
.sv-card b{flex:1;font-size:.84rem;font-weight:400;margin:0}
.sv-cards--wide .sv-card b{font-weight:600}
.sv-card span{font-size:.7rem}
.sv-card em{order:-1;font-size:0;width:6px;height:6px;padding:0;margin:0;border-radius:50%;align-self:center;flex:none}
.sv-back{font-size:.78rem;margin-bottom:.4rem}
.sv-subhead{border-bottom-width:1px;padding-bottom:.3rem}
.sv-subhead h2{font-size:1.05rem}
.sv-n{font-size:.75rem}
.sv-n button{font:inherit;background:none;border:0;padding:0;margin-left:.6rem;color:var(--c-purple-700);text-decoration:underline;cursor:pointer}
.sv-filters,.sv-filters select{font-size:.75rem}
.sv-doc{padding:.4rem 0}
.sv-doc a{font-size:.84rem;line-height:1.35}
.sv-meta{font-size:.7rem}
.sv-new{font-size:.6rem}
.sv-latest,.sv-useful{border:0;border-left:2px solid var(--c-line);border-radius:0;padding:.1rem 0 .1rem .9rem}
.sv-latest h2,.sv-useful h2{font-size:.68rem}
.sv-latest li{font-size:.78rem;padding:.35rem 0}
.sv-useful{margin-top:1.4rem}.sv-useful li{font-size:.78rem;padding:.18rem 0}
.sv-legend{font-size:.7rem;color:var(--c-muted);margin:.2rem 0 1rem}
.sv-legend i{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--c-red-700);margin-right:.3rem;vertical-align:middle}
@media (max-width:1000px){.sv-grid{grid-template-columns:1fr}.sv-latest{border-left:0;border-bottom:1px solid var(--c-line);padding:0 0 .7rem;margin-bottom:.4rem}}
@media (max-width:700px){.sv-jump{display:none}.sv-tab:nth-child(n+3){border-top:0}.sv-cards,.sv-cards--wide{grid-template-columns:1fr}}
`
const latest4 = docs.filter((d) => d.date && d.date <= TODAY && /UGCF|PGCF/.test(d.framework)).slice(0, 6)
const countFw = (k) => docs.filter((d) => fwKey(d) === k).length
const body4 = `
<div class="wrap sv">
  <p class="sv-crumb"><a href="index.html">Home</a> › <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> › Courses &amp; Syllabi</p>${CRUMB_JS}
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
  // push a history entry when level/subject changes, so the phone Back button returns to the previous view
  let lastNav = S.fw + '|' + S.s
  const save = () => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(S)) if (v && !(k === 'fw' && v === 'UGCF 2022')) u.set(k, v); const url = u.toString() ? '?' + u : location.pathname, nav = S.fw + '|' + S.s; history[nav !== lastNav ? 'pushState' : 'replaceState'](null, '', url); lastNav = nav }
  window.addEventListener('popstate', () => { const p = new URLSearchParams(location.search); for (const k of Object.keys(S)) S[k] = p.get(k) || (k === 'fw' ? 'UGCF 2022' : ''); q.value = S.q; lastNav = S.fw + '|' + S.s; render() })
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus() } else if (e.key === 'Escape' && document.activeElement === q && q.value) { q.value = ''; S.q = ''; render() } })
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
      main.innerHTML = '<div class="sv-subhead"><h2>Results for “' + esc(S.q) + '”</h2><span class="sv-n">' + hit.length + ' in this level' + (other ? ' · ' + other + ' in other levels' : '') + '<button type="button" data-clear>Clear search</button></span></div>' + filterBar(inFw) +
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
      return '<a class="sv-card" href="?' + new URLSearchParams({ ...(S.fw !== 'UGCF 2022' && { fw: S.fw }), s: slug(g) }) + '" data-s="' + slug(g) + '"><b>' + esc(g.replace(/ \\(general\\)$/, ' — general')) + '</b><span title="' + l.length + ' documents' + (last ? ', last updated ' + fmt(last) : '') + '">' + l.length + '</span>' + (l.some(isNew) ? '<em>NEW</em>' : '') + '</a>' }
    const special = SPECIAL.filter((g) => groups.has(g))
    const byFac = new Map()
    ;[...groups.keys()].filter((g) => !SPECIAL.includes(g)).forEach((g) => { const f = facOf(groups.get(g)); if (!byFac.has(f)) byFac.set(f, []); byFac.get(f).push(g) })
    const facs = [...byFac.keys()].sort((a, b) => /^Other/.test(a) - /^Other/.test(b) || a.localeCompare(b))
    const jump = facs.length > 2 ? '<nav class="sv-jump" aria-label="Jump to faculty">Jump to: ' + facs.map((f) => '<a href="#f-' + slug(f) + '">' + esc(/^Other/.test(f) ? 'Other' : f) + '</a>').join('') + '</nav>' : ''
    const legend = [...groups.values()].some((l) => l.some(isNew)) ? '<p class="sv-legend"><i></i>Updated in the last 30 days · number = documents</p>' : ''
    main.innerHTML = jump + legend + (special.length ? '<div class="sv-fac"><h2>For everyone</h2><div class="sv-cards sv-cards--wide">' + special.map(card).join('') + '</div></div>' : '') +
      facs.map((f) => '<div class="sv-fac" id="f-' + slug(f) + '"><h2>' + esc(/^Other/.test(f) ? 'Other' : 'Faculty of ' + f) + '</h2><div class="sv-cards">' + byFac.get(f).sort().map(card).join('') + '</div></div>').join('')
  }
  $$('.sv-tab').forEach((t) => t.addEventListener('click', () => { Object.assign(S, { fw: t.dataset.fw, s: '', sem: '', ty: '', when: '' }); render() }))
  main.addEventListener('click', (e) => {
    const c = e.target.closest('[data-s]'); if (c) { e.preventDefault(); Object.assign(S, { s: c.dataset.s, sem: '', ty: '', when: '' }); render(); main.scrollIntoView({ block: 'start', behavior: 'smooth' }) }
    if (e.target.closest('[data-clear]')) { q.value = ''; S.q = ''; render(); q.focus() }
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
fs.writeFileSync(path.join(DIR, 'syllabi-v4.html'), page4('Courses & Syllabi', body4))
console.log(`courses.html + syllabi.html written (${docs.length} documents)`)

// ---------------- syllabi.html v6 (10 Dec): faceted table, same pattern as the CMS tenders table (DuDataTable), compact ----------------
const LVL = Object.fromEntries(LEVELS.map(([k, t]) => [k, t]))
// v10: the table page follows DU's own Courses & Syllabi menu, one tab per DU page, with DU's names (NEP kept on UGCF / PGCF)
const TABS6 = [['UGCF 2022', 'NEP: UGCF 2022'], ['PGCF 2024', 'NEP: PGCF 2024'], ['Revised 2019', 'Revised 2019-20'], ['CBCS', 'Revised CBCS'], ['Older UG', 'Under-Graduate'], ['Older PG', 'Post-Graduate'], ['Ph.D.', 'Ph.D.'], ['M.Phil.', 'M.Phil.'], ['Certificate & Diploma', 'Other Courses']]
const LV6 = Object.fromEntries(TABS6)
// subjects that have a programme on programmes.html get a link there (e.g. History -> B.A. (Hons.) History, M.A. History, Ph.D.)
const PROG_NAMES = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'programmes', 'programmes.json'), 'utf8')).map((p) => (p.name || p.programme || p.title || '').toLowerCase())
const hasProg = (g) => g.length > 2 && !/notification|common|general|other/i.test(g) && PROG_NAMES.some((n) => n.includes(g.toLowerCase()))
// Categories by what the document does for a student (from a review of all 887 titles, 10 Dec).
// Most "Notification regarding MA X for Sem-III/IV" items ARE the syllabus being released, so they count as Syllabus.
// Rules run in order; first match wins.
const CATS = [['Syllabus', 'Syllabus'], ['Change to syllabus', 'Change'], ['New course / elective', 'New course'], ['Research, internship & 4th year', '4th year'], ['Assessment', 'Assessment'], ['Rules & credits', 'Rules']]
function catOf(d) {
  const t = d.title
  if (/approved by A\.?C\.?/i.test(t) && !/correction/i.test(t)) return 'Syllabus' // Revised 2019-20 full syllabi
  if (/flowchart|nomenclature|multiple entry|progression of students|swayam|range of GEs|designating one core|cumulative improvement|MDS Ordinance|amendment ordinance v$|amendment to ordinances passed/i.test(t)) return 'Rules & credits'
  if (/introduction of new course|offering (of )?the research methodology|offering of research methodology/i.test(t)) return 'New course / elective'
  if (/research (track|work)|dissertation|entrepreneurship outcomes|internship|apprenticeship|community outreach|semester away|three (academic )?tracks|fourth track|research\/entrepreneurship|translation work/i.test(t)) return 'Research, internship & 4th year'
  if (/assessment pattern|guidelines (for|of) assessment|end term assessment/i.test(t)) return 'Assessment'
  if (/revis|modif|amend|correct|change in|replac|shifting|credit distribution|eligibility criteria/i.test(t)) return 'Change to syllabus'
  if (/addition|additional|DSE to be offered|\bnew\b|four DSE offered|two Skill/i.test(t)) return 'New course / elective'
  return 'Syllabus'
}
// DU's own "+ section" headings inside each page (e.g. Under-Graduate > 3yr UG (2011-12)); wording kept, only long ones shortened
const titleCase = (t) => (t === t.toUpperCase() && t.length > 30 ? t.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\(cbcs\)/i, '(CBCS)') : t)
function secOf(d) {
  const g = d.group || ''
  if (d.framework === 'Revised 2019') return /^Revised Syllabi/i.test(g) ? 'Under-Graduate' : 'Post-Graduate' // DU keeps these on two pages
  const m = g.match(/^Syllabi of Courses of Semester\s*-\s*(.+?) of UGCF/i)
  if (m) return 'Semester ' + m[1].replace(/\s*\/\s*/g, ' / ')
  return titleCase(g)
}
// v13: drop sections that only repeat a top tab or the Semester filter
const secShown = (d) => { const x = secOf(d); return !x || /^Semester /.test(x) || /NEP|UGCF 2022|PGCF|^Revised Choice Based/.test(x) || TABS6.some(([, t]) => x === t || x.toLowerCase().startsWith(t.toLowerCase())) ? '' : x }
const data6 = docs.map((d) => [d.title, LV6[d.framework], d.faculty, groupOf(d).replace(/ \(general\)$/, ' (general)'), d.semesters, catOf(d), d.date, d.url, secShown(d)])
console.log('categories:', Object.fromEntries(CATS.map(([c]) => [c, data6.filter((x) => x[5] === c).length])))
const CSS6 = `
.st{padding-top:1rem;padding-bottom:3rem;font-size:.82rem}
.st-crumb{font-size:.74rem;color:var(--c-muted);margin:0 0 .4rem}.st-crumb a{color:var(--c-purple-700)}
.st h1{font-size:1.35rem;margin:0 0 .2rem;color:var(--c-ink)}
.st-lead{font-size:.78rem;color:var(--c-muted);margin:0 0 1rem}
.st-grid{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:1.5rem;align-items:start}
.st-side{order:2}
.st-ltabs{display:flex;gap:0;border-bottom:2px solid var(--c-purple-800);margin:0 0 .8rem;overflow-x:auto;scrollbar-width:none}
.st-ltab{font:inherit;font-size:.8rem;font-weight:600;padding:.45rem .9rem;border:1px solid var(--c-line);border-bottom:0;margin-right:-1px;background:#faf8fb;color:var(--c-ink);cursor:pointer;white-space:nowrap}
.st-ltab i{font-style:normal;font-weight:400;font-size:.7rem;color:var(--c-muted);margin-left:.3rem}
.st-ltab[aria-pressed=true]{background:var(--c-purple-800);border-color:var(--c-purple-800);color:#fff}.st-ltab[aria-pressed=true] i{color:#fff;opacity:.8}
.st-ltab:focus-visible,.st-th:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:-3px}
.st-th{font:inherit;font-weight:700;color:inherit;background:none;border:0;padding:0;cursor:pointer;white-space:nowrap}
.st-th::after{content:' ↕';opacity:.45}.st-th[aria-sort=ascending]::after{content:' ▲';opacity:1}.st-th[aria-sort=descending]::after{content:' ▼';opacity:1}
.st-side{border:1px solid var(--c-line);border-radius:6px;padding:.3rem .8rem .6rem;position:sticky;top:90px;max-height:calc(100vh - 110px);overflow:auto}
.st-f{border-top:1px solid var(--c-line);padding:.6rem 0 .2rem}.st-f:first-child{border-top:0}
.st-f h2{font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-purple-800);margin:0 0 .35rem;font-family:inherit}
.st-f input[type=search]{width:100%;font:inherit;font-size:.75rem;padding:.25rem .45rem;border:1px solid var(--c-line);border-radius:4px;margin:0 0 .3rem}
.st-opt{display:flex;align-items:center;gap:.4rem;padding:.12rem 0;font-size:.76rem;cursor:pointer;color:var(--c-text)}
.st-opt input{margin:0;accent-color:var(--c-purple-700);flex:none}
.st-opt span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-opt small{font-size:.66rem;color:var(--c-muted)}
.st-opt.is-zero{opacity:.45}
.st-more{font:inherit;font-size:.72rem;background:none;border:0;padding:.2rem 0;color:var(--c-purple-700);cursor:pointer;font-weight:600}
.st-bar{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;margin:0 0 .6rem}
.st-q{flex:1 1 260px;max-width:420px;font:inherit;font-size:.8rem;padding:.38rem .6rem;border:1px solid var(--c-line);border-radius:4px}
.st-q:focus,.st-f input:focus{outline:2px solid var(--c-purple-700);outline-offset:0}
.st-count{font-size:.74rem;color:var(--c-muted);margin-left:auto}
.st-sort{font:inherit;font-size:.74rem;padding:.2rem .3rem;border:1px solid var(--c-line);border-radius:4px}
.st-chips{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 .6rem}.st-chips:empty{display:none}
.st-chip{font:inherit;font-size:.7rem;padding:.1rem .45rem;border:1px solid var(--c-purple-700);border-radius:99px;background:var(--c-purple-50);color:var(--c-purple-800);cursor:pointer}
.st-chip.clear{border-color:transparent;background:none;text-decoration:underline}
.st-table{width:100%;border-collapse:collapse;font-size:.78rem}
.st-table th{text-align:left;font-size:.7rem;font-weight:700;color:#fff;background:var(--c-purple-800);padding:.4rem .6rem;white-space:nowrap}
.st-table td{padding:.38rem .6rem;border-bottom:1px solid var(--c-line);vertical-align:top}
.st-table tr:nth-child(even) td{background:#faf8fb}
.st-table tr:hover td{background:var(--c-purple-50)}
.st-table td a{color:var(--c-purple-800);font-weight:600;line-height:1.35;text-decoration:none}
.st-table td a:hover{text-decoration:underline}
.st-table td a::after{content:" ↗";font-weight:400;font-size:.7em;color:var(--c-muted)}
.st-sub{color:var(--c-text)}.st-dim{color:var(--c-muted);white-space:nowrap}
.st-tag{display:inline-block;font-size:.62rem;font-weight:700;padding:0 .3rem;border-radius:3px;margin-left:.3rem;vertical-align:1px}
.st-tag.new{background:var(--c-red-700);color:#fff}.st-tag.chg{background:#fff4d6;color:#7a5a00}
.st-load{display:block;margin:.8rem auto 0;font:inherit;font-size:.78rem;font-weight:600;padding:.4rem 1.2rem;border:1px solid var(--c-purple-700);border-radius:4px;background:#fff;color:var(--c-purple-700);cursor:pointer}
.st-none{padding:1.2rem .6rem;color:var(--c-muted)}
.st-ftoggle{display:none}
@media (max-width:860px){
  .st-grid{grid-template-columns:1fr}
  .st-ftoggle{display:inline-flex;gap:.3rem;font:inherit;font-size:.78rem;font-weight:600;padding:.38rem .8rem;border:1px solid var(--c-purple-700);border-radius:4px;background:#fff;color:var(--c-purple-700);cursor:pointer}
  .st-side{display:none;position:static;max-height:none}.st.is-f .st-side{display:block}
  .st-table thead{display:none}
  .st-table tr,.st-table td{display:block}
  .st-table td{border:0;padding:.05rem 0}
  .st-table tr{padding:.5rem .2rem;border-bottom:1px solid var(--c-line)}
  .st-table tr:nth-child(even) td{background:none}
  .st-table td.st-dim,.st-table td.st-sub{display:inline;font-size:.72rem;color:var(--c-muted)}
  .st-table td.st-sub::after,.st-table td.st-sem::after,.st-table td.st-ty::after{content:" · "}
  .st-count{margin-left:0;width:100%}
  .st-table td.st-empty{display:none}
}
/* v7 (10 Dec): ANU-style minimal — band on top, plain ruled table, tinted refine panel */
.st{padding:0 0 3rem;font-size:.84rem}
.st-hero{background:#f6f2f8;border-bottom:1px solid #e6deee;padding:.9rem 0 2.4rem;margin:0 0 2.2rem;text-align:center}
.st-hero .st-crumb{text-align:left;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-ink);margin:0}
.st-hero .st-crumb a{color:var(--c-ink);text-decoration:none}.st-hero .st-crumb span{color:var(--c-purple-700)}
.st-hero h1{font-size:1.8rem;font-weight:700;margin:1.4rem 0 .45rem;color:var(--c-ink)}
.st-hero .st-lead{font-size:.95rem;color:var(--c-text);max-width:64ch;margin:0 auto 1.6rem}
.st-hero .st-lead b{color:var(--c-ink)}
.st-ltabs{justify-content:center;border:0;margin:0 0 1.8rem;gap:0}
.st-ltab{min-width:150px;padding:.85rem 1rem;font-size:.88rem;font-weight:600;background:#fff;border:1px solid #c9b8da;margin:0 -1px 0 0;color:var(--c-ink);line-height:1.25}
.st-ltab i{display:block;margin:.15rem 0 0;font-size:.72rem}
.st-ltab:hover{background:#fbf9fd}
.st-ltab[aria-pressed=true]{background:#24103a;border-color:#24103a;color:var(--c-gold-300)}.st-ltab[aria-pressed=true] i{color:#fff}
.st-search{display:flex;max-width:680px;margin:0 auto}
.st-search input{flex:1;min-width:0;font:inherit;font-size:1rem;padding:.75rem .9rem;border:1px solid #6f5f84;border-right:0;border-radius:0;background:#fff;color:var(--c-ink)}
.st-search button{flex:none;width:54px;display:grid;place-items:center;border:1px solid #6f5f84;border-radius:0;background:#fff;color:var(--c-ink);cursor:pointer}
.st-search input:focus{outline:2px solid var(--c-purple-700);outline-offset:-2px}
.st-grid{grid-template-columns:minmax(0,1fr) 230px;gap:2.6rem}
.st-sidecol{order:2;position:sticky;top:84px;align-self:start}
.st-refine{font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--c-ink);margin:0 0 .8rem}
.st-side,.st-side{position:static;border:0;border-radius:0;background:#f6f2f8;padding:1rem 1.1rem;max-height:calc(100vh - 140px)}
.st-f{border-top:0;padding:.2rem 0 .9rem}
.st-f h2{font-size:.68rem;letter-spacing:.1em;color:var(--c-ink);margin:0 0 .5rem}
.st-f input[type=search]{border-radius:0;border-color:#c9b8da;background:#fff}
.st-opt{font-size:.82rem;padding:.16rem 0;color:var(--c-ink)}
.st-opt small{font-size:.7rem}
.st-bar{margin:0 0 .5rem;align-items:baseline}
.st-cap{font-size:.9rem;font-weight:700;margin:0;color:var(--c-ink);font-family:inherit}
.st-chips{margin:0 0 .5rem}.st-chip{border-radius:0;background:#fff;border-color:#c9b8da;color:var(--c-ink)}
.st-table{font-size:.82rem}
.st-table th{background:none;color:var(--c-ink);font-size:.68rem;letter-spacing:.09em;text-transform:uppercase;padding:.55rem .6rem;border-bottom:2px solid var(--c-ink);vertical-align:bottom}
.st-th{font-weight:700;font-size:inherit;letter-spacing:inherit;text-transform:inherit}
.st-table td{padding:.75rem .6rem;border-bottom:1px solid #d8d1df}
.st-table tr:nth-child(even) td{background:none}
.st-table tr:hover td{background:#faf8fc}
.st-table td a{font-weight:400;color:var(--c-purple-800);line-height:1.4}.st-table td a:hover{color:var(--c-purple-700)}
.st-table td a::after{content:none}
.st-table td.st-sub{color:var(--c-ink)}
.st-tag.new{border-radius:0;font-size:.58rem}
.st-load{border-radius:0;border-color:var(--c-ink);color:var(--c-ink);padding:.55rem 1.6rem}
@media (max-width:860px){
  .st-hero{padding-bottom:1.6rem;margin-bottom:1.2rem}.st-hero h1{font-size:1.45rem;margin-top:1rem}.st-hero .st-lead{font-size:.85rem;margin-bottom:1.1rem}
  .st-ltabs{justify-content:flex-start;overflow-x:auto;margin:0 calc(-1 * var(--gutter,1rem)) 1.1rem;padding:0 var(--gutter,1rem)}
  .st-ltab{min-width:118px;padding:.6rem .7rem;font-size:.8rem}
  .st-sidecol{position:static;display:none}.st.is-f .st-sidecol{display:block}.st-refine{display:none}.st-side{display:block;max-height:none}
  .st-ftoggle{border-radius:0;margin-left:auto}.st-count{display:none}
  .st-grid{grid-template-columns:1fr;gap:1rem}
  .st-table td{padding:.05rem 0;border:0}
}

/* v7b: compact hero, pill search */
.st-hero{padding:.7rem 0 1.3rem;margin-bottom:1.6rem}
.st-hero h1{font-size:1.5rem;margin:.5rem 0 .9rem}
.st-ltabs{margin:0 0 1rem}
.st-ltab{min-width:0;padding:.45rem 1rem;font-size:.82rem}
.st-ltab i{display:inline;margin:0 0 0 .35rem}
.st-ltab:first-child{border-radius:999px 0 0 999px}.st-ltab:last-child{border-radius:0 999px 999px 0}
.st-search{max-width:600px;border:1px solid #6f5f84;border-radius:999px;background:#fff;padding:3px}
.st-search input{border:0;border-radius:999px;padding:.5rem 1rem;font-size:.92rem;background:transparent}
.st-search input:focus{outline:none}
.st-search:focus-within{outline:2px solid var(--c-purple-700);outline-offset:1px}
.st-search button{width:38px;height:38px;border:0;border-radius:50%;background:var(--c-purple-800);color:#fff}
@media (max-width:860px){.st-hero{padding-bottom:1rem;margin-bottom:1rem}.st-hero h1{font-size:1.3rem;margin:.4rem 0 .7rem}.st-ltabs{margin-bottom:.8rem}.st-ltab{flex:none;padding:.4rem .8rem}}

/* v7c: minimal filter panel — Subject, Semester (compact pills), Type */
.st-sidecol{top:80px}
/* v8: hero polish: bigger title, tabs and search share one width, brand purple for the active tab */
.st-hero{padding:.8rem 0 1.6rem;background:linear-gradient(180deg,#f6f2f8 0%,#f1eaf6 100%);border-bottom:1px solid #e3d8ec}
.st-hero h1{font-size:2rem;font-weight:700;letter-spacing:-.01em;margin:.7rem 0 1rem;line-height:1.15}
.st-ltabs{width:max-content;max-width:100%;margin:0 auto .9rem}
.st-ltab{flex:none;text-align:center;padding:.5rem 1rem;border-color:#d6c8e4;transition:background .12s,color .12s}
.st-ltab[aria-pressed=true]{background:var(--c-purple-800);border-color:var(--c-purple-800);color:#fff}
.st-search{max-width:700px;border-color:#cbbbdc;box-shadow:0 1px 2px rgba(36,16,58,.06),0 4px 14px rgba(36,16,58,.06)}
.st-search:hover{border-color:#a993c2}
@media (max-width:860px){.st-hero h1{font-size:1.45rem;margin:.4rem 0 .7rem}.st-ltabs{width:auto;max-width:none;margin:0 calc(-1 * var(--gutter,1rem)) .8rem}.st-ltab{flex:none}}
/* v9: hero uses full width (title left, search right); level tabs become underline tabs on the hero's bottom edge, only one pill (search) */
.st-hero{text-align:left;padding:.8rem 0 0;margin:0 0 1.6rem;background:#f6f2f8;border-bottom:1px solid #e3d8ec}
.st-hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,460px);grid-template-areas:"crumb crumb" "h1 search" "tabs tabs";align-items:center;column-gap:2rem}
.st-hero .st-crumb{grid-area:crumb}
.st-hero h1{grid-area:h1;font-size:1.9rem;margin:.55rem 0 1.1rem}
.st-search{grid-area:search;max-width:none;width:100%;margin:0;box-shadow:none}
.st-ltabs{grid-area:tabs;width:auto;max-width:none;margin:0 0 -1px;justify-content:flex-start;gap:1.6rem;border:0;overflow-x:auto;scrollbar-width:none}
.st-ltab,.st-ltab:first-child,.st-ltab:last-child{flex:none;min-width:0;border:0;border-radius:0;margin:0;background:none;padding:.55rem 0 .6rem;font-size:.84rem;font-weight:600;color:var(--c-text);box-shadow:inset 0 -3px 0 transparent}
.st-ltab:hover{background:none;color:var(--c-purple-800);box-shadow:inset 0 -3px 0 #cdbbe0}
.st-ltab[aria-pressed=true]{background:none;color:var(--c-purple-800);box-shadow:inset 0 -3px 0 var(--c-purple-800)}
.st-ltab i,.st-ltab[aria-pressed=true] i{display:inline;margin:0 0 0 .3rem;font-size:.7rem;font-weight:400;color:var(--c-muted);opacity:1}
@media (max-width:860px){
  .st-hero{margin-bottom:1rem}
  .st-hero .wrap{grid-template-columns:1fr;grid-template-areas:"crumb" "h1" "search" "tabs"}
  .st-hero h1{font-size:1.4rem;margin:.4rem 0 .7rem}
  .st-ltabs{gap:1.2rem;margin:.6rem calc(-1 * var(--gutter,1rem)) -1px;padding:0 var(--gutter,1rem)}
}
/* v10: NAAC programme lists from DU's Courses & Syllabi parent page */
.st-naac{margin:1rem 0 0;font-size:.74rem}
.st-naac h2{font-size:.66rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-ink);margin:0 0 .35rem;font-family:inherit}
.st-naac a{display:block;padding:.15rem 0;color:var(--c-purple-700)}
@media (max-width:860px){.st-naac{display:none}.st.is-f .st-naac{display:block}}
/* v11: subject links to its programmes */
.st-prog{color:inherit;text-decoration:underline;text-decoration-color:#cdbbe0;text-underline-offset:2px}.st-prog:hover{color:var(--c-purple-800);text-decoration-color:currentColor}
/* v7e: filters on the left, like the current DU site */
.st-grid{grid-template-columns:230px minmax(0,1fr)}
.st-sidecol{order:0}
@media (max-width:860px){.st-grid{grid-template-columns:1fr}}
.st-refine{margin:0 0 .5rem}
.st-side{padding:.75rem .85rem .4rem}
.st-f{padding:0 0 .75rem}
.st-f h2{margin:0 0 .35rem}
.st-f input[type=search]{padding:.22rem .45rem;font-size:.74rem;margin:0 0 .25rem}
.st-opt{font-size:.78rem;padding:.1rem 0;gap:.35rem}
.st-opt small{font-size:.66rem}
.st-more{font-size:.7rem;padding:.15rem 0 0}
.st-f.k-sem .st-opts{display:flex;flex-wrap:wrap;gap:.25rem}
.st-f.k-sem .st-opt{position:relative;display:inline-flex;justify-content:center;min-width:2.1rem;padding:.12rem .4rem;border:1px solid #c9b8da;border-radius:999px;background:#fff;font-size:.72rem}
.st-f.k-sem .st-opt input{position:absolute;opacity:0;pointer-events:none}
.st-f.k-sem .st-opt small{display:none}
.st-f.k-sem .st-opt:has(input:checked){background:var(--c-purple-800);border-color:var(--c-purple-800);color:#fff}
.st-f.k-sem .st-opt:has(input:focus-visible){outline:2px solid var(--c-gold-300)}

/* v7d: semester as one dropdown */
.st-sel{width:100%;font:inherit;font-size:.78rem;padding:.3rem .45rem;border:1px solid #c9b8da;border-radius:0;background:#fff;color:var(--c-ink)}
.st-sel:focus{outline:2px solid var(--c-purple-700);outline-offset:0}
.st-f h2 label{cursor:default}
/* v12: filter panel in the site's own style (white card, 10px radius, soft purple shadow, themed controls); no inner scrollbars */
.st-sidecol{position:static}
.st-refine{font-size:.68rem;letter-spacing:.08em;color:var(--c-muted);margin:0 0 .55rem}
.st-side,.st-side{position:static;max-height:none;overflow:visible;background:#fff;border:1px solid var(--c-line);border-radius:var(--r,10px);box-shadow:0 1px 2px rgb(41 16 54/.04),0 6px 18px rgb(41 16 54/.06);padding:.35rem 0}
.st-f{padding:.75rem 1rem .8rem;border-top:1px solid var(--c-line)}.st-f:first-child{border-top:0}
.st-f h2{font-size:.68rem;letter-spacing:.08em;color:var(--c-purple-800);margin:0 0 .5rem}
.st-opts{display:flex;flex-direction:column;gap:1px}
.st-opt{gap:.55rem;align-items:flex-start;padding:.28rem .4rem;margin:0 -.4rem;border-radius:6px;font-size:.8rem;line-height:1.3;color:var(--c-ink);transition:background .12s}
.st-opt:hover{background:var(--c-purple-50)}
.st-opt span{white-space:normal;overflow:visible}
.st-opt input{appearance:none;-webkit-appearance:none;flex:none;width:15px;height:15px;margin:.1rem 0 0;border:1.5px solid #b9a6cc;border-radius:4px;background:#fff center/11px no-repeat;cursor:pointer;transition:background-color .12s,border-color .12s}
.st-opt:hover input{border-color:var(--c-purple-700)}
.st-opt input:checked{background-color:var(--c-purple-800);border-color:var(--c-purple-800);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.st-opt input:focus-visible{outline:2px solid var(--c-gold-300);outline-offset:2px}
.st-opt:has(input:checked){color:var(--c-purple-800);font-weight:600}
.st-opt small{flex:none;font-size:.66rem;line-height:1;padding:.2rem .4rem;margin-top:.05rem;border-radius:99px;background:var(--c-surface,#f4f1f6);color:var(--c-muted)}
.st-opt:has(input:checked) small{background:var(--c-purple-100);color:var(--c-purple-800)}
.st-f input[type=search]{width:100%;font-size:.78rem;padding:.42rem .6rem .42rem 1.9rem;margin:0 0 .45rem;border:1px solid var(--c-line);border-radius:8px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23655e6d' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5L21 21'/%3E%3C/svg%3E") .6rem 50%/14px no-repeat}
.st-sel{appearance:none;-webkit-appearance:none;font-size:.8rem;padding:.42rem 2rem .42rem .65rem;border:1px solid var(--c-line);border-radius:8px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2351216a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") right .6rem center/14px no-repeat;cursor:pointer}
.st-sel:hover,.st-f input[type=search]:hover{border-color:#c9b8da}
.st-sel:focus,.st-f input[type=search]:focus{outline:2px solid var(--c-purple-700);outline-offset:0;border-color:transparent}
.st-more{font-size:.74rem;padding:.35rem 0 0;color:var(--c-purple-700)}.st-more:hover{text-decoration:underline}
.st-naac{background:#fff;border:1px solid var(--c-line);border-radius:var(--r,10px);padding:.8rem 1rem;margin-top:.9rem}
.st-naac h2{color:var(--c-purple-800);letter-spacing:.08em}
.st-naac a{text-decoration:none;font-size:.78rem;padding:.2rem 0}.st-naac a:hover{text-decoration:underline}
/* v13: minimal panel: no card/shadow, soft tint, colour accents on headings and counts */
.st-side,.st-side{background:var(--c-purple-50);border:0;box-shadow:none;border-radius:var(--r,10px);padding:.2rem 0}
.st-f{padding:.7rem .9rem .7rem;border-top:1px solid #e9dff0}
.st-f h2{display:flex;align-items:center;gap:.4rem;font-size:.64rem;color:var(--c-purple-800);margin:0 0 .4rem}
.st-f h2::before{content:"";width:3px;height:.8rem;border-radius:2px;background:var(--c-gold-300)}
.st-opt{font-size:.78rem;padding:.22rem .4rem}
.st-opt:hover{background:#fff}
.st-opt small{background:#fff;color:var(--c-purple-700)}
.st-opt:has(input:checked){background:#fff}
.st-opt:has(input:checked) small{background:var(--c-purple-800);color:#fff}
.st-f input[type=search],.st-sel{border-color:#e3d6ec}
.st-naac{background:none;border:0;padding:.2rem .9rem}
.st-nofile{display:inline-block;margin-left:.45rem;font-size:.66rem;padding:.05rem .4rem;border-radius:3px;background:#f1eef4;color:var(--c-muted);white-space:nowrap}

`
const body6 = `
<div class="st" id="st">
  <section class="st-hero">
    <div class="wrap">
      <p class="st-crumb"><a href="index.html">Home</a> / <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> / <span>Courses &amp; Syllabi</span></p>${CRUMB_JS}
      <h1>Courses &amp; Syllabi</h1>
      <div class="st-ltabs" id="st-ltabs" role="group" aria-label="Syllabus section"></div>
      <form class="st-search" role="search" onsubmit="return false">
        <label class="sr" for="st-q">Search syllabi</label>
        <input id="st-q" type="search" placeholder="E.g. History, B.Com, Sem VII, Generic Elective" autocomplete="off">
        <button type="submit" aria-label="Search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button>
      </form>
    </div>
  </section>
  <div class="wrap st-grid">
    <div class="st-sidecol"><p class="st-refine" id="st-refine"></p><aside class="st-side" id="st-side" aria-label="Filters"></aside><nav class="st-naac" aria-label="Programme lists submitted to NAAC"><h2>Programme lists (NAAC)</h2><a href="https://www.du.ac.in/uploads/13032018_Naac_PHD.pdf">Ph.D. Programme</a><a href="https://www.du.ac.in/uploads/13032018_Naac_MPhil.pdf">M.Phil. Programme</a><a href="https://www.du.ac.in/uploads/13032018_PG%20Diploma.pdf">PG Diploma Programme</a></nav></div>
    <div class="st-main">
      <div class="st-bar">
        <h2 class="st-cap" id="st-cap"></h2>
        <button type="button" class="st-ftoggle" id="st-ft" aria-expanded="false" aria-controls="st-side">Filters</button>
        <span class="st-count" id="st-count" aria-live="polite"></span>
      </div>
      <div class="st-chips" id="st-chips"></div>
      <table class="st-table"><thead><tr><th><button type="button" class="st-th" data-sort="az">Document</button></th><th><button type="button" class="st-th" data-sort="sub">Subject</button></th><th>Sem</th><th>Category</th><th><button type="button" class="st-th" data-sort="new">Updated</button></th></tr></thead><tbody id="st-rows"></tbody></table>
      <button type="button" class="st-load" id="st-load">Show more</button>
    </div>
  </div>
</div>
<script type="application/json" id="st-data">${JSON.stringify(data6).replace(/</g, '\\u003c')}</script>
<script>
(() => {
  const SHORT = ${JSON.stringify(Object.fromEntries(CATS))}
  const PROGS_WITH = ${JSON.stringify([...new Set(data6.map((x) => x[3]))].filter(hasProg))}
  const D = JSON.parse(document.getElementById('st-data').textContent).map(([t, lv, fac, g, sem, ty, date, url, sec]) => ({ t, lv, fac, g, sem, ty, date, url, sec, yr: date ? date.slice(0, 4) : 'Not dated' }))
  const TODAY = '${TODAY}', NEW_FROM = '${NEW_FROM}', PAGE = 30
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const $ = (s) => document.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const norm = (s) => s.toLowerCase().replace(/[.]/g, '')
  const fmt = (d) => d ? MON[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4) : '—'
  // facets: key, heading, value-getter (array), fixed order?
  const F = [
    ['lv', 'Level', (d) => [d.lv], ${JSON.stringify(TABS6.map((t) => t[1]))}],
    ['sec', 'Section', (d) => (d.sec ? [d.sec] : [])],
    ['g', 'Subject', (d) => [d.g]],
    ['sem', 'Semester', (d) => d.sem.map((s) => 'Sem ' + ROM[s]), ROM.slice(1).map((r) => 'Sem ' + r)],
    ['ty', 'Category', (d) => [d.ty], ${JSON.stringify(CATS.map((c) => c[0]))}],
  ]
  const S = { q: '', sort: 'new', lv: new Set(), sec: new Set(), g: new Set(), sem: new Set(), ty: new Set(), yr: new Set() }
  const P = new URLSearchParams(location.search)
  S.q = P.get('q') || ''; S.sort = P.get('sort') || 'new'
  F.forEach(([k]) => P.getAll(k).forEach((v) => S[k].add(v)))
  if (!P.toString()) S.lv.add('NEP: UGCF 2022')
  const open = {}, fq = {}
  let shown = PAGE
  const save = () => { const u = new URLSearchParams(); if (S.q) u.set('q', S.q); if (S.sort !== 'new') u.set('sort', S.sort); F.forEach(([k]) => S[k].forEach((v) => u.append(k, v))); history.replaceState(null, '', '?' + u) }
  const matchQ = (d) => { const ws = norm(S.q).split(/\\s+/).filter((w) => w && !/^(sem|semester)$/.test(w)); return ws.every((w) => norm(d.t + ' ' + d.g + ' ' + d.lv).includes(w) || d.sem.includes(ROM.map((r) => r.toLowerCase()).indexOf(w))) }
  const pass = (d, skip) => matchQ(d) && F.every(([k, , get]) => k === skip || !S[k].size || get(d).some((v) => S[k].has(v)))
  function side() {
    $('#st-side').innerHTML = F.map(([k, h, get, order]) => {
      if (k === 'lv') return '' // level is chosen with the tabs above the table
      const c = new Map(); D.filter((d) => pass(d, k)).forEach((d) => get(d).forEach((v) => c.set(v, (c.get(v) || 0) + 1)))
      let vals = order ? order.filter((v) => c.has(v) || S[k].has(v)) : [...new Set([...c.keys(), ...S[k]])].sort((a, b) => k === 'yr' ? b.localeCompare(a) : (c.get(b) || 0) - (c.get(a) || 0) || a.localeCompare(b))
      if (!vals.length) return ''
      if (k === 'sec' && vals.length < 2 && !S.sec.size) return '' // only when this DU page has more than one section
      const search = k === 'g' ? '<input type="search" data-fs="g" placeholder="Find subject" value="' + esc(fq.g || '') + '">' : ''
      if (k === 'sem') return '<div class="st-f k-sem"><h2><label for="st-sem">' + h + '</label></h2><select id="st-sem" class="st-sel" data-ksel="sem"><option value="">All semesters</option>' + vals.map((v) => '<option value="' + esc(v) + '"' + (S.sem.has(v) ? ' selected' : '') + '>' + esc(v.replace('Sem ', 'Semester ')) + ' (' + (c.get(v) || 0) + ')</option>').join('') + '</select></div>'
      if (fq[k]) vals = vals.filter((v) => norm(v).includes(norm(fq[k])))
      const lim = open[k] || fq[k] || k !== 'g' ? vals.length : 5
      return '<div class="st-f k-' + k + '"><h2>' + h + '</h2>' + search + '<div class="st-opts">' + vals.slice(0, lim).map((v) => '<label class="st-opt' + (c.get(v) ? '' : ' is-zero') + '"><input type="checkbox" data-k="' + k + '" value="' + esc(v) + '"' + (S[k].has(v) ? ' checked' : '') + '><span title="' + esc(v) + '">' + esc(k === 'sem' ? v.replace('Sem ', '') : v) + '</span><small>' + (c.get(v) || 0) + '</small></label>').join('') + '</div>' +
        (vals.length > lim ? '<button type="button" class="st-more" data-open="' + k + '">Show all (' + vals.length + ')</button>' : open[k] && vals.length > 6 && !fq[k] ? '<button type="button" class="st-more" data-open="' + k + '">Show less</button>' : '') + '</div>'
    }).join('')
  }
  function rows() {
    const LVS = ${JSON.stringify(TABS6.map((t) => t[1]))}
    const cnt = (lv) => D.filter((d) => pass(d, 'lv') && (!lv || d.lv === lv)).length
    $('#st-ltabs').innerHTML = [['', 'All']].concat(LVS.map((l) => [l, l])).map(([v, t]) => '<button type="button" class="st-ltab" data-lv="' + v + '" aria-pressed="' + (v ? S.lv.has(v) && S.lv.size === 1 : !S.lv.size) + '">' + t + '<i>' + cnt(v) + '</i></button>').join('')
    document.querySelectorAll('.st-th').forEach((b) => { const v = b.dataset.sort === S.sort ? (S.sort === 'new' ? 'descending' : 'ascending') : 'none'; b.closest('th').setAttribute('aria-sort', v); b.setAttribute('aria-sort', v) })
    const list = D.filter((d) => pass(d)).sort(S.sort === 'az' ? (a, b) => a.t.localeCompare(b.t) : S.sort === 'sub' ? (a, b) => a.g.localeCompare(b.g) || (b.date || '0').localeCompare(a.date || '0') : (a, b) => (b.date || '0').localeCompare(a.date || '0'))
    $('#st-count').textContent = 'Showing ' + Math.min(shown, list.length) + ' of ' + list.length + ' documents'
    $('#st-rows').innerHTML = list.length ? list.slice(0, shown).map((d) => '<tr><td>' + (d.url ? '<a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.t) + '</a>' : esc(d.t) + '<span class="st-nofile">No file on DU</span>') +
      (d.date >= NEW_FROM && d.date <= TODAY ? '<span class="st-tag new">NEW</span>' : '') + '</td>' +
      '<td class="st-sub">' + (PROGS_WITH.includes(d.g) ? '<a class="st-prog" href="programmes.html?q=' + encodeURIComponent(d.g) + '" title="Programmes in ' + esc(d.g) + '">' + esc(d.g) + '</a>' : esc(d.g)) + '</td><td class="st-dim st-sem' + (d.sem.length ? '' : ' st-empty') + '">' + (d.sem.length ? d.sem.map((s) => ROM[s]).join(', ') : '—') + '</td><td class="st-dim st-ty">' + esc(SHORT[d.ty] || d.ty) + '</td><td class="st-dim">' + fmt(d.date) + '</td></tr>').join('')
      : '<tr><td colspan="5" class="st-none">No documents match. Remove a filter or try fewer words.</td></tr>'
    $('#st-load').hidden = list.length <= shown
    $('#st-cap').textContent = (S.lv.size === 1 ? [...S.lv][0] : 'All syllabi') + ' (' + list.length + ')'
    $('#st-refine').textContent = 'Refine ' + list.length + ' results:'
    const chips = F.filter(([k]) => k !== 'lv').flatMap(([k]) => [...S[k]].map((v) => '<button type="button" class="st-chip" data-k="' + k + '" data-v="' + esc(v) + '" aria-label="Remove ' + esc(v) + '">' + esc(v) + ' ×</button>'))
    $('#st-chips').innerHTML = chips.join('') + (chips.length > 1 ? '<button type="button" class="st-chip clear" data-clear>Clear all</button>' : '')
  }
  const render = () => { save(); side(); rows() }
  $('#st-side').addEventListener('change', (e) => { const ks = e.target.dataset.ksel; if (ks) { S[ks].clear(); if (e.target.value) S[ks].add(e.target.value); shown = PAGE; render(); return } const k = e.target.dataset.k; if (k) { S[k][e.target.checked ? 'add' : 'delete'](e.target.value); shown = PAGE; render() } })
  $('#st-side').addEventListener('click', (e) => { const o = e.target.dataset.open; if (o) { open[o] = !open[o]; side() } })
  $('#st-side').addEventListener('input', (e) => { const k = e.target.dataset.fs; if (k) { fq[k] = e.target.value; side(); const i = $('#st-side [data-fs="' + k + '"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length) } })
  $('#st-chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.clear !== undefined) F.forEach(([k]) => k !== 'lv' && S[k].clear()); else S[b.dataset.k].delete(b.dataset.v); shown = PAGE; render() })
  $('#st-load').addEventListener('click', () => { shown += PAGE; rows() })
  const q = $('#st-q'); q.value = S.q
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value.trim(); shown = PAGE; render() }, 150) })
  $('#st-ltabs').addEventListener('click', (e) => { const b = e.target.closest('[data-lv]'); if (!b) return; S.lv.clear(); S.sec.clear(); if (b.dataset.lv) S.lv.add(b.dataset.lv); shown = PAGE; render() })
  document.querySelector('.st-table thead').addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (b) { S.sort = b.dataset.sort; render() } })
  $('#st-ft').addEventListener('click', () => { const o = !$('#st').classList.contains('is-f'); $('#st').classList.toggle('is-f', o); $('#st-ft').setAttribute('aria-expanded', String(o)) })
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus() } })
  render()
})()
</script>`
fs.writeFileSync(path.join(DIR, 'syllabi.html'), before.replace(/<title>[^<]*<\/title>/, '<title>Courses &amp; Syllabi — University of Delhi</title>').replace('</style>', CSS6 + '</style>') + MAIN_OPEN + '\n' + body6 + '\n</main>' + after)
console.log('syllabi.html (table) + syllabi-v4.html (cards) written')
// Template 5 (Next.js app) reads the same rows
fs.writeFileSync(path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'syllabi.json'), JSON.stringify({ today: TODAY, newFrom: NEW_FROM, levels: TABS6.map((t) => t[1]), cats: CATS, progsWith: [...new Set(data6.map((x) => x[3]))].filter(hasProg), docs: data6 }))
