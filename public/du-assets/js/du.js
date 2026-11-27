(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const panels = () => $$('[aria-controls^="p-"]')
  const closeAll = () => { panels().forEach(b => b.setAttribute('aria-expanded', 'false')); $$('.panel').forEach(p => p.hidden = true) }
  panels().forEach(b => b.addEventListener('click', () => { const id = b.getAttribute('aria-controls'); const open = b.getAttribute('aria-expanded') === 'true'; closeAll(); if (!open) { $$('[aria-controls="' + id + '"]').forEach(x => x.setAttribute('aria-expanded', 'true')); const p = document.getElementById(id); p.hidden = false; p.querySelector('input,a,button')?.focus() } }))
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
  // 12 menu dropdowns: click or hover; one open at a time; Esc / outside click closes
  const dds = $$('.dd > button')
  const closeDd = (except) => dds.forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).hidden = true } })
  let hoverOpenedAt = 0
  const openDd = (b, byHover) => { closeDd(b); if (byHover && b.getAttribute('aria-expanded') !== 'true') hoverOpenedAt = Date.now(); b.setAttribute('aria-expanded', 'true'); document.getElementById(b.getAttribute('aria-controls')).hidden = false }
  dds.forEach(b => { b.addEventListener('click', (e) => { e.stopPropagation(); if (b.getAttribute('aria-expanded') === 'true' && Date.now() - hoverOpenedAt > 600) closeDd(); else openDd(b) })
    const li = b.parentElement; let t; li.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) { clearTimeout(t); openDd(b, true) } }); li.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover)').matches) t = setTimeout(() => closeDd(), 150) }) })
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
    const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/s+/g, ' ').trim()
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
