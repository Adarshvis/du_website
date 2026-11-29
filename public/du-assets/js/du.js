(() => {
  if (typeof window !== 'undefined' && window.__duCleanup) {
    try { window.__duCleanup() } catch {}
  }
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null
  const opts = ac ? { signal: ac.signal } : undefined
  let heroTimer = null
  if (typeof window !== 'undefined') {
    window.__duCleanup = () => {
      if (heroTimer) clearTimeout(heroTimer)
      ac?.abort()
      document.body.style.overflow = ''
    }
  }

  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const panels = () => $$('[aria-controls^="p-"]')
  const closeAll = () => {
    panels().forEach(b => b.setAttribute('aria-expanded', 'false'))
    $$('.panel').forEach(p => { p.hidden = true })
  }
  panels().forEach(b => b.addEventListener('click', () => {
    const id = b.getAttribute('aria-controls')
    const p = id ? document.getElementById(id) : null
    if (!p) return
    const open = b.getAttribute('aria-expanded') === 'true'
    closeAll()
    if (!open) {
      $$('[aria-controls="' + id + '"]').forEach(x => x.setAttribute('aria-expanded', 'true'))
      p.hidden = false
      p.querySelector('input,a,button')?.focus()
    }
  }, opts))

  const menu = document.getElementById('menu')
  let opener = null
  const closeMenu = () => {
    if (!menu) return
    menu.hidden = true
    $$('.menu-btn').forEach(b => b.setAttribute('aria-expanded', 'false'))
    document.body.style.overflow = ''
    opener?.focus()
  }
  if (menu) {
    $$('.menu-btn').forEach(b => b.addEventListener('click', () => {
      opener = b
      closeAll()
      menu.hidden = false
      b.setAttribute('aria-expanded', 'true')
      document.body.style.overflow = 'hidden'
      menu.querySelector('[aria-selected=true]')?.focus()
    }, opts))
    menu.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return
      const f = $$('a,button', menu).filter(x => x.offsetParent)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }, opts)
  }

  $$('[data-close]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.close === 'menu') closeMenu()
    else {
      closeAll()
      $$('[aria-controls="' + b.dataset.close + '"]').find(x => x.offsetParent)?.focus()
    }
  }, opts))

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (menu && !menu.hidden) closeMenu()
    else closeAll()
  }, opts)

  const tabify = (list) => {
    const tabs = $$('[role=tab]', list)
    if (!tabs.length) return
    const select = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t
        x.setAttribute('aria-selected', String(on))
        x.tabIndex = on ? 0 : -1
        const ctrl = x.getAttribute('aria-controls')
        const panel = ctrl ? document.getElementById(ctrl) : null
        if (panel) panel.hidden = !on
      })
      if (focus) t.focus()
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t), opts)
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true) }
      }, opts)
    })
  }
  $$('[role=tablist]').forEach(tabify)

  const mq = matchMedia('(max-width: 767px)')
  const applyMore = () => $$('.notices').forEach(ol => {
    const btn = ol.parentElement?.querySelector('.more')
    if (!btn) return
    if (ol.children.length > 6 && !ol.dataset.expanded) { ol.classList.add('collapsed'); btn.hidden = false }
    else { ol.classList.remove('collapsed'); btn.hidden = true }
  })
  $$('.more').forEach(b => b.addEventListener('click', () => {
    const ol = b.parentElement?.previousElementSibling
    if (!ol) return
    ol.dataset.expanded = '1'
    applyMore()
    ol.children[6]?.querySelector('a')?.focus()
  }, opts))
  mq.addEventListener('change', applyMore, opts)
  applyMore()

  const ql = document.querySelector('.utility__toggle')
  const qm = document.getElementById('quicklinks')
  const setQuick = (o) => {
    if (!ql || !qm) return
    ql.setAttribute('aria-expanded', String(o))
    qm.classList.toggle('open', o)
  }
  if (ql && qm) {
    ql.addEventListener('click', (e) => {
      e.stopPropagation()
      setQuick(ql.getAttribute('aria-expanded') !== 'true')
    }, opts)
  }

  // 12 menu dropdowns: click or hover; one open at a time; Esc / outside click closes
  const dds = $$('.dd > button')
  const closeDd = (except) => dds.forEach(b => {
    if (b !== except) {
      b.setAttribute('aria-expanded', 'false')
      b.closest('.dd')?.classList.remove('is-auto-right')
      const ctrl = b.getAttribute('aria-controls')
      const panel = ctrl ? document.getElementById(ctrl) : null
      if (panel) panel.hidden = true
    }
  })
  let hoverOpenedAt = 0
  const openDd = (b, byHover) => {
    closeDd(b)
    if (byHover && b.getAttribute('aria-expanded') !== 'true') hoverOpenedAt = Date.now()
    b.setAttribute('aria-expanded', 'true')
    const ctrl = b.getAttribute('aria-controls')
    const panel = ctrl ? document.getElementById(ctrl) : null
    if (panel) {
      const dd = b.closest('.dd')
      dd?.classList.remove('is-auto-right')
      panel.hidden = false
      if (panel.getBoundingClientRect().right > window.innerWidth - 16) dd?.classList.add('is-auto-right')
    }
  }
  dds.forEach(b => {
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      if (b.getAttribute('aria-expanded') === 'true' && Date.now() - hoverOpenedAt > 600) closeDd()
      else openDd(b)
    }, opts)
    const li = b.parentElement
    if (!li) return
    let t
    li.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) { clearTimeout(t); openDd(b, true) } }, opts)
    li.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover)').matches) t = setTimeout(() => closeDd(), 150) }, opts)
  })
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dd')) closeDd()
    if (!e.target.closest('.quick')) setQuick(false)
  }, opts)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = dds.find(b => b.getAttribute('aria-expanded') === 'true')
      closeDd()
      setQuick(false)
      open?.focus()
    }
  }, opts)

  // look: ?hero=white|tint|photo|classic and ?bar=white|lavender|gold|cream
  {
    const q = new URLSearchParams(location.search)
    const h = q.get('hero')
    const br = q.get('bar')
    const st = q.get('sticky')
    if (['white', 'tint', 'photo', 'classic'].includes(h)) document.documentElement.dataset.hero = h
    if (['white', 'lavender', 'gold', 'cream'].includes(br)) document.documentElement.dataset.bar = br
    if (['plain', 'compact', 'smart'].includes(st)) document.documentElement.dataset.sticky = st
    else if (!document.documentElement.dataset.sticky) document.documentElement.dataset.sticky = 'compact'
  }

  // sticky purple bar
  const nav = document.getElementById('navrow')
  if (nav) {
    let lastY = scrollY
    const onScroll = () => {
      const stuck = nav.getBoundingClientRect().top <= 0 && scrollY > 0
      nav.classList.toggle('is-stuck', stuck)
      if (document.documentElement.dataset.sticky === 'smart') {
        const down = scrollY > lastY + 4
        const up = scrollY < lastY - 4
        if (down && scrollY > 400 && !nav.querySelector('[aria-expanded=true]')) nav.classList.add('is-hidden')
        else if (up) nav.classList.remove('is-hidden')
      }
      if (Math.abs(scrollY - lastY) > 4) lastY = scrollY
    }
    addEventListener('scroll', onScroll, opts ? { ...opts, passive: true } : { passive: true })
    onScroll()
  }

  let size = 1
  const setSize = (s) => {
    size = s
    document.documentElement.style.setProperty('--root', Math.round(s * 100) + '%')
    $$('.tsize button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.size === '0.9' && s === 0.9) || (b.dataset.size === '1' && s === 1) || (b.dataset.size === 'up' && s > 1))))
    try { localStorage.setItem('du-size', String(s)) } catch {}
  }
  $$('.tsize button').forEach(b => b.addEventListener('click', () => setSize(b.dataset.size === 'up' ? (size >= 1.15 ? 1.3 : 1.15) : Number(b.dataset.size)), opts))
  try { const s = Number(localStorage.getItem('du-size')); if (s) setSize(s) } catch {}

  const hc = document.querySelector('.contrast')
  if (hc) {
    hc.addEventListener('click', () => {
      const on = hc.getAttribute('aria-pressed') !== 'true'
      hc.setAttribute('aria-pressed', String(on))
      document.documentElement.classList.toggle('hc', on)
    }, opts)
  }

  // highlights marquee: constant reading speed (~50 px/s)
  const hl = document.querySelector('.highlights')
  if (hl) {
    const mqEl = hl.querySelector('.marquee')
    const lists = $$('.marquee__list', hl)
    const btn = hl.querySelector('.marquee__btn')
    if (mqEl && lists.length) {
      const fit = () => {
        lists.forEach(l => { l.style.minWidth = '' })
        const w = lists[0].scrollWidth
        const box = mqEl.clientWidth
        if (w < box) lists.forEach(l => { l.style.minWidth = box + 'px' })
        mqEl.style.setProperty('--mq-dur', (Math.max(w, box) / 50).toFixed(1) + 's')
      }
      fit()
      addEventListener('resize', fit, opts)
      document.fonts?.ready.then(fit)
    }
    if (btn) {
      btn.addEventListener('click', () => {
        const p = !hl.classList.contains('is-paused')
        hl.classList.toggle('is-paused', p)
        btn.setAttribute('aria-pressed', String(p))
        btn.setAttribute('aria-label', p ? 'Play highlights' : 'Pause highlights')
        const ip = btn.querySelector('.i-pause')
        const ipl = btn.querySelector('.i-play')
        if (ip) ip.hidden = p
        if (ipl) ipl.hidden = !p
      }, opts)
    }
  }

  // find a college: filters colleges/institutions live; Enter opens the first match
  const fc = document.querySelector('.fc')
  if (fc) {
    const dataEl = document.getElementById('colleges-data')
    const list = dataEl ? JSON.parse(dataEl.textContent || '[]') : []
    const inp = fc.querySelector('#fq')
    const out = fc.querySelector('.fc__results')
    const status = fc.querySelector('.fc__status')
    const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
    const render = () => {
      if (!inp || !out || !status) return
      const q = norm(inp.value)
      out.textContent = ''
      if (!q) { status.textContent = ''; return }
      const hits = list.filter((c) => norm(c.n).includes(q))
      status.textContent = hits.length ? hits.length + (hits.length === 1 ? ' match' : ' matches') + (hits.length > 6 ? ', showing 6' : '') : 'No college matches that name. Try part of the name, or browse all colleges A–Z.'
      hits.slice(0, 6).forEach((c) => {
        const li = document.createElement('li')
        const a = document.createElement('a')
        a.href = c.h
        a.textContent = c.n
        if (/^https?:\/\//i.test(c.h)) { a.target = '_blank'; a.rel = 'noopener noreferrer' }
        li.appendChild(a)
        out.appendChild(li)
      })
    }
    inp?.addEventListener('input', render, opts)
    fc.querySelector('form')?.addEventListener('submit', (e) => {
      e.preventDefault()
      const a = out?.querySelector('a')
      if (a) window.open(a.href, a.target || '_self')
    }, opts)
  }

  // hero carousel: 7 s auto-advance with a visible pause button
  const hero = document.querySelector('.hero')
  if (hero) {
    const sl = $$('.slide', hero)
    const dots = $$('.hero__dots button', hero)
    const pauseBtn = hero.querySelector('.hero__pause')
    const count = hero.querySelector('.hero__count b')
    const live = hero.querySelector('.hero__slides')
    if (sl.length) {
      let cur = 0
      let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches
      let held = false
      const show = (n, announce) => {
        cur = (n + sl.length) % sl.length
        sl.forEach((x, i) => {
          const on = i === cur
          x.classList.toggle('is-active', on)
          x.setAttribute('aria-hidden', String(!on))
          $$('a,button', x).forEach(y => { y.tabIndex = on ? 0 : -1 })
          if (on) { const im = x.querySelector('img'); if (im && im.loading === 'lazy') im.loading = 'eager' }
        })
        dots.forEach((d, i) => i === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))
        if (count) count.textContent = String(cur + 1)
        if (live) live.setAttribute('aria-live', announce ? 'polite' : 'off')
      }
      const setPaused = (p) => {
        stopped = p
        if (!pauseBtn) return
        pauseBtn.setAttribute('aria-pressed', String(p))
        pauseBtn.setAttribute('aria-label', p ? 'Play automatic slide show' : 'Pause automatic slide show')
        const ip = pauseBtn.querySelector('.i-pause')
        const ipl = pauseBtn.querySelector('.i-play')
        if (ip) ip.hidden = p
        if (ipl) ipl.hidden = !p
      }
      const tick = () => {
        clearTimeout(heroTimer)
        heroTimer = setTimeout(() => {
          if (!stopped && !held && !document.hidden) show(cur + 1, false)
          tick()
        }, 7000)
      }
      pauseBtn?.addEventListener('click', () => setPaused(!stopped), opts)
      $$('.hero__arrow', hero).forEach(b => b.addEventListener('click', () => { setPaused(true); show(cur + Number(b.dataset.dir), true) }, opts))
      dots.forEach((d, i) => d.addEventListener('click', () => { setPaused(true); show(i, true) }, opts))
      hero.addEventListener('mouseenter', () => { held = true }, opts)
      hero.addEventListener('mouseleave', () => { held = false }, opts)
      hero.addEventListener('focusin', () => { held = true }, opts)
      hero.addEventListener('focusout', () => { held = false }, opts)
      setPaused(stopped)
      show(0, false)
      tick()
    }
  }

  $$('[data-strip]').forEach(b => b.addEventListener('click', () => {
    const t = document.querySelector('.strip__track')
    t?.scrollBy({ left: Number(b.dataset.strip) * t.clientWidth * 0.7 })
  }, opts))
})()
