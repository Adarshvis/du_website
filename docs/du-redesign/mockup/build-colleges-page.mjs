// Builds colleges.html: every DU college with the courses it offers and its seats (UG Seat Matrix 2026-27).
// Data: ../colleges/colleges.json (node docs/du-redesign/colleges/build-colleges.mjs)
// Usage: node docs/du-redesign/mockup/build-colleges-page.mjs
import fs from 'node:fs'
import path from 'node:path'

const DIR = import.meta.dirname
const home = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8')
const MAIN_OPEN = '<main id="main" tabindex="-1">'
const [before, rest] = home.split(MAIN_OPEN)
const after = rest.slice(rest.indexOf('</main>') + '</main>'.length)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const CRUMB_JS = '<script>document.addEventListener("click",function(e){var a=e.target.closest("[data-menu]");if(!a)return;var d=document.querySelector("[aria-controls="+a.dataset.menu+"]"),m=document.querySelector(".menu-btn");if(d&&d.offsetParent){e.preventDefault();scrollTo(0,0);setTimeout(function(){if(d.getAttribute("aria-expanded")!=="true")d.click();d.focus()},0)}else if(m&&m.offsetParent){e.preventDefault();m.click();setTimeout(function(){var t=document.getElementById(a.dataset.tab);if(t)t.click()},50)}})</script>'

const SRC = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'colleges', 'colleges.json'), 'utf8'))
// compact rows for the client: [id, name, url, women, evening, minority, csas, kind, [[matrixName, programme, seats, programmeId]]]
const C = SRC.colleges.map((c) => [c.id, c.name, c.url, c.women ? 1 : 0, c.evening ? 1 : 0, c.minority, c.csas ? 1 : 0, c.kind, c.programmes.map((p) => [p.name, p.programme, p.intake, p.programme ? slug(p.programme) : ''])])
// course filter options: the bulletin's programme names, with how many colleges offer each
const offer = new Map()
for (const c of SRC.colleges) for (const p of new Set(c.programmes.map((x) => x.programme).filter(Boolean))) offer.set(p, (offer.get(p) || 0) + 1)
const GROUPS = [['B.A. (Hons.)', /^B\.A\. \(Hons\.\)/], ['B.Sc.', /^B\.Sc\./], ['B.Com.', /^B\.Com\./], ['B.A. Programme & other B.A.', /^B\.A\./], ['Other degrees', /./]]
const courseOpts = GROUPS.map(([g, re], gi) => {
  const items = [...offer].filter(([n]) => re.test(n) && !GROUPS.slice(0, gi).some(([, r]) => r.test(n))).sort((a, b) => a[0].localeCompare(b[0]))
  return items.length ? `<optgroup label="${esc(g)}">` + items.map(([n, k]) => `<option value="${esc(n)}">${esc(n.replace(/^B\.A\. \(Hons\.\) in /, 'B.A. (Hons.) ').replace(/:.*$/, ''))} (${k})</option>`).join('') + '</optgroup>' : ''
}).join('')
const N = { all: C.length, cuet: C.filter((c) => c[6]).length, other: C.filter((c) => !c[6]).length, seats: SRC.colleges.reduce((a, c) => a + c.seats, 0) }

const CSS = `
.cl{padding-bottom:3rem;font-size:.84rem}
.cl-hero{background:#f6f2f8;border-bottom:1px solid #e3d8ec;padding:.8rem 0 .4rem;margin:0}
.cl-hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,460px);grid-template-areas:"crumb crumb" "h1 search";align-items:center;column-gap:2rem}
.cl-crumb{grid-area:crumb;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--c-ink);margin:0}
.cl-crumb a{color:var(--c-ink);text-decoration:none}.cl-crumb span{color:var(--c-purple-700)}
.cl-hero h1{grid-area:h1;font-size:1.9rem;font-weight:700;letter-spacing:-.01em;line-height:1.15;margin:.55rem 0 1.1rem;color:var(--c-ink)}
.cl-search{grid-area:search;display:flex;border:1px solid #cbbbdc;border-radius:999px;background:#fff;padding:3px}
.cl-search:hover{border-color:#a993c2}.cl-search:focus-within{outline:2px solid var(--c-purple-700);outline-offset:1px}
.cl-search input{flex:1;min-width:0;font:inherit;font-size:.92rem;border:0;border-radius:999px;padding:.5rem 1rem;background:transparent;color:var(--c-ink)}
.cl-search input:focus{outline:none}
.cl-search button{flex:none;width:38px;height:38px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--c-purple-800);color:#fff;cursor:pointer}
.cl-tabs{grid-area:tabs;display:flex;gap:1.6rem;margin:0 0 -1px;overflow-x:auto;scrollbar-width:none}
.cl-tab{font:inherit;font-size:.84rem;font-weight:600;background:none;border:0;padding:.55rem 0 .6rem;color:var(--c-text);cursor:pointer;white-space:nowrap;box-shadow:inset 0 -3px 0 transparent}
.cl-tab i{font-style:normal;font-weight:400;font-size:.7rem;color:var(--c-muted);margin-left:.3rem}
.cl-tab:hover{color:var(--c-purple-800);box-shadow:inset 0 -3px 0 #cdbbe0}
.cl-tab[aria-pressed=true]{color:var(--c-purple-800);box-shadow:inset 0 -3px 0 var(--c-purple-800)}
.cl-tab:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:-3px}
/* how DU works */
.cl-how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-bottom:1px solid var(--c-line);margin:0 0 1.4rem}
.cl-how div{padding:.85rem 1.2rem .85rem 0;font-size:.78rem;line-height:1.45;color:var(--c-text)}
.cl-how div+div{padding-left:1.2rem;border-left:1px solid var(--c-line)}
.cl-how b{display:block;font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-800);margin:0 0 .2rem}
.cl-how a{color:var(--c-purple-700)}
/* layout */
.cl-grid{display:grid;grid-template-columns:230px minmax(0,1fr);gap:2.6rem;align-items:start}
.cl-refine{font-size:.68rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-muted);margin:0 0 .55rem}
.cl-side{background:var(--c-purple-50);border-radius:var(--r,10px);padding:.2rem 0}
.cl-f{padding:.7rem .9rem;border-top:1px solid #e9dff0}.cl-f:first-child{border-top:0}
.cl-f h2{display:flex;align-items:center;gap:.4rem;font-size:.64rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--c-purple-800);margin:0 0 .4rem;font-family:inherit}
.cl-f h2::before{content:"";width:3px;height:.8rem;border-radius:2px;background:var(--c-gold-300)}
.cl-sel{width:100%;appearance:none;-webkit-appearance:none;font:inherit;font-size:.8rem;padding:.42rem 2rem .42rem .65rem;border:1px solid #e3d6ec;border-radius:8px;color:var(--c-ink);cursor:pointer;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2351216a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") right .6rem center/14px no-repeat}
.cl-sel:focus{outline:2px solid var(--c-purple-700);outline-offset:0}
.cl-hint{font-size:.7rem;color:var(--c-muted);margin:.35rem 0 0;line-height:1.35}
.cl-opt{display:flex;align-items:flex-start;gap:.55rem;padding:.22rem .4rem;margin:0 -.4rem;border-radius:6px;font-size:.78rem;line-height:1.3;color:var(--c-ink);cursor:pointer}
.cl-opt:hover,.cl-opt:has(input:checked){background:#fff}
.cl-opt span{flex:1}
.cl-opt small{flex:none;font-size:.66rem;line-height:1;padding:.2rem .4rem;border-radius:99px;background:#fff;color:var(--c-purple-700)}
.cl-opt:has(input:checked){color:var(--c-purple-800);font-weight:600}.cl-opt:has(input:checked) small{background:var(--c-purple-800);color:#fff}
.cl-opt input{appearance:none;-webkit-appearance:none;flex:none;width:15px;height:15px;margin:.1rem 0 0;border:1.5px solid #b9a6cc;border-radius:4px;background:#fff center/11px no-repeat;cursor:pointer}
.cl-opt input:checked{background-color:var(--c-purple-800);border-color:var(--c-purple-800);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
.cl-opt input:focus-visible{outline:2px solid var(--c-gold-300);outline-offset:2px}
.cl-src{font-size:.68rem;color:var(--c-muted);margin:.9rem .2rem 0;line-height:1.45}.cl-src a{color:var(--c-purple-700)}
/* list */
.cl-head{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;flex-wrap:wrap;margin:0 0 .5rem}
.cl-cap{font-size:.9rem;font-weight:700;margin:0;color:var(--c-ink);font-family:inherit}
.cl-meta{display:flex;align-items:center;gap:.8rem;font-size:.72rem;color:var(--c-muted)}
.cl-sort{font:inherit;font-size:.72rem;border:1px solid var(--c-line);border-radius:6px;padding:.2rem .4rem;background:#fff;color:var(--c-ink)}
.cl-chips{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 .5rem}.cl-chips:empty{display:none}
.cl-chip{font:inherit;font-size:.7rem;padding:.15rem .55rem;border:1px solid #d6c8e4;border-radius:99px;background:#fff;color:var(--c-purple-800);cursor:pointer}
.cl-list{list-style:none;margin:0;padding:0;border-top:2px solid var(--c-ink)}
.cl-row{border-bottom:1px solid var(--c-line)}
.cl-top{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:.4rem 1.2rem;align-items:center;padding:.65rem 0}
.cl-name{font-size:.9rem;font-weight:600;color:var(--c-ink);line-height:1.3}
.cl-tags{display:inline-flex;flex-wrap:wrap;gap:.25rem;margin-left:.4rem;vertical-align:.1rem}
.cl-tag{font-size:.62rem;font-weight:600;letter-spacing:.02em;padding:.08rem .4rem;border-radius:3px;background:#efe9f6;color:#4b1f7a}
.cl-tag.ev{background:#e6f0f7;color:#174a6b}.cl-tag.mi{background:#f3efe4;color:#6a4b07}.cl-tag.dp{background:#eef3ea;color:#2f5a1e}
.cl-sub{display:block;font-size:.72rem;color:var(--c-muted);margin-top:.15rem}
.cl-sub b{color:var(--c-purple-800);font-weight:700}
.cl-web{font-size:.72rem;color:var(--c-purple-700);white-space:nowrap}
.cl-more{font:inherit;font-size:.72rem;font-weight:600;background:none;border:1px solid #d6c8e4;border-radius:99px;padding:.2rem .65rem;color:var(--c-purple-800);cursor:pointer;white-space:nowrap}
.cl-more:hover{background:var(--c-purple-50)}.cl-more[aria-expanded=true]{background:var(--c-purple-800);border-color:var(--c-purple-800);color:#fff}
.cl-more:focus-visible{outline:3px solid var(--c-gold-300);outline-offset:1px}
.cl-progs{display:none;columns:2;column-gap:2rem;list-style:none;margin:0 0 .8rem;padding:.6rem .9rem;background:#faf8fb;border-radius:8px}
.cl-row.is-open .cl-progs{display:block}
.cl-progs li{display:flex;justify-content:space-between;gap:.8rem;break-inside:avoid;padding:.18rem 0;font-size:.76rem;border-bottom:1px dashed #ece4f2}
.cl-progs a{color:var(--c-ink);text-decoration:none}.cl-progs a:hover{color:var(--c-purple-800);text-decoration:underline}
.cl-progs span{flex:none;color:var(--c-muted);font-variant-numeric:tabular-nums}
.cl-progs li.is-hit{background:#fff4cf;margin:0 -.4rem;padding-left:.4rem;padding-right:.4rem;border-radius:4px}
.cl-none{padding:1.4rem 0;color:var(--c-muted)}
.cl-showmore{display:block;margin:1rem auto 0;font:inherit;font-size:.78rem;font-weight:600;padding:.45rem 1.2rem;border:1px solid #d6c8e4;border-radius:99px;background:#fff;color:var(--c-purple-800);cursor:pointer}
.cl-fbtn{display:none}
@media (max-width:860px){
  .cl-hero .wrap{grid-template-columns:1fr;grid-template-areas:"crumb" "h1" "search"}.cl-hero{padding-bottom:1rem}
  .cl-hero h1{font-size:1.4rem;margin:.4rem 0 .7rem}
  .cl-tabs{gap:1.2rem;margin:.6rem calc(-1 * var(--gutter,1rem)) -1px;padding:0 var(--gutter,1rem)}
  .cl-how{grid-template-columns:1fr}.cl-how div,.cl-how div+div{padding:.6rem 0;border-left:0;border-top:1px solid var(--c-line)}.cl-how div:first-child{border-top:0}
  .cl-grid{grid-template-columns:1fr;gap:1rem}
  .cl-sidecol{display:none}.cl.is-f .cl-sidecol{display:block}
  .cl-fbtn{display:inline-block;font:inherit;font-size:.78rem;font-weight:600;padding:.35rem .8rem;border:1px solid var(--c-purple-800);border-radius:6px;background:#fff;color:var(--c-purple-800)}
  .cl-top{grid-template-columns:minmax(0,1fr) auto}.cl-web{grid-column:1}
  .cl-progs{columns:1}
}
`

function client(DATA) {
  const D = DATA.c.map(([id, name, url, women, evening, minority, csas, kind, progs]) => ({ id, name, url, women, evening, minority, csas, kind, progs, seats: progs.reduce((a, p) => a + p[2], 0) }))
  const $ = (s) => document.querySelector(s)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const norm = (s) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
  const PAGE = 25
  const S = { q: '', tab: 'all', course: '', type: new Set(), sort: 'az' }
  const P = new URLSearchParams(location.search)
  S.q = P.get('q') || ''; S.course = P.get('course') || ''; S.tab = 'all'; S.sort = P.get('sort') || (S.course ? 'seats' : 'az'); P.getAll('type').forEach((t) => S.type.add(t))
  let shown = PAGE
  const open = new Set()
  const TYPES = [['women', "Women's colleges", (d) => d.women], ['coed', 'Co-educational', (d) => !d.women && d.kind === 'college' && d.csas /* only where the seat matrix says so */], ['evening', 'Evening colleges', (d) => d.evening], ['minority', 'Minority colleges', (d) => !!d.minority], ['dept', 'University departments', (d) => d.kind === 'department']]
  const courseSeats = (d) => S.course ? d.progs.filter((p) => p[1] === S.course).reduce((a, p) => a + p[2], 0) : 0
  const passTab = (d) => S.tab === 'all' || (S.tab === 'cuet' ? d.csas : !d.csas)
  const passQ = (d) => !S.q || norm(d.name).includes(norm(S.q)) || d.progs.some((p) => norm(p[0]).includes(norm(S.q)))
  const passType = (d) => !S.type.size || TYPES.filter(([k]) => S.type.has(k)).every(([, , f]) => f(d))
  const passCourse = (d) => !S.course || d.progs.some((p) => p[1] === S.course)
  const save = () => { const u = new URLSearchParams(); if (S.q) u.set('q', S.q); if (S.course) u.set('course', S.course); if (S.sort !== (S.course ? 'seats' : 'az')) u.set('sort', S.sort); S.type.forEach((t) => u.append('type', t)); history.replaceState(null, '', u.toString() ? '?' + u : location.pathname) }

  function tabs() {
    const n = (t) => D.filter((d) => (t === 'all' || (t === 'cuet' ? d.csas : !d.csas)) && passQ(d) && passType(d) && passCourse(d)).length
    $('#cl-tabs').innerHTML = [['cuet', 'Admission through CUET-UG'], ['other', 'Other admission routes'], ['all', 'All']].map(([k, t]) => '<button type="button" class="cl-tab" data-tab="' + k + '" aria-pressed="' + (S.tab === k) + '">' + t + '<i>' + n(k) + '</i></button>').join('')
  }
  function side() {
    const base = D.filter((d) => passTab(d) && passQ(d) && passCourse(d))
    $('#cl-types').innerHTML = TYPES.map(([k, t, f]) => { const c = base.filter((d) => passType(d) && f(d)).length; return (c || S.type.has(k)) ? '<label class="cl-opt"><input type="checkbox" data-type="' + k + '"' + (S.type.has(k) ? ' checked' : '') + '><span>' + t + '</span><small>' + c + '</small></label>' : '' }).join('')
    $('#cl-course').value = S.course
    $('#cl-course-f').hidden = S.tab === 'other'
  }
  function row(d) {
    const tags = (d.women ? '<i class="cl-tag">Women</i>' : '') + (d.evening ? '<i class="cl-tag ev">Evening</i>' : '') + (d.minority ? '<i class="cl-tag mi">' + d.minority + ' minority</i>' : '') + (d.kind === 'department' ? '<i class="cl-tag dp">University department</i>' : '')
    const cs = courseSeats(d)
    const sub = !d.csas ? 'Not part of CUET-UG (CSAS) admissions — see the college website for how to apply'
      : S.course ? '<b>' + cs + ' seats</b> in ' + esc(S.course.replace(/:.*$/, '')) + ' · ' + new Set(d.progs.map((p) => p[1])).size + ' courses in all'
      : new Set(d.progs.map((p) => p[1] || p[0])).size + ' courses · ' + d.seats.toLocaleString('en-IN') + ' seats'
    const progs = d.progs.slice().sort((a, b) => a[0].localeCompare(b[0])).map((p) => '<li' + (S.course && p[1] === S.course || S.q && norm(p[0]).includes(norm(S.q)) ? ' class="is-hit"' : '') + '>' + (p[3] ? '<a href="programme.html?p=' + p[3] + '">' + esc(p[0]) + '</a>' : esc(p[0])) + '<span>' + p[2] + '</span></li>').join('')
    const isOpen = open.has(d.id)
    return '<li class="cl-row' + (isOpen ? ' is-open' : '') + '" id="c-' + d.id + '"><div class="cl-top"><div><span class="cl-name">' + esc(d.name) + '</span>' + (tags ? '<span class="cl-tags">' + tags + '</span>' : '') + '<span class="cl-sub">' + sub + '</span></div>' +
      (d.progs.length ? '<button type="button" class="cl-more" data-open="' + d.id + '" aria-expanded="' + isOpen + '" aria-controls="p-' + d.id + '">' + (isOpen ? '− Courses' : '+ Courses') + '</button>' : '<span></span>') +
      (d.url ? '<a class="cl-web" href="' + esc(d.url) + '" target="_blank" rel="noopener">Website ↗</a>' : '<span></span>') + '</div>' +
      (d.progs.length ? '<ul class="cl-progs" id="p-' + d.id + '" aria-label="Courses and seats at ' + esc(d.name) + '">' + progs + '</ul>' : '') + '</li>'
  }
  function render() {
    side()
    let list = D.filter((d) => passTab(d) && passQ(d) && passType(d) && passCourse(d))
    list.sort(S.sort === 'seats' ? (a, b) => (courseSeats(b) || b.seats) - (courseSeats(a) || a.seats) || a.name.localeCompare(b.name) : (a, b) => a.name.localeCompare(b.name))
    const T = { cuet: 'Colleges admitting through CUET-UG', other: 'Colleges with other admission routes', all: 'All colleges' }[S.tab]
    $('#cl-cap').textContent = (S.course ? 'Colleges offering ' + S.course.replace(/:.*$/, '') : T) + ' (' + list.length + ')'
    $('#cl-refine').textContent = 'Refine ' + list.length + ' result' + (list.length === 1 ? '' : 's') + ':'
    $('#cl-count').textContent = list.length ? 'Showing ' + Math.min(shown, list.length) + ' of ' + list.length : ''
    $('#cl-sortw').hidden = !list.length || S.tab === 'other'
    $('#cl-sort').value = S.sort
    const chips = [S.q && ['q', 'Search: ' + S.q], S.course && ['course', S.course.replace(/:.*$/, '')], ...[...S.type].map((t) => ['type:' + t, TYPES.find((x) => x[0] === t)[1]])].filter(Boolean)
    $('#cl-chips').innerHTML = chips.map(([k, t]) => '<button type="button" class="cl-chip" data-clear="' + esc(k) + '">' + esc(t) + ' ×</button>').join('') + (chips.length > 1 ? '<button type="button" class="cl-chip" data-clear="all">Clear all</button>' : '')
    $('#cl-list').innerHTML = list.length ? list.slice(0, shown).map(row).join('') : '<li class="cl-none">No college matches. Try another course or clear a filter.</li>'
    $('#cl-showmore').hidden = list.length <= shown
    $('#cl-showmore').textContent = 'Show ' + Math.min(PAGE, list.length - shown) + ' more'
    save()
  }
  const q = $('#cl-q'); q.value = S.q
  q.addEventListener('input', () => { S.q = q.value.trim(); shown = PAGE; render() })
  $('#cl-course').addEventListener('change', (e) => { S.course = e.target.value; S.sort = S.course ? 'seats' : 'az'; if (S.course && S.tab === 'other') S.tab = 'cuet'; shown = PAGE; render() })
  $('#cl-types').addEventListener('change', (e) => { const t = e.target.dataset.type; if (!t) return; e.target.checked ? S.type.add(t) : S.type.delete(t); shown = PAGE; render() })
  $('#cl-sort').addEventListener('change', (e) => { S.sort = e.target.value; render() })
  $('#cl-chips').addEventListener('click', (e) => { const k = e.target.closest('[data-clear]')?.dataset.clear; if (!k) return; if (k === 'all') { S.q = ''; S.course = ''; S.type.clear(); q.value = '' } else if (k === 'q') { S.q = ''; q.value = '' } else if (k === 'course') { S.course = ''; S.sort = 'az' } else S.type.delete(k.slice(5)); render() })
  $('#cl-list').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (!b) return; const id = b.dataset.open; open.has(id) ? open.delete(id) : open.add(id); const li = document.getElementById('c-' + id); li.outerHTML = row(D.find((d) => d.id === id)); document.querySelector('[data-open="' + id + '"]').focus() })
  $('#cl-showmore').addEventListener('click', () => { shown += PAGE; render() })
  $('#cl-fbtn').addEventListener('click', (e) => { const on = document.getElementById('cl').classList.toggle('is-f'); e.target.setAttribute('aria-expanded', on) })
  render()
}

const SEARCH_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>'
const body = `
<div class="cl" id="cl">
<section class="cl-hero">
  <div class="wrap">
    <p class="cl-crumb"><a href="index.html">Home</a> / <a href="index.html" data-menu="dd-2" data-tab="mt-2">Academics</a> / <span>Colleges</span></p>${CRUMB_JS}
    <h1>Colleges</h1>
    <form class="cl-search" role="search" onsubmit="return false">
      <label class="sr" for="cl-q">Search colleges or courses</label>
      <input id="cl-q" type="search" placeholder="College or course, e.g. Hindu College, B.Com." autocomplete="off">
      <button type="submit" aria-label="Search">${SEARCH_SVG}</button>
    </form>
  </div>
</section>
<div class="wrap">
  <div class="cl-how">
    <div><b>College</b>Where undergraduates study. For most UG courses you apply through CUET-UG and choose a course <i>and</i> a college.</div>
    <div><b>Department</b>Teaches postgraduate and Ph.D. programmes, and sets the syllabus colleges follow. <a href="departments.html">Departments</a></div>
    <div><b>Faculty</b>A group of related departments, such as the Faculty of Science. <a href="programmes.html">All programmes</a></div>
  </div>
  <div class="cl-grid">
    <div class="cl-sidecol">
      <p class="cl-refine" id="cl-refine"></p>
      <aside class="cl-side" aria-label="Filters">
        <div class="cl-f" id="cl-course-f"><h2><label for="cl-course">Course</label></h2>
          <select class="cl-sel" id="cl-course"><option value="">Any course</option>${courseOpts}</select>
          <p class="cl-hint">Pick a course to see every college that offers it, with its seats.</p></div>
        <div class="cl-f"><h2>Type of college</h2><div id="cl-types"></div></div>
      </aside>
      <p class="cl-src">Courses and seats: <a href="${esc(SRC.sources.seatMatrix)}" target="_blank" rel="noopener">UG Seat Matrix 2026-27</a> (${N.seats.toLocaleString('en-IN')} seats, excluding supernumerary). Colleges: <a href="${esc(SRC.sources.list)}" target="_blank" rel="noopener">du.ac.in</a>. Minority colleges: UG Bulletin of Information 2026-27.</p>
    </div>
    <div class="cl-main">
      <div class="cl-head"><h2 class="cl-cap" id="cl-cap"></h2><div class="cl-meta"><button type="button" class="cl-fbtn" id="cl-fbtn" aria-expanded="false">Filters</button><span id="cl-count"></span><label id="cl-sortw">Sort <select class="cl-sort" id="cl-sort"><option value="az">A–Z</option><option value="seats">Most seats</option></select></label></div></div>
      <div class="cl-chips" id="cl-chips"></div>
      <ul class="cl-list" id="cl-list" aria-live="polite"></ul>
      <button type="button" class="cl-showmore" id="cl-showmore" hidden></button>
    </div>
  </div>
</div>
</div>`

const html = before.replace(/<title>[^<]*<\/title>/, '<title>Colleges — University of Delhi</title>').replace('</style>', CSS + '</style>') +
  MAIN_OPEN + '\n' + body + `\n<script>(${client.toString()})(${JSON.stringify({ c: C }).replace(/</g, '\\u003c')})</script>\n</main>` + after
fs.writeFileSync(path.join(DIR, 'colleges.html'), html)
// Template 5 (Next.js app) reads the same rows
const courseGroups = GROUPS.map(([g, re], gi) => [g, [...offer].filter(([n]) => re.test(n) && !GROUPS.slice(0, gi).some(([, r]) => r.test(n))).sort((a, b) => a[0].localeCompare(b[0]))]).filter(([, items]) => items.length)
fs.writeFileSync(path.join(DIR, '..', '..', '..', 'src', 'data', 'du', 'colleges.json'), JSON.stringify({ sources: SRC.sources, seats: N.seats, courseGroups, colleges: C }))
console.log(`colleges.html written: ${N.all} entries (${N.cuet} CUET-UG, ${N.other} other routes), ${offer.size} course options`)
