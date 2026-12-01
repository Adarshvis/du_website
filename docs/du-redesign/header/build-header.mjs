// Header refinement study: DU's current header structure, refined. Two variants side by side.
// Run from repo root: node docs/du-redesign/header/build-header.mjs  -> docs/du-redesign/header/index.html
import { readFileSync, writeFileSync } from 'node:fs'
const D = JSON.parse(readFileSync('docs/du-redesign/mockup/data.json', 'utf8'))
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const U = (re) => D.utility.find((x) => re.test(x.label)) || { label: '?', href: '#' }
const menus = D.menus.filter((m) => m.label)
const chev = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
const search = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
const menuI = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
const home = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9H5v-9"/></svg>'
const a = (x, cls = '') => `<a href="${esc(x.href)}"${cls ? ` class="${cls}"` : ''}>${esc(x.label)}</a>`
const recognition = [U(/Eminence/), U(/^NAAC/)]
const services = [U(/Samarth/), U(/Grievance/), U(/कुलगीत/), U(/UoD Foundation/), U(/Udhmodya/)]
const tools = `<span class="tools">
  <a href="#" class="tool-home">${home}<span>Home</span></a>
  <span class="lang"><a href="${esc(U(/हिंदी/).href)}" lang="hi" hreflang="hi">हिंदी</a><a href="#" aria-current="true">English</a></span>
  <span class="tsize" role="group" aria-label="Text size"><button aria-label="Decrease text size">A−</button><button aria-pressed="true" aria-label="Normal text size">A</button><button aria-label="Increase text size">A+</button></span>
</span>`

const logoRow = (variant) => `
<div class="logorow"><div class="wrap logorow__in">
  <a class="logo" href="#"><img src="../mockup/img/logo.png" alt="University of Delhi — दिल्ली विश्वविद्यालय"></a>
  <div class="logorow__right">
    <div class="panels">
      <button>Colleges ${chev}</button><button>Departments ${chev}</button><button>Important Links ${chev}</button>
    </div>
    <form class="search" role="search" onsubmit="return false"><label class="sr" for="q-${variant}">Search du.ac.in</label><input id="q-${variant}" type="search" placeholder="Search du.ac.in"><button aria-label="Search">${search}</button></form>
    <a class="cta" href="${esc(D.cta.href)}">Admissions 2026-27</a>
  </div>
  <div class="mobile-actions"><button class="iconbtn" aria-label="Search">${search}</button><button class="iconbtn iconbtn--solid" aria-label="Menu">${menuI}</button></div>
</div></div>`
const navRow = `
<nav class="navrow" aria-label="Main"><div class="wrap"><ul>
  ${menus.map((m) => `<li><a href="${esc(m.href || '#')}">${esc(m.label)}${m.links.length ? chev : ''}</a></li>`).join('')}
</ul></div></nav>`

const variantA = `
<header class="hdr hdr--a">
  <div class="utility"><div class="wrap utility__in">
    <span class="grp grp--rec">${recognition.map((x) => a(x)).join('<i class="dot" aria-hidden="true"></i>')}</span>
    <span class="grp grp--svc">${services.map((x) => a(x)).join('')}</span>
    ${tools}
  </div></div>
  ${logoRow('a')}
  ${navRow}
</header>`
const variantB = `
<header class="hdr hdr--b">
  <div class="utility utility--dark"><div class="wrap utility__in">
    <span class="grp grp--rec">${recognition.map((x) => a(x)).join('<i class="dot" aria-hidden="true"></i>')}</span>
    <span class="quick"><button aria-expanded="true">Quick links ${chev}</button>
      <ul class="quick__menu">${services.map((x) => `<li>${a(x)}</li>`).join('')}</ul></span>
    ${tools}
  </div></div>
  ${logoRow('b')}
  ${navRow}
</header>`

const css = `
:root{--p50:#f7f2fa;--p100:#efe4f5;--p200:#dcc5e9;--p700:#652b7c;--p800:#51216a;--p900:#3e1952;--p950:#291036;--g300:#f5c84c;--g200:#fbe6a4;--ink:#1d1622;--text:#4a4352;--muted:#5e5767;--line:#e3dce8;--gutter:clamp(16px,3.5vw,51px)}
*{box-sizing:border-box}body{margin:0;font-family:"DM Sans",Arial,sans-serif;color:var(--text);background:#ece8ef}
img{display:block;max-width:100%}a{color:inherit}button{font:inherit;cursor:pointer;color:inherit}ul{list-style:none;margin:0;padding:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.wrap{max-width:calc(1440px + 2*var(--gutter));margin:0 auto;padding:0 var(--gutter)}
.label{font:700 13px/1 "DM Sans";letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--p950);padding:10px var(--gutter)}
.label--cur{background:#6b6473}
.shot{background:#fff;margin-bottom:28px}.shot img{width:100%}
.below{height:120px;background:linear-gradient(135deg,#3e1952,#652b7c);opacity:.18}

/* utility row */
.utility{background:var(--p50);font-size:13.5px;color:var(--p900)}
.utility__in{display:flex;align-items:center;gap:22px;min-height:40px;white-space:nowrap}
.utility a{text-decoration:none}.utility a:hover{text-decoration:underline}
.grp{display:flex;align-items:center;gap:18px}
.grp--rec a{font-weight:700;color:var(--p800)}.dot{width:4px;height:4px;border-radius:50%;background:var(--p200)}
.grp--svc{padding-left:22px;border-left:1px solid var(--p200)}
.tools{margin-left:auto;display:flex;align-items:center;gap:16px}
.tool-home{display:inline-flex;align-items:center;gap:6px}
.lang{display:inline-flex;border:1px solid var(--p200);border-radius:999px;overflow:hidden}.lang a{padding:3px 12px}.lang a[aria-current]{background:var(--p700);color:#fff}
.tsize{display:inline-flex;gap:2px}.tsize button{border:0;background:none;padding:4px 7px;border-radius:4px;font-weight:500}.tsize button[aria-pressed=true]{background:var(--p100)}
.utility--dark{background:var(--p950);color:#fff}.utility--dark .grp--rec a{color:var(--g300)}.utility--dark .lang{border-color:rgb(255 255 255/.3)}.utility--dark .lang a[aria-current]{background:#fff;color:var(--p950)}
.utility--dark .tsize button[aria-pressed=true]{background:rgb(255 255 255/.18)}
.quick{position:relative}.quick button{background:none;border:0;display:inline-flex;align-items:center;gap:6px;padding:0;font-weight:500}
.quick__menu{position:absolute;top:calc(100% + 11px);left:-14px;z-index:5;background:#fff;color:var(--ink);border-radius:8px;box-shadow:0 14px 30px rgb(41 16 54/.22);padding:8px;min-width:250px}
.quick__menu a{display:block;padding:9px 12px;border-radius:6px}.quick__menu a:hover{background:var(--p50);text-decoration:none}

/* logo row */
.logorow{background:#fff}
.logorow__in{display:flex;align-items:center;gap:28px;min-height:96px}
.logo img{height:68px;width:auto}
.logorow__right{margin-left:auto;display:flex;align-items:center;gap:14px}
.panels{display:flex;gap:4px}
.panels button{background:none;border:0;display:inline-flex;align-items:center;gap:6px;padding:10px 12px;border-radius:6px;font-weight:500;color:var(--p800)}
.panels button:hover{background:var(--p50)}
.search{display:flex;align-items:center;border:1.5px solid #8a8291;border-radius:8px;overflow:hidden;width:300px}
.search input{flex:1;border:0;padding:11px 14px;font:inherit;font-size:15px;min-width:0;outline:none}
.search button{border:0;background:var(--p700);color:#fff;width:46px;align-self:stretch;display:grid;place-items:center}
.cta{background:var(--g300);color:var(--p950);text-decoration:none;font-weight:700;padding:12px 18px;border-radius:8px;white-space:nowrap}
.cta:hover{background:var(--g200)}
.mobile-actions{display:none;gap:8px;margin-left:auto}.iconbtn{width:44px;height:44px;border-radius:8px;border:0;background:none;color:var(--p700);display:grid;place-items:center}.iconbtn--solid{background:var(--p700);color:#fff}

/* nav row */
.navrow{background:var(--p700)}
.navrow ul{display:flex;justify-content:space-between}
.navrow a{display:inline-flex;align-items:center;gap:5px;color:#fff;text-decoration:none;font-weight:500;font-size:15px;min-height:52px;padding:0 2px;box-shadow:inset 0 -3px 0 transparent;white-space:nowrap}
.navrow a:hover{box-shadow:inset 0 -3px 0 var(--g300)}
.navrow li:first-child a{box-shadow:inset 0 -3px 0 var(--g300)}

@media (max-width:1240px){.panels{display:none}.navrow ul{overflow-x:auto;gap:22px}.search{width:240px}}
@media (max-width:767px){
  .utility__in{gap:10px;min-height:44px}.grp--svc,.grp--rec,.tool-home span{display:none}
  .hdr--a .grp--svc{display:none}.tools{margin-left:auto;gap:10px}
  .hdr--a .utility__in::before{content:"Quick links ▾";font-weight:500}
  .quick__menu{display:none}
  .logorow__in{min-height:72px}.logo img{height:46px}.logorow__right{display:none}.mobile-actions{display:flex}
  .navrow{display:none}
}
`
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DU header refinement</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap">
<style>${css}</style></head><body>${body}</body></html>`
const body = `
<div class="label label--cur">Current du.ac.in header (452 px tall at 1440 px)</div>
<div class="shot"><img src="current.jpg" alt="Current DU header screenshot"></div>
<div class="label">Variant A · refined as-is (all 11 utility links visible)</div>
${variantA}<div class="below"></div>
<div class="label" style="margin-top:28px">Variant B · LAPL-style (secondary links grouped under “Quick links ▾”, shown open)</div>
${variantB}<div class="below"></div>`
writeFileSync('docs/du-redesign/header/index.html', page(body))
console.log('header study written')
