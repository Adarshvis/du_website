// Builds departments.html: DU's departments grouped by faculty, each with the PG / Ph.D. programmes it runs and its contacts.
// Data: ../departments/departments.json (node docs/du-redesign/departments/build-departments.mjs)
// Usage: node docs/du-redesign/mockup/build-departments-page.mjs
import fs from 'node:fs'
import path from 'node:path'

const DIR = import.meta.dirname
const home = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
const MAIN_OPEN = '<main id="main" tabindex="-1">'
const [before, rest] = home.split(MAIN_OPEN)
const after = rest.slice(rest.indexOf('</main>') + '</main>'.length)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const CRUMB_JS = '<script>document.addEventListener("click",function(e){var a=e.target.closest("[data-menu]");if(!a)return;var d=document.querySelector("[aria-controls="+a.dataset.menu+"]"),m=document.querySelector(".menu-btn");if(d&&d.offsetParent){e.preventDefault();scrollTo(0,0);setTimeout(function(){if(d.getAttribute("aria-expanded")!=="true")d.click();d.focus()},0)}else if(m&&m.offsetParent){e.preventDefault();m.click();setTimeout(function(){var t=document.getElementById(a.dataset.tab);if(t)t.click()},50)}})</script>'

const SRC = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'departments', 'departments.json'), 'utf8'))
const depts = SRC.departments.filter((d) => !/Open Learning/i.test(d.faculty)) // SOL / Faculty of Open Learning is out of scope
const short = (n) => n.replace(/^Ph\.D\.\s*—\s*.*/, 'Ph.D.').replace(/^Master of Library & Information Science \(M\.Li\.Sc\.\)/, 'M.Li.Sc.').replace(/^Bachelor of Library & Information Science \(B\.Li\.Sc\.\)/, 'B.Li.Sc.').replace(/^Master of Education \(M\.Ed\.\)/, 'M.Ed.').replace(/^Bachelor of Education \(B\.Ed\.\)/, 'B.Ed.').replace(/^Master of Physical Education \(M\.P\.Ed\.\)/, 'M.P.Ed.').replace(/^Bachelor of Physical Education \(B\.P\.Ed\.\)/, 'B.P.Ed.').replace(/^Master of Computer Applications \(MCA\)/, 'MCA').replace(/^Master of Operational Research/, 'M.O.R.').replace(/\s*\((Sitar|Tabla)[^)]*\)/, '')
// [id, name, faculty, phone, email, website, duPage, [[label, level, programmeId, fullName]]]
const D = depts.map((d) => [d.id, d.name.replace(/^Department of /, ''), d.faculty.replace(/^Faculty of /, ''), d.phone, d.email, d.website, d.duPage, d.programmes.map((p) => [short(p.name), p.level, p.id, p.name])])
const FAC = [...new Set(D.map((d) => d[2]))]
// Department pages on the beta CMS site use DU's page= slug; link there when the slug exists (sources/beta-department-slugs.txt, from betadu.demosamarthx.du.ac.in/departments)
const BETA = 'https://betadu.demosamarthx.du.ac.in'
const BETA_SLUGS = new Set(fs.readFileSync(path.join(DIR, '..', 'departments', 'sources', 'beta-department-slugs.txt'), 'utf8').match(/\/[^"\s]+/g))
D.forEach((d) => { const slug = '/' + ((d[6] || '').split('page=')[1] || ''); d[6] = BETA_SLUGS.has(slug) ? BETA + slug : /page=/.test(d[6] || '') ? d[6] : '' })

const CSS = `
.dp{padding-bottom:3rem;font-size:.84rem}
.dp-hero{background:#f6f2f8;border-bottom:1px solid #e3d8ec;padding:.8rem 0 .4rem;margin:0 0 1.6rem}
.dp-hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,460px);grid-template-areas:"crumb crumb" "h1 search";align-items:center;column-gap:2rem}
.dp-crumb{grid-area:crumb;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-ink);margin:0}
.dp-crumb a{color:var(--c-ink);text-decoration:none}.dp-crumb span{color:var(--c-purple-700)}
.dp-hero h1{grid-area:h1;font-size:1.9rem;font-weight:700;letter-spacing:-.01em;line-height:1.15;margin:.55rem 0 1.1rem;color:var(--c-ink)}
.dp-search{grid-area:search;display:flex;border:1px solid #cbbbdc;border-radius:999px;background:#fff;padding:3px}
.dp-search:hover{border-color:#a993c2}.dp-search:focus-within{outline:2px solid var(--c-purple-700);outline-offset:1px}
.dp-search input{flex:1;min-width:0;font:inherit;font-size:.92rem;border:0;border-radius:999px;padding:.5rem 1rem;background:transparent;color:var(--c-ink)}
.dp-search input:focus{outline:none}
.dp-search button{flex:none;width:38px;height:38px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--c-purple-800);color:#fff;cursor:pointer}
.dp-grid{display:grid;grid-template-columns:230px minmax(0,1fr);gap:2.6rem;align-items:start}
.dp-refine{font-size:.68rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-muted);margin:0 0 .55rem}
.dp-side{background:var(--c-purple-50);border-radius:var(--r,10px);padding:.2rem 0}
.dp-f{padding:.7rem .9rem;border-top:1px solid #e9dff0}.dp-f:first-child{border-top:0}
.dp-f h2{display:flex;align-items:center;gap:.4rem;font-size:.64rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-800);margin:0 0 .4rem;font-family:inherit}
.dp-f h2::before{content:"";width:3px;height:.8rem;border-radius:2px;background:var(--c-gold-300)}
.dp-opt{display:flex;align-items:flex-start;gap:.55rem;padding:.22rem .4rem;margin:0 -.4rem;border-radius:6px;font-size:.78rem;line-height:1.3;color:var(--c-ink);cursor:pointer}
.dp-opt:hover,.dp-opt:has(input:checked){background:#fff}
.dp-opt span{flex:1}
.dp-opt small{flex:none;font-size:.66rem;line-height:1;padding:.2rem .4rem;border-radius:99px;background:#fff;color:var(--c-purple-700)}
.dp-opt:has(input:checked){color:var(--c-purple-800);font-weight:600}.dp-opt:has(input:checked) small{background:var(--c-purple-800);color:#fff}
.dp-opt.is-zero{opacity:.45}
.dp-opt input{appearance:none;-webkit-appearance:none;flex:none;width:15px;height:15px;margin:.1rem 0 0;border:1.5px solid #b9a6cc;border-radius:4px;background:#fff center/11px no-repeat;cursor:pointer}
.dp-opt input:checked{background-color:var(--c-purple-800);border-color:var(--c-purple-800);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.dp-opt input:focus-visible{outline:2px solid var(--c-gold-300);outline-offset:2px}
.dp-src{font-size:.68rem;color:var(--c-muted);margin:.9rem .2rem 0;line-height:1.45}.dp-src a{color:var(--c-purple-700)}
.dp-head{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;margin:0 0 .5rem}
.dp-cap{font-size:.9rem;font-weight:700;margin:0;color:var(--c-ink);font-family:inherit}
.dp-meta{display:flex;align-items:center;gap:.8rem;font-size:.72rem;color:var(--c-muted)}
.dp-chips{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 .5rem}.dp-chips:empty{display:none}
.dp-chip{font:inherit;font-size:.7rem;padding:.15rem .55rem;border:1px solid #d6c8e4;border-radius:99px;background:#fff;color:var(--c-purple-800);cursor:pointer}
/* faculty groups: name on the left, departments on the right (ANU / UBC pattern) */
.dp-fac{display:grid;grid-template-columns:200px minmax(0,1fr);gap:0 1.6rem;border-top:2px solid var(--c-ink);padding:.2rem 0 1.2rem}
.dp-fac>h2{font-size:1.05rem;font-weight:700;color:var(--c-ink);margin:.55rem 0 0;line-height:1.25}
.dp-fac>h2 small{display:block;font-size:.68rem;font-weight:600;color:var(--c-muted);margin-top:.25rem;letter-spacing:.02em}
.dp-list{list-style:none;margin:0;padding:0}
.dp-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.3rem 1rem;padding:.6rem 0;border-bottom:1px solid var(--c-line)}
.dp-row:last-child{border-bottom:0}
.dp-name{font-size:.9rem;font-weight:600;color:var(--c-ink);line-height:1.3}
.dp-progs{display:flex;flex-wrap:wrap;gap:.25rem;margin:.35rem 0 0}
.dp-p{font-size:.7rem;padding:.08rem .45rem;border-radius:3px;text-decoration:none;background:#e6f0f7;color:#174a6b;white-space:nowrap}
.dp-p.phd{background:#f3efe4;color:#6a4b07}.dp-p:hover{text-decoration:underline}
.dp-none{font-size:.72rem;color:var(--c-muted);margin:.25rem 0 0}
.dp-contact{display:flex;flex-direction:column;align-items:flex-end;gap:.15rem;font-size:.72rem;color:var(--c-muted);text-align:right}
.dp-contact a{color:var(--c-purple-700);white-space:nowrap}
.dp-row mark{background:#fff4cf;color:inherit;border-radius:2px}
.dp-empty{padding:1.4rem 0;color:var(--c-muted)}
.dp-key{display:flex;gap:.8rem;font-size:.68rem;color:var(--c-muted);margin:.4rem 0 0}.dp-key i{font-style:normal}
.dp-fbtn{display:none}
@media (max-width:860px){
  .dp-hero .wrap{grid-template-columns:1fr;grid-template-areas:"crumb" "h1" "search"}.dp-hero{padding-bottom:1rem;margin-bottom:1rem}
  .dp-hero h1{font-size:1.4rem;margin:.4rem 0 .7rem}
  .dp-grid{grid-template-columns:1fr;gap:1rem}
  .dp-sidecol{display:none}.dp.is-f .dp-sidecol{display:block}
  .dp-fbtn{display:inline-block;font:inherit;font-size:.78rem;font-weight:600;padding:.35rem .8rem;border:1px solid var(--c-purple-800);border-radius:6px;background:#fff;color:var(--c-purple-800)}
  .dp-fac{grid-template-columns:1fr}
  .dp-row{grid-template-columns:1fr}.dp-contact{align-items:flex-start;text-align:left;flex-direction:row;flex-wrap:wrap;gap:.2rem .8rem}
}
`

function client(DATA) {
  const D = DATA.d.map(([id, name, fac, phone, email, web, du, progs]) => ({ id, name, fac, phone, email, web, du, progs }))
  const FAC = DATA.f
  const $ = (s) => document.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const norm = (s) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
  const S = { q: '', fac: new Set(), adm: false }
  const P = new URLSearchParams(location.search)
  S.q = P.get('q') || ''; P.getAll('faculty').forEach((f) => S.fac.add(f)); S.adm = P.get('admissions') === '1'
  const passQ = (d) => !S.q || norm(d.name).includes(norm(S.q)) || d.progs.some((p) => norm(p[3]).includes(norm(S.q)))
  const passAdm = (d) => !S.adm || d.progs.length
  const passFac = (d) => !S.fac.size || S.fac.has(d.fac)
  const hl = (s) => { if (!S.q) return esc(s); const i = norm(s).indexOf(norm(S.q)); return i < 0 || norm(s).length !== s.length ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + S.q.length)) + '</mark>' + esc(s.slice(i + S.q.length)) }
  const save = () => { const u = new URLSearchParams(); if (S.q) u.set('q', S.q); S.fac.forEach((f) => u.append('faculty', f)); if (S.adm) u.set('admissions', '1'); history.replaceState(null, '', u.toString() ? '?' + u : location.pathname) }
  function side() {
    const base = D.filter((d) => passQ(d) && passAdm(d))
    $('#dp-facs').innerHTML = FAC.map((f) => { const c = base.filter((d) => d.fac === f).length; return '<label class="dp-opt' + (c ? '' : ' is-zero') + '"><input type="checkbox" data-fac="' + esc(f) + '"' + (S.fac.has(f) ? ' checked' : '') + '><span>' + esc(f) + '</span><small>' + c + '</small></label>' }).join('')
    const ca = D.filter((d) => passQ(d) && passFac(d) && d.progs.length).length
    $('#dp-adm').innerHTML = '<label class="dp-opt"><input type="checkbox" id="dp-admc"' + (S.adm ? ' checked' : '') + '><span>Admits students (runs a PG or Ph.D. programme)</span><small>' + ca + '</small></label>'
  }
  function row(d) {
    const progs = d.progs.length ? '<div class="dp-progs">' + d.progs.map((p) => '<a class="dp-p' + (p[1] === 'Ph.D.' ? ' phd' : '') + '" href="programme.html?p=' + p[2] + '" title="' + esc(p[3]) + '">' + hl(p[0]) + '</a>').join('') + '</div>' : '<p class="dp-none">No PG or Ph.D. admission listed in the 2026-27 bulletins</p>'
    const contact = [d.phone && '<span>' + esc(d.phone) + '</span>', d.email && '<a href="mailto:' + esc(d.email.split(/[;,\s]+/)[0]) + '">' + esc(d.email.split(/[;,\s]+/)[0]) + '</a>', d.du && '<a href="' + esc(d.du) + '">Department page →</a>', d.web && '<a href="' + esc(d.web) + '" target="_blank" rel="noopener">Website ↗</a>'].filter(Boolean).join('')
    return '<li class="dp-row" id="d-' + d.id + '"><div><span class="dp-name">' + hl(d.name) + '</span>' + progs + '</div><div class="dp-contact">' + contact + '</div></li>'
  }
  function render() {
    side()
    const list = D.filter((d) => passQ(d) && passAdm(d) && passFac(d))
    $('#dp-cap').textContent = 'Departments (' + list.length + ')'
    $('#dp-refine').textContent = 'Refine ' + list.length + ' result' + (list.length === 1 ? '' : 's') + ':'
    $('#dp-count').textContent = list.filter((d) => d.progs.length).length + ' admit students'
    const chips = [S.q && ['q', 'Search: ' + S.q], S.adm && ['adm', 'Admits students'], ...[...S.fac].map((f) => ['f:' + f, f])].filter(Boolean)
    $('#dp-chips').innerHTML = chips.map(([k, t]) => '<button type="button" class="dp-chip" data-clear="' + esc(k) + '">' + esc(t) + ' ×</button>').join('') + (chips.length > 1 ? '<button type="button" class="dp-chip" data-clear="all">Clear all</button>' : '')
    $('#dp-list').innerHTML = FAC.map((f) => { const ds = list.filter((d) => d.fac === f); return ds.length ? '<section class="dp-fac" aria-labelledby="f-' + ds[0].id + '"><h2 id="f-' + ds[0].id + '">' + (f === 'Affiliated Faculties' ? esc(f) : 'Faculty of ' + esc(f)) + '<small>' + ds.length + ' department' + (ds.length === 1 ? '' : 's') + '</small></h2><ul class="dp-list">' + ds.map(row).join('') + '</ul></section>' : '' }).join('') || '<p class="dp-empty">No department matches. Try another word or clear a filter.</p>'
    save()
  }
  const q = $('#dp-q'); q.value = S.q
  q.addEventListener('input', () => { S.q = q.value.trim(); render() })
  $('#dp-facs').addEventListener('change', (e) => { const f = e.target.dataset.fac; if (!f) return; e.target.checked ? S.fac.add(f) : S.fac.delete(f); render() })
  $('#dp-adm').addEventListener('change', (e) => { S.adm = e.target.checked; render() })
  $('#dp-chips').addEventListener('click', (e) => { const k = e.target.closest('[data-clear]')?.dataset.clear; if (!k) return; if (k === 'all') { S.q = ''; S.adm = false; S.fac.clear(); q.value = '' } else if (k === 'q') { S.q = ''; q.value = '' } else if (k === 'adm') S.adm = false; else S.fac.delete(k.slice(2)); render() })
  $('#dp-fbtn').addEventListener('click', (e) => { const on = document.getElementById('dp').classList.toggle('is-f'); e.target.setAttribute('aria-expanded', on) })
  render()
}

const SEARCH_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>'
const body = `
<div class="dp" id="dp">
<section class="dp-hero">
  <div class="wrap">
    <p class="dp-crumb"><a href="index.html">Home</a> / <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> / <span>Departments</span></p>${CRUMB_JS}
    <h1>Departments</h1>
    <form class="dp-search" role="search" onsubmit="return false">
      <label class="sr" for="dp-q">Search departments or programmes</label>
      <input id="dp-q" type="search" placeholder="Department or programme, e.g. History, M.Sc. Physics" autocomplete="off">
      <button type="submit" aria-label="Search">${SEARCH_SVG}</button>
    </form>
  </div>
</section>
<div class="wrap">
  <div class="dp-grid">
    <div class="dp-sidecol">
      <p class="dp-refine" id="dp-refine"></p>
      <aside class="dp-side" aria-label="Filters">
        <div class="dp-f"><h2>Admissions</h2><div id="dp-adm"></div></div>
        <div class="dp-f"><h2>Faculty</h2><div id="dp-facs"></div></div>
      </aside>
      <p class="dp-src">Departments and contacts: <a href="${esc(SRC.source)}" target="_blank" rel="noopener">du.ac.in</a>. Programmes: the 2026-27 Bulletins of Information. Undergraduate courses are taught in colleges: see <a href="colleges.html">Colleges</a>.</p>
    </div>
    <div class="dp-main">
      <div class="dp-head"><h2 class="dp-cap" id="dp-cap"></h2><div class="dp-meta"><button type="button" class="dp-fbtn" id="dp-fbtn" aria-expanded="false">Filters</button><span id="dp-count"></span></div></div>
      <div class="dp-chips" id="dp-chips"></div>
      <div id="dp-list" aria-live="polite"></div>
      <p class="dp-key"><span><i class="dp-p">M.A.</i> Postgraduate</span><span><i class="dp-p phd">Ph.D.</i> Doctoral</span></p>
    </div>
  </div>
</div>
</div>`

const html = before.replace(/<title>[^<]*<\/title>/, '<title>Departments — University of Delhi</title>').replace('</style>', CSS + '</style>') +
  MAIN_OPEN + '\n' + body + `\n<script>(${client.toString()})(${JSON.stringify({ d: D, f: FAC }).replace(/</g, '\\u003c')})</script>\n</main>` + after
fs.writeFileSync(path.join(DIR, 'departments.html'), html)
// Template 5 (Next.js app) reads the same rows; department pages there are relative paths
const APP = D.map((d) => [...d.slice(0, 6), d[6].startsWith(BETA) ? d[6].slice(BETA.length) : d[6], d[7]])
fs.writeFileSync(path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'departments.json'), JSON.stringify({ source: SRC.source, generated: SRC.generated, faculties: FAC, departments: APP }))
console.log(`departments.html written: ${D.length} departments in ${FAC.length} faculties, ${D.filter((d) => d[7].length).length} admit students`)
