(() => {
  if (typeof window !== 'undefined' && window.__duCleanup) {
    try { window.__duCleanup() } catch {}
  }
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null
  const opts = ac ? { signal: ac.signal } : undefined
  let heroTimer = null
  let liveEl = null
  let langObs = null
  let a11yCleanup = null
  if (typeof window !== 'undefined') {
    window.__duCleanup = () => {
      if (heroTimer) clearTimeout(heroTimer)
      a11yCleanup?.()
      langObs?.disconnect()
      liveEl?.remove()
      ac?.abort()
      document.body.style.overflow = ''
    }
  }
  const announce = (msg) => {
    if (!msg) return
    if (!liveEl) {
      liveEl = document.createElement('div')
      liveEl.className = 'sr'
      liveEl.setAttribute('data-du-live', '1')
      liveEl.setAttribute('aria-live', 'polite')
      liveEl.setAttribute('aria-atomic', 'true')
      document.body.appendChild(liveEl)
    }
    liveEl.textContent = ''
    requestAnimationFrame(() => { if (liveEl) liveEl.textContent = msg })
  }

  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const panels = () => $$('[aria-controls^="p-"]')
  const closeAll = () => {
    panels().forEach(b => b.setAttribute('aria-expanded', 'false'))
    $$('.panel').forEach(p => { p.hidden = true })
    document.documentElement.classList.remove('dir-open')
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
      document.documentElement.classList.add('dir-open')
      p.querySelector('input,a,button')?.focus()
    }
  }, opts))

  const menu = document.getElementById('menu')
  let opener = null
  let closeTimer = null
  const syncMenuPanes = (drilled) => {
    if (!menu) return
    const phone = matchMedia('(max-width:767px)').matches
    const homePane = menu.querySelector('.menu__home')
    const panelsPane = menu.querySelector('.menu__panels')
    if (homePane) homePane.inert = phone && !!drilled
    if (panelsPane) panelsPane.inert = phone && !drilled
  }
  const closeMenu = () => {
    if (!menu) return
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }
    menu.classList.remove('is-open')
    $$('.menu-btn').forEach(b => b.setAttribute('aria-expanded', 'false'))
    document.body.style.overflow = ''
    const finish = () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }
      if (!menu.classList.contains('is-open')) {
        menu.hidden = true
        menu.classList.remove('is-drilled')
        syncMenuPanes(false)
      }
      opener?.focus({ preventScroll: true })
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return }
    closeTimer = setTimeout(finish, 280)
  }
  if (menu) {
    // phones: the menu is a silky two-pane push/pop slide. Tapping a section slides cleanly into its links
    const phoneMenu = () => matchMedia('(max-width:767px)').matches
    $$('.menu-btn').forEach(b => b.addEventListener('click', () => {
      opener = b
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }
      closeAll()
      menu.classList.remove('is-drilled')
      syncMenuPanes(false)
      menu.hidden = false
      b.setAttribute('aria-expanded', 'true')
      document.body.style.overflow = 'hidden'
      menu.scrollTop = 0
      const hp = menu.querySelector('.menu__home'), pp = menu.querySelector('.menu__panels')
      if (hp) hp.scrollTop = 0
      if (pp) pp.scrollTop = 0
      void menu.offsetWidth
      requestAnimationFrame(() => menu.classList.add('is-open'))
      ;(phoneMenu() ? menu.querySelector('[data-close="menu"]') : menu.querySelector('[aria-selected=true]'))?.focus({ preventScroll: true })
    }, opts))
    menu.querySelectorAll('.menu__list [role=tab]').forEach(t => t.addEventListener('click', () => {
      if (!phoneMenu()) return
      menu.classList.add('is-drilled')
      syncMenuPanes(true)
      const pp = menu.querySelector('.menu__panels')
      if (pp) pp.scrollTop = 0
      menu.scrollTop = 0
      menu.querySelector('.menu__back')?.focus({ preventScroll: true })
    }, opts))
    menu.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a[href]')) closeMenu()
    }, opts)
    // footer: on phones each link column starts closed and opens on a tap (they stay open without JS)
    if (matchMedia('(max-width:767px)').matches) document.querySelectorAll('[data-footer-col]').forEach(d => { d.open = false })
    menu.querySelector('[data-menu-back]')?.addEventListener('click', () => {
      menu.classList.remove('is-drilled')
      syncMenuPanes(false)
      menu.scrollTop = 0
      menu.querySelector('.menu__list [aria-selected=true]')?.focus({ preventScroll: true })
    }, opts)
    matchMedia('(max-width:767px)').addEventListener('change', () => syncMenuPanes(menu.classList.contains('is-drilled')), opts)
    syncMenuPanes(false)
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
    if (menu && !menu.hidden && menu.classList.contains('is-drilled')) menu.querySelector('[data-menu-back]')?.click()
    else if (menu && !menu.hidden) closeMenu()
    else {
      // focus inside the panel being hidden goes back to the button that opened it (it would be lost otherwise)
      const inPanel = document.activeElement?.closest?.('.panel:not([hidden])')
      closeAll()
      if (inPanel) $$('[aria-controls="' + inPanel.id + '"]').find(x => x.offsetParent)?.focus()
    }
  }, opts)

  // keyboard: a directory / search panel closes once focus moves out of it (and not to its own button),
  // so it never stays open on top of the element that now has focus
  const leaving = (e, box) => e.relatedTarget instanceof Node && !box.contains(e.relatedTarget)
  $$('.panel').forEach(p => p.addEventListener('focusout', e => {
    if (p.hidden || !leaving(e, p) || e.relatedTarget.closest?.('[aria-controls="' + p.id + '"]')) return
    closeAll()
  }, opts))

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
    // phones: the list is a box that scrolls inside (du.css), so nothing is collapsed and there is no "Show more"
    if (mq.matches) { ol.classList.remove('collapsed'); btn.hidden = true; return }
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

  // Menu dropdowns + Colleges/Departments/Important Links panels (29 Nov 2026, same as the mock-up):
  // hover or click; one open at a time; Esc / outside click closes.
  // ONE shared timer per kind (the old per-menu timers let the menu you just left close the one you
  // moved onto). Hover intent: short delay before the first open, instant switching while one is open
  // (the panel stays put, only its content cross-fades), forgiving delay before closing.
  const dds = $$('.dd > button')
  const navEl = document.getElementById('navrow')
  const ctrlOf = (b) => { const c = b.getAttribute('aria-controls'); return c ? document.getElementById(c) : null }
  const openBtn = () => dds.find((b) => b.getAttribute('aria-expanded') === 'true')
  const hoverOk = () => matchMedia('(hover: hover) and (pointer: fine)').matches
  const syncDdMaxH = () => {
    if (!navEl) return
    const h = Math.max(220, Math.floor(innerHeight - navEl.getBoundingClientRect().bottom - 8))
    navEl.style.setProperty('--dd-maxh', h + 'px')
  }
  const fitDd = (b, panel) => {
    syncDdMaxH()
    if (!panel || panel.classList.contains('mega')) return
    const dd = b.closest('.dd')
    if (!dd) return
    dd.classList.remove('is-auto-right')
    if (panel.getBoundingClientRect().right > innerWidth - 8) dd.classList.add('is-auto-right')
  }
  const markSwitch = () => {
    if (!navEl) return
    navEl.classList.add('is-switching')
    requestAnimationFrame(() => requestAnimationFrame(() => navEl.classList.remove('is-switching')))
  }
  const setMegaOpen = () => document.documentElement.classList.toggle('mega-open', !!openBtn()?.parentElement?.classList.contains('dd--mega'))
  const closeDd = (except) => {
    dds.forEach((b) => {
      if (b !== except && b.getAttribute('aria-expanded') === 'true') {
        b.setAttribute('aria-expanded', 'false')
      b.closest('.dd')?.classList.remove('is-auto-right')
        const panel = ctrlOf(b)
        if (panel) panel.hidden = true
      }
    })
    setMegaOpen()
  }
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.panel a, .dd__panel a')) {
      closeAll()
      closeDd()
    }
  }, opts)
  addEventListener('popstate', () => { closeAll(); closeDd() }, opts)

  // directory buttons (logo row) - their panels sit under the purple bar, so the pointer crosses the
  // bar to reach them: a grace period keeps the panel open on the way, and the bar's menus wait longer
  const dirBtns = $$('.dirbtns > button')
  const dirOpenBtn = () => dirBtns.find((b) => b.getAttribute('aria-expanded') === 'true')
  let dirTimer = 0, dirHover = false, dirOpenedAt = 0
  const openDir = (b) => {
    clearTimeout(dirTimer)
    const cur = dirOpenBtn()
    if (cur === b) return
    if (cur) markSwitch()
    closeDd()
    closeAll()
    const id = b.getAttribute('aria-controls')
    const panel = ctrlOf(b)
    if (!id || !panel) return
    $$('[aria-controls="' + id + '"]').forEach((x) => x.setAttribute('aria-expanded', 'true'))
    panel.hidden = false
    syncDdMaxH()
    document.documentElement.classList.add('dir-open')
    dirHover = true
    dirOpenedAt = Date.now()
  }
  const schedDirClose = () => {
    clearTimeout(dirTimer)
    dirTimer = setTimeout(() => { if (dirHover) { closeAll(); dirHover = false } }, 320)
  }
  dirBtns.forEach((b) => {
    b.addEventListener('mouseenter', () => {
      if (!hoverOk()) return
      clearTimeout(dirTimer)
      if (dirOpenBtn() && dirHover) openDir(b)
      else if (!dirOpenBtn()) dirTimer = setTimeout(() => openDir(b), 90)
    }, opts)
    b.addEventListener('mouseleave', () => { if (hoverOk() && (dirHover || !dirOpenBtn())) schedDirClose() }, opts)
    const panel = ctrlOf(b)
    if (panel) {
      panel.addEventListener('mouseenter', () => clearTimeout(dirTimer), opts)
      panel.addEventListener('mouseleave', () => { if (hoverOk() && dirHover) schedDirClose() }, opts)
    }
  })
  // a click right after a hover-open pins the panel instead of closing it
  document.querySelector('.dirbtns')?.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (dirHover && dirOpenBtn() === b) {
      e.stopImmediatePropagation()
      dirHover = false
      if (Date.now() - dirOpenedAt > 600) closeAll()
    } else dirHover = false
  }, ac ? { capture: true, signal: ac.signal } : true)

  let ddTimer = 0, hoverOpenedAt = 0
  const openDd = (b, byHover) => {
    clearTimeout(ddTimer)
    const cur = openBtn()
    if (cur === b) return
    if (cur) markSwitch()
    closeDd(b)
    if (dirOpenBtn()) { clearTimeout(dirTimer); closeAll(); dirHover = false }
    if (byHover) hoverOpenedAt = Date.now()
    b.setAttribute('aria-expanded', 'true')
    const panel = ctrlOf(b)
    if (panel) {
      panel.hidden = false
      panel.scrollTop = 0
      fitDd(b, panel)
    }
    setMegaOpen()
  }
  dds.forEach(b => {
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      clearTimeout(ddTimer)
      if (b.getAttribute('aria-expanded') === 'true' && Date.now() - hoverOpenedAt > 600) closeDd()
      else openDd(b)
    }, opts)
    const li = b.parentElement
    if (!li) return
    li.addEventListener('mouseenter', () => {
      if (!hoverOk()) return
      clearTimeout(ddTimer)
      if (openBtn()) openDd(b, true)
      else ddTimer = setTimeout(() => openDd(b, true), dirHover && dirOpenBtn() ? 420 : 90)
    }, opts)
    li.addEventListener('mouseleave', () => {
      if (!hoverOk()) return
      clearTimeout(ddTimer)
      ddTimer = setTimeout(() => closeDd(), 260)
    }, opts)
  })
  // the gaps between labels belong to the bar: moving along it never closes the open menu
  navEl?.querySelector('.navrow__menus')?.addEventListener('mouseenter', () => { if (openBtn()) clearTimeout(ddTimer) }, opts)
  document.addEventListener('click', (e) => {
    // client-side navigation keeps the header DOM, so following a link must close any open menu
    const link = e.target.closest('a[href]')
    if (link) {
      closeDd()
      if (link.closest('.panel')) closeAll()
      if (menu && !menu.hidden && link.closest('#menu')) closeMenu()
    }
    if (!e.target.closest('.dd')) closeDd()
    if (!e.target.closest('.quick')) setQuick(false)
    if (!e.target.closest('.panel') && !e.target.closest('[aria-controls^="p-"]')) closeAll()
  }, opts)

  // site search bars: trim whitespace; focus input when submitted empty; close open search panel/menu
  $$('form.hsearch, form.search, form.menu__search, form.findbar').forEach((f) => {
    f.addEventListener('submit', (e) => {
      const inp = f.querySelector('input[type="search"], input[name="q"]')
      if (!inp) return
      const v = inp.value.trim()
      if (!v) { e.preventDefault(); inp.focus(); return }
      inp.value = v
      if (f.closest('.panel')) closeAll()
      if (menu && !menu.hidden && f.closest('#menu')) closeMenu()
    }, opts)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = dds.find(b => b.getAttribute('aria-expanded') === 'true')
      const inQuick = !!qm?.contains(document.activeElement)
      closeDd()
      setQuick(false)
      if (open) open.focus()
      else if (inQuick) ql?.focus()
    }
  }, opts)
  // keyboard: a dropdown / Quick links menu closes once focus leaves it, so it never covers the focused element
  dds.forEach((b) => {
    const li = b.parentElement
    li?.addEventListener('focusout', (e) => {
      if (b.getAttribute('aria-expanded') === 'true' && leaving(e, li)) closeDd()
    }, opts)
  })
  const quickEl = ql?.closest('.quick')
  quickEl?.addEventListener('focusout', (e) => {
    if (qm?.classList.contains('open') && leaving(e, quickEl)) setQuick(false)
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
      syncDdMaxH()
    }
    addEventListener('scroll', onScroll, opts ? { ...opts, passive: true } : { passive: true })
    addEventListener('resize', () => {
      const cur = openBtn()
      if (cur) fitDd(cur, ctrlOf(cur))
      else syncDdMaxH()
    }, opts)
    onScroll()
  }

  // Text size controls (A- / A / A+)
  const SIZE_STEPS = [0.85, 0.9, 1, 1.15, 1.3]
  let size = 1
  const setSize = (s, shouldAnnounce) => {
    size = Math.min(1.3, Math.max(0.85, Number(s) || 1))
    document.documentElement.style.setProperty('--root', Math.round(size * 100) + '%')
    document.documentElement.style.setProperty('--ts', String(size))
    $$('.tsize button').forEach((b) => {
      const ds = b.dataset.size
      const active =
        ((ds === 'down' || ds === '0.9') && size < 1) ||
        (ds === '1' && size === 1) ||
        (ds === 'up' && size > 1)
      b.setAttribute('aria-pressed', String(active))
    })
    // the "Adjust Font Sizing" stepper in the Accessibility Adjustments panel shows the same value
    $$('[data-a11y-out="size"]').forEach((o) => { o.textContent = size === 1 ? 'Default' : Math.round(size * 100) + '%' })
    try { localStorage.setItem('du-size', String(size)) } catch {}
    if (shouldAnnounce) announce(`Text size set to ${Math.round(size * 100)} percent`)
    dispatchEvent(new Event('resize'))
  }
  $$('.tsize button').forEach((b) =>
    b.addEventListener('click', () => {
      const ds = b.dataset.size
      let next = 1
      if (ds === 'up') {
        next = SIZE_STEPS.find((x) => x > size + 0.001) ?? SIZE_STEPS[SIZE_STEPS.length - 1]
      } else if (ds === 'down' || ds === '0.9') {
        next = [...SIZE_STEPS].reverse().find((x) => x < size - 0.001) ?? SIZE_STEPS[0]
      } else {
        next = Number(ds) || 1
      }
      setSize(next, true)
    }, opts),
  )
  try {
    const savedSize = Number(localStorage.getItem('du-size'))
    if (savedSize >= 0.85 && savedSize <= 1.3) setSize(savedSize, false)
  } catch {}

  // High contrast toggle (persisted across pages & reloads)
  const hc = document.querySelector('.contrast')
  const setContrast = (on, shouldAnnounce) => {
    document.documentElement.classList.toggle('hc', on)
    if (hc) hc.setAttribute('aria-pressed', String(on))
    $$('[data-a11y="hc"]').forEach((b) => b.setAttribute('aria-checked', String(on)))
    try { localStorage.setItem('du-hc', on ? '1' : '0') } catch {}
    if (shouldAnnounce) announce(on ? 'High contrast enabled' : 'High contrast disabled')
  }
  if (hc) {
    let savedHc = document.documentElement.classList.contains('hc')
    try {
      const raw = localStorage.getItem('du-hc')
      if (raw === '1') savedHc = true
      else if (raw === '0') savedHc = false
    } catch {}
    setContrast(savedHc, false)
    hc.addEventListener('click', () => setContrast(!document.documentElement.classList.contains('hc'), true), opts)
  }

  // Hindi / English switcher (reversible UI & navigation translation)
  const HI_DICT = {
    'Skip to main content': 'मुख्य सामग्री पर जाएं',
    'Home': 'होम',
    'Screen reader access': 'स्क्रीन रीडर एक्सेस',
    'Quick links': 'त्वरित लिंक',
    'Institution of Eminence': 'उत्कृष्ट संस्थान',
    'Colleges': 'महाविद्यालय',
    'Departments': 'विभाग',
    'Important Links': 'महत्वपूर्ण लिंक',
    'Search': 'खोजें',
    'Search du.ac.in': 'du.ac.in में खोजें',
    'Search University of Delhi': 'दिल्ली विश्वविद्यालय में खोजें',
    'Apply now': 'अभी आवेदन करें',
    'Admissions 2026-27': 'प्रवेश 2026-27',
    'Admissions 2026–27': 'प्रवेश 2026–27',
    'About DU': 'डीयू के बारे में',
    'Academics': 'शैक्षणिक',
    'Courses & Syllabi': 'पाठ्यक्रम एवं पाठ्यविवरण',
    'Courses Syllabi': 'पाठ्यक्रम एवं पाठ्यविवरण',
    'Research': 'अनुसंधान',
    'Libraries': 'पुस्तकालय',
    'Amenities': 'सुविधाएं',
    'Alumni': 'पूर्व छात्र',
    'Administration': 'प्रशासन',
    'Campuses': 'परिसर',
    'Tenders': 'निविदाएं',
    'News & Events': 'समाचार एवं कार्यक्रम',
    'Highlights': 'मुख्य आकर्षण',
    'Urgent': 'अत्यावश्यक',
    'Menu': 'मेनू',
    'Close': 'बंद करें',
    'Notifications': 'अधिसूचनाएं',
    'Notices & Notifications': 'सूचनाएं एवं अधिसूचनाएं',
    'Events': 'कार्यक्रम',
    'Upcoming Events': 'आगामी कार्यक्रम',
    'News': 'समाचार',
    'Latest News': 'नवीनतम समाचार',
    'DU in Focus': 'फोकस में डीयू',
    'University at a Glance': 'एक नज़र में विश्वविद्यालय',
    'Find a College': 'महाविद्यालय खोजें',
    'Start your DU journey': 'अपनी डीयू यात्रा शुरू करें',
    'Explore': 'अन्वेषण करें',
    'Campus Life': 'परिसर जीवन',
    'Student Services': 'छात्र सेवाएं',
    'Services': 'सेवाएं',
    'Connect with us': 'हमसे जुड़ें',
    'View all': 'सभी देखें',
    'View all colleges': 'सभी महाविद्यालय देखें',
    'All notices': 'सभी सूचनाएं',
    'All events': 'सभी कार्यक्रम',
    'Read more': 'और पढ़ें',
    'Show more': 'और दिखाएं',
    'University of Delhi': 'दिल्ली विश्वविद्यालय',
    'North Campus': 'उत्तरी परिसर',
    'South Campus': 'दक्षिणी परिसर',
    'Undergraduate': 'स्नातक',
    'Postgraduate': 'स्नातकोत्तर',
    'Courses': 'पाठ्यक्रम',
    'Whole website': 'पूरी वेबसाइट',
    'Academic calendar': 'शैक्षणिक कैलेंडर',
    'Overview': 'अवलोकन',
    'Vision and Mission': 'दृष्टि एवं लक्ष्य',
    'Annual Reports': 'वार्षिक रिपोर्ट',
    'DU Ranking': 'डीयू रैंकिंग',
    'Student Grievance Redressal': 'छात्र शिकायत निवारण',
    'Accessibility Statement': 'सुगम्यता विवरण',
    'Accessibility': 'सुगम्यता',
    'Accessibility options': 'सुगम्यता विकल्प',
    'Sitemap': 'साइटमैप',
    'Help': 'सहायता',
    'Feedback': 'प्रतिक्रिया',
    'Privacy Policy': 'गोपनीयता नीति',
    'Disclaimer': 'अस्वीकरण',
    'Website policies': 'वेबसाइट नीतियां',
    'Back to Home': 'होम पर वापस जाएं',
  }
  const langStore = (typeof window !== 'undefined' && (window.__duLangStore || (window.__duLangStore = { text: new WeakMap(), attr: new WeakMap(), hi: Object.create(null) }))) || { text: new WeakMap(), attr: new WeakMap(), hi: Object.create(null) }
  const origTextMap = langStore.text
  const origAttrMap = langStore.attr
  const hiCache = langStore.hi
  try {
    const rawCache = sessionStorage.getItem('du-hi-cache-v1')
    if (rawCache) Object.assign(hiCache, JSON.parse(rawCache))
  } catch {}
  for (const [k, v] of Object.entries(HI_DICT)) hiCache[k] = v

  const saveHiCache = () => {
    try {
      const entries = Object.entries(hiCache).slice(-1500)
      sessionStorage.setItem('du-hi-cache-v1', JSON.stringify(Object.fromEntries(entries)))
    } catch {}
  }

  const shouldTranslate = (trimmed) =>
    trimmed.length > 0 &&
    trimmed.length <= 1800 &&
    /[A-Za-z]/.test(trimmed) &&
    !/^https?:\/\/\S+$/i.test(trimmed) &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)

  const withWhitespace = (orig, translated) => {
    const m = orig.match(/^(\s*)([\s\S]*?)(\s*)$/)
    return m ? `${m[1]}${translated}${m[3]}` : translated
  }

  let langApplying = false
  let langGen = 0
  let currentLang = 'en'

  const scanAndApplyLang = (lang) => {
    langApplying = true
    const misses = new Set()
    const pendingNodes = []
    const pendingAttrs = []

    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement
          if (!p) return NodeFilter.FILTER_REJECT
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'CODE', 'PRE', 'TEXTAREA'].includes(p.tagName) || p.closest('svg')) return NodeFilter.FILTER_REJECT
          if (p.closest('.lang, [data-du-live]')) return NodeFilter.FILTER_REJECT
          return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
        },
      })
      let curNode
      while ((curNode = walker.nextNode())) {
        if (!origTextMap.has(curNode)) origTextMap.set(curNode, curNode.nodeValue)
        const orig = origTextMap.get(curNode)
        if (lang !== 'hi') {
          if (curNode.nodeValue !== orig) curNode.nodeValue = orig
          continue
        }
        const trimmed = orig.trim()
        if (!shouldTranslate(trimmed)) continue
        const hit = hiCache[trimmed]
        if (hit) {
          const next = withWhitespace(orig, hit)
          if (curNode.nodeValue !== next) curNode.nodeValue = next
        } else {
          misses.add(trimmed)
          pendingNodes.push({ node: curNode, orig, trimmed })
        }
      }

      $$('input[placeholder], [aria-label]').forEach((el) => {
        if (el.closest('.lang, .tsize, [data-du-live]') || el.classList.contains('contrast')) return
        if (!origAttrMap.has(el)) {
          origAttrMap.set(el, {
            placeholder: el.getAttribute('placeholder'),
            ariaLabel: el.getAttribute('aria-label'),
          })
        }
        const saved = origAttrMap.get(el)
        for (const [prop, attrName] of [['placeholder', 'placeholder'], ['ariaLabel', 'aria-label']]) {
          const orig = saved[prop]
          if (orig == null) continue
          if (lang !== 'hi') {
            if (el.getAttribute(attrName) !== orig) el.setAttribute(attrName, orig)
            continue
          }
          const trimmed = orig.trim()
          if (!shouldTranslate(trimmed)) continue
          const hit = hiCache[trimmed]
          if (hit) {
            const next = withWhitespace(orig, hit)
            if (el.getAttribute(attrName) !== next) el.setAttribute(attrName, next)
          } else {
            misses.add(trimmed)
            pendingAttrs.push({ el, attrName, orig, trimmed })
          }
        }
      })
    } finally {
      langApplying = false
    }

    return { misses: [...misses], pendingNodes, pendingAttrs }
  }

  const translatePageAsync = async (gen) => {
    const { misses, pendingNodes, pendingAttrs } = scanAndApplyLang('hi')
    if (!misses.length) {
      dispatchEvent(new Event('resize'))
      return
    }
    const langWrap = document.querySelector('.lang')
    langWrap?.setAttribute('aria-busy', 'true')
    try {
      for (let i = 0; i < misses.length; i += 80) {
        if (gen !== langGen || currentLang !== 'hi') return
        const batch = misses.slice(i, i + 80)
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: 'hi', texts: batch }),
          signal: ac?.signal,
        })
        if (!res.ok) continue
        const data = await res.json()
        const list = Array.isArray(data?.translations) ? data.translations : []
        batch.forEach((src, idx) => {
          const tr = typeof list[idx] === 'string' && list[idx].trim() ? list[idx] : src
          hiCache[src] = tr
        })
      }
      saveHiCache()
      if (gen !== langGen || currentLang !== 'hi') return
      langApplying = true
      try {
        for (const item of pendingNodes) {
          const tr = hiCache[item.trimmed]
          if (tr && item.node.isConnected) item.node.nodeValue = withWhitespace(item.orig, tr)
        }
        for (const item of pendingAttrs) {
          const tr = hiCache[item.trimmed]
          if (tr && item.el.isConnected) item.el.setAttribute(item.attrName, withWhitespace(item.orig, tr))
        }
      } finally {
        langApplying = false
      }
      dispatchEvent(new Event('resize'))
    } catch {
      // Keep fast-dict + English fallback silently if aborted or offline
    } finally {
      langWrap?.removeAttribute('aria-busy')
    }
  }

  const langBtns = $$('[data-du-lang]')
  const setLang = (lang, shouldAnnounce) => {
    const target = lang === 'hi' ? 'hi' : 'en'
    currentLang = target
    const myGen = ++langGen
    document.documentElement.lang = target
    langBtns.forEach((b) => {
      const on = b.dataset.duLang === target
      b.setAttribute('aria-pressed', String(on))
      if (on) b.setAttribute('aria-current', 'true')
      else b.removeAttribute('aria-current')
    })
    if (target === 'hi') {
      translatePageAsync(myGen)
    } else {
      scanAndApplyLang('en')
    }
    try { localStorage.setItem('du-lang', target) } catch {}
    if (shouldAnnounce) announce(target === 'hi' ? 'भाषा हिंदी में बदली गई' : 'Language switched to English')
    dispatchEvent(new Event('resize'))
  }
  if (langBtns.length) {
    let mutTimer = 0
    const mainEl = document.getElementById('main')
    if (mainEl && typeof MutationObserver !== 'undefined') {
      langObs = new MutationObserver(() => {
        if (langApplying || currentLang !== 'hi') return
        clearTimeout(mutTimer)
        mutTimer = setTimeout(() => {
          if (currentLang === 'hi') translatePageAsync(langGen)
        }, 80)
      })
      langObs.observe(mainEl, { childList: true, subtree: true })
    }
    langBtns.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.duLang, true), opts))
    let savedLang = 'en'
    try { if (localStorage.getItem('du-lang') === 'hi') savedLang = 'hi' } catch {}
    if (savedLang === 'hi') setLang('hi', false)
  }

  // highlights marquee: constant reading speed (~50 px/s)
  const hl = document.querySelector('.highlights')
  if (hl) {
    const mqEl = hl.querySelector('.marquee')
    const lists = $$('.marquee__list', hl)
    const btn = hl.querySelector('.marquee__btn')
    if (mqEl && lists.length) {
      const fit = () => {
        lists.forEach(l => {
          l.style.minWidth = ''
          l.querySelectorAll('[data-mq-dup]').forEach(el => el.remove())
        })
        const w = lists[0].scrollWidth
        const box = mqEl.clientWidth
        const reps = w > 0 && w < box ? Math.ceil(box / w) : 1
        if (reps > 1) {
          lists.forEach(l => {
            const orig = Array.from(l.children)
            for (let r = 1; r < reps; r++) {
              orig.forEach(item => {
                const clone = item.cloneNode(true)
                clone.setAttribute('data-mq-dup', '1')
                l.appendChild(clone)
              })
            }
          })
        }
        mqEl.style.setProperty('--mq-dur', (Math.max(w * reps, box) / 50).toFixed(1) + 's')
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
    const matchCollege = (name, rawQ) => {
      const q = norm(rawQ)
      if (!q) return false
      const h = norm(name)
      if (q.split(' ').every((w) => h.includes(w))) return true
      const qc = q.replace(/\s+/g, '')
      return qc.length >= 3 && h.replace(/\s+/g, '').includes(qc)
    }
    const render = () => {
      if (!inp || !out || !status) return
      const q = norm(inp.value)
      out.textContent = ''
      if (!q) { status.textContent = ''; return }
      const hits = list.filter((c) => matchCollege(c.n, q))
      status.textContent = hits.length ? hits.length + (hits.length === 1 ? ' match' : ' matches') + (hits.length > 6 ? ', showing 6' : '') : 'No college matches that name. Try part of the name, or browse all colleges A–Z.'
      hits.slice(0, 6).forEach((c) => {
        const li = document.createElement('li')
        const a = document.createElement('a')
        a.href = c.h
        a.textContent = c.n
        if (/^https?:\/\//i.test(c.h)) {
          a.target = '_blank'; a.rel = 'noopener noreferrer'
          const sr = document.createElement('span')
          sr.className = 'sr'
          sr.textContent = ' (opens external site)'
          a.appendChild(sr)
        }
        li.appendChild(a)
        out.appendChild(li)
      })
    }
    inp?.addEventListener('input', render, opts)
    render()
    fc.querySelector('form')?.addEventListener('submit', (e) => {
      e.preventDefault()
      if (!inp?.value.trim()) { inp?.focus(); return }
      render()
      const a = out?.querySelector('a')
      if (!a) { inp.focus(); return }
      if (a.target === '_blank') window.open(a.href, '_blank', 'noopener,noreferrer')
      else location.assign(a.href)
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
      // starts paused under reduced motion, or with "Stop Animations" on in the Accessibility Adjustments panel
      let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-stop')
      let held = false
      // video slides: only the active one plays, and only while the slide show isn't paused
      const syncVideos = () => sl.forEach((x, i) => {
        const v = x.querySelector('video')
        if (!v) return
        if (i === cur && !stopped) v.play().catch(() => {})
        else v.pause()
      })
      const show = (n, announce) => {
        cur = (n + sl.length) % sl.length
        sl.forEach((x, i) => {
          const on = i === cur
          x.classList.toggle('is-active', on)
          x.setAttribute('aria-hidden', String(!on))
          $$('a,button', x).forEach(y => { y.tabIndex = on ? 0 : -1 })
          if (on) { const im = x.querySelector('img'); if (im && im.loading === 'lazy') im.loading = 'eager' }
          const v = x.querySelector('video')
          if (on && v) v.currentTime = 0
        })
        syncVideos()
        dots.forEach((d, i) => i === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'))
        if (count) count.textContent = String(cur + 1)
        if (live) live.setAttribute('aria-live', announce ? 'polite' : 'off')
      }
      const setPaused = (p) => {
        stopped = p
        syncVideos()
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
          // a video slide stays up until its video ends (or fails to load)
          const v = sl[cur].querySelector('video')
          if (!stopped && (v ? v.ended || v.error : !held && !document.hidden)) show(cur + 1, false)
          tick()
        }, 7000)
      }
      // advance as soon as the active video ends, even under the pointer (the viewer has already waited
      // the whole video; hover-hold is for reading text). Only the pause button keeps it. The next slide
      // then gets its full 7 s.
      sl.forEach((x, i) => x.querySelector('video')?.addEventListener('ended', () => {
        if (i === cur && !stopped) { show(cur + 1, false); tick() }
      }, opts))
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

  // ===== Accessibility Adjustments panel (built in, no third-party script). Markup: DuA11yPanel.tsx; styles: du.css =====
  // Choices are saved as flat JSON in localStorage "du-a11y" and applied as classes / CSS variables on <html>:
  // true → .a11y-<key> · number or #rrggbb → .a11y-<key> + --a11y-<key> · word → .a11y-<key>-<word>.
  // The head script in layout.tsx applies the same mapping before first paint. Font size (du-size) and high contrast
  // (du-hc) keep their own keys, shared with the A− / A / A+ and ◐ buttons in the header.
  {
    const rootEl = document.documentElement
    const a11yPanel = document.getElementById('a11y-panel')
    const a11yBackdrop = document.querySelector('.a11yp-backdrop')
    const KEY_RE = /^[a-z][a-z0-9-]*$/
    // steppers: [min, max, step]; 1 = default
    const STEPS = { zoom: [0.8, 1.5, 0.1], lh: [0.8, 2, 0.1], ls: [0.9, 2, 0.1] }
    // profiles switch on a set of the adjustments below; switching one off removes what it set (unless another
    // active profile sets the same thing)
    const PROFILES = {
      seizure: { stop: true, sat: 'low' },
      vision: { zoom: 1.2, font: true, titles: true, focus: true },
      adhd: { stop: true, mask: true },
      cognitive: { titles: true, links: true, guide: true, stop: true },
      keyboard: { focus: true, stop: true },
      blind: { stop: true, mute: true },
      older: { size: 1.15, font: true, lh: 1.2, cursor: 'black' },
    }
    let a11y = {}
    try {
      const raw = JSON.parse(localStorage.getItem('du-a11y') || '{}')
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) a11y = raw
    } catch {}

    const applyA11y = () => {
      ;[...rootEl.classList].forEach((c) => { if (c.startsWith('a11y-') && c !== 'a11y-hidebtn') rootEl.classList.remove(c) })
      for (let i = rootEl.style.length - 1; i >= 0; i--) {
        const p = rootEl.style[i]
        if (p.startsWith('--a11y-')) rootEl.style.removeProperty(p)
      }
      for (const k of Object.keys(a11y)) {
        if (!KEY_RE.test(k)) continue
        const v = a11y[k]
        if (v === true) rootEl.classList.add('a11y-' + k)
        else if (typeof v === 'number' && isFinite(v)) { rootEl.classList.add('a11y-' + k); rootEl.style.setProperty('--a11y-' + k, String(v)) }
        else if (typeof v === 'string') {
          if (/^#[0-9a-f]{6}$/i.test(v)) { rootEl.classList.add('a11y-' + k); rootEl.style.setProperty('--a11y-' + k, v) }
          else if (/^[a-z]+$/.test(v)) rootEl.classList.add('a11y-' + k + '-' + v)
        }
      }
    }
    const pct = (v) => (Math.abs(v - 1) < 0.001 ? 'Default' : Math.round(v * 100) + '%')
    const valueOf = (k) => (k === 'size' ? size : typeof a11y[k] === 'number' ? a11y[k] : 1)
    const isOn = (k, v) => (k === 'hc' ? rootEl.classList.contains('hc') : v ? a11y[k] === v : a11y[k] === true)
    const visible = (el) => !!el && el.isConnected && el.getClientRects().length > 0
    const textOf = (id) => ((id && document.getElementById(id)?.textContent) || '').trim()
    const labelOf = (b) => textOf(b.getAttribute('aria-labelledby')) || (b.querySelector('.a11yp__lbl')?.textContent || '').trim()
    const groupOf = (b) => textOf(b.closest('[role=group]')?.getAttribute('aria-labelledby'))

    const syncA11y = () => {
      $$('[data-a11y]').forEach((b) => b.setAttribute('aria-checked', String(isOn(b.dataset.a11y, b.dataset.v))))
      $$('[data-a11y-out]').forEach((o) => { o.textContent = pct(valueOf(o.dataset.a11yOut)) })
      $$('[data-a11y-color]').forEach((b) => b.setAttribute('aria-pressed', String(a11y[b.dataset.a11yColor] === b.dataset.v)))
    }
    const saveA11y = () => {
      try {
        if (Object.keys(a11y).length) localStorage.setItem('du-a11y', JSON.stringify(a11y))
        else localStorage.removeItem('du-a11y')
      } catch {}
    }
    const put = (k, v) => {
      if (k === 'size') { setSize(v ?? 1, false); return }
      if (v === undefined || v === false || v === null) delete a11y[k]
      else a11y[k] = v
      if (k === 'contrast' && v) setContrast(false, false) // dark / light contrast replace high contrast
    }
    const commit = () => { applyA11y(); saveA11y(); syncA11y(); runFx() }

    const toggleProfile = (name) => {
      const p = PROFILES[name]
      if (!p) return false
      const on = a11y['p-' + name] !== true
      if (on) {
        a11y['p-' + name] = true
        Object.entries(p).forEach(([k, v]) => put(k, v))
      } else {
        delete a11y['p-' + name]
        Object.keys(p).forEach((k) => {
          const other = Object.keys(PROFILES).find((n) => a11y['p-' + n] === true && k in PROFILES[n])
          put(k, other ? PROFILES[other][k] : undefined)
        })
      }
      commit()
      return on
    }
    const toggle = (k, v) => {
      if (k.startsWith('p-')) return toggleProfile(k.slice(2))
      if (k === 'hc') {
        const on = !rootEl.classList.contains('hc')
        if (on) delete a11y.contrast
        setContrast(on, false)
        commit()
        return on
      }
      const on = !isOn(k, v)
      put(k, on ? v || true : undefined)
      commit()
      return on
    }
    const step = (k, dir) => {
      if (k === 'size') {
        const next = dir > 0
          ? (SIZE_STEPS.find((x) => x > size + 0.001) ?? SIZE_STEPS[SIZE_STEPS.length - 1])
          : ([...SIZE_STEPS].reverse().find((x) => x < size - 0.001) ?? SIZE_STEPS[0])
        setSize(next, false)
        return next
      }
      const r = STEPS[k]
      if (!r) return 1
      const next = Math.min(r[1], Math.max(r[0], Math.round((valueOf(k) + dir * r[2]) * 100) / 100))
      put(k, Math.abs(next - 1) < 0.001 ? undefined : next)
      commit()
      return next
    }

    // reading guide, reading mask and text magnifier follow the pointer (one rAF per frame)
    const fx = {}
    const fxEl = (name) => {
      if (!fx[name]) {
        const d = document.createElement('div')
        d.className = 'a11yx a11y-fx-' + name
        d.setAttribute('aria-hidden', 'true')
        document.body.appendChild(d)
        fx[name] = d
      }
      return fx[name]
    }
    let px = innerWidth / 2
    let py = innerHeight / 2
    let pTarget = null
    let fxRaf = 0
    const drawFx = () => {
      fxRaf = 0
      if (a11y.guide) {
        const g = fxEl('guide')
        g.style.transform = `translate(${Math.round(px - g.offsetWidth / 2)}px,${Math.round(py + 16)}px)`
      }
      if (a11y.mask) {
        const m = fxEl('mask')
        m.style.transform = `translateY(${Math.round(py - m.offsetHeight / 2)}px)`
      }
      if (a11y.magnify) {
        const m = fxEl('mag')
        const t = pTarget?.closest?.('p,li,h1,h2,h3,h4,h5,h6,a,button,label,td,th,dt,dd,figcaption,blockquote,summary,span,strong,em,b,time,small')
        const text = t && !t.closest('.a11yx') ? (t.innerText || t.textContent || '').replace(/\s+/g, ' ').trim() : ''
        if (!text) { m.hidden = true; return }
        const shown = text.length > 280 ? text.slice(0, 280) + '…' : text
        if (m.textContent !== shown) m.textContent = shown
        m.hidden = false
        const w = m.offsetWidth
        const h = m.offsetHeight
        const x = Math.max(8, Math.min(px + 16, innerWidth - w - 8))
        const y = py + 28 + h > innerHeight - 8 ? py - h - 16 : py + 28
        m.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(8, y))}px)`
      }
    }
    addEventListener('pointermove', (e) => {
      if (!(a11y.guide || a11y.mask || a11y.magnify)) return
      px = e.clientX
      py = e.clientY
      pTarget = e.target
      if (!fxRaf) fxRaf = requestAnimationFrame(drawFx)
    }, opts ? { ...opts, passive: true } : { passive: true })
    document.addEventListener('pointerout', (e) => { if (!e.relatedTarget && fx.mag) fx.mag.hidden = true }, opts)

    // mute sounds: mute every audio / video now and whenever one starts playing; unmute only what was muted here
    const mutedHere = new Set()
    document.addEventListener('play', (e) => {
      const m = e.target
      if (!(m instanceof HTMLMediaElement)) return
      if (a11y.mute && !m.muted) { m.muted = true; mutedHere.add(m) }
      if (a11y.stop && m instanceof HTMLVideoElement && m.autoplay) m.pause()
    }, opts ? { ...opts, capture: true } : true)

    // read mode: the text of #main (headings, paragraphs, lists, links, tables) in one plain column
    let reader = null
    const R_KEEP = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'UL', 'OL', 'LI', 'A', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'CAPTION', 'BLOCKQUOTE', 'STRONG', 'EM', 'B', 'I', 'BR', 'DL', 'DT', 'DD', 'FIGCAPTION', 'TIME', 'ABBR', 'CODE', 'KBD', 'MARK', 'PRE', 'SUP', 'SUB'])
    const R_BLOCK = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'UL', 'OL', 'LI', 'TABLE', 'BLOCKQUOTE', 'DL', 'PRE', 'FIGCAPTION'])
    const R_ATTRS = ['href', 'colspan', 'rowspan', 'scope', 'lang', 'dir', 'datetime']
    const R_WRAP = /^(DIV|SECTION|ARTICLE|HEADER|FOOTER|ASIDE|NAV|MAIN|FIGURE|ADDRESS|FIELDSET|DETAILS|SUMMARY|LEGEND|HGROUP)$/
    const readerClean = (node) => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 8) { c.remove(); continue }
        if (c.nodeType !== 1) continue
        readerClean(c)
        const tag = c.tagName
        if (R_KEEP.has(tag)) {
          for (const a of [...c.attributes]) if (!R_ATTRS.includes(a.name)) c.removeAttribute(a.name)
          if (/^\s*javascript:/i.test(c.getAttribute('href') || '')) c.removeAttribute('href')
        } else if (R_WRAP.test(tag)) {
          // a box of inline content becomes a paragraph; a box of blocks is unwrapped
          if (![...c.children].some((x) => R_BLOCK.has(x.tagName)) && c.textContent.trim()) {
            const p = document.createElement('p')
            p.append(...c.childNodes)
            c.replaceWith(p)
          } else c.replaceWith(...c.childNodes)
        } else {
          // other inline wrappers (span, label…) are unwrapped; a space keeps the text of two neighbouring elements apart
          const gap = c.nextSibling?.nodeType === 1 ? [' '] : []
          c.replaceWith(...c.childNodes, ...gap)
        }
      }
    }
    const buildReader = () => {
      const main = document.getElementById('main')
      if (!main) return
      const doc = main.cloneNode(true)
      doc.querySelectorAll('script,style,noscript,template,iframe,video,audio,canvas,svg,img,picture,source,form,input,button,select,textarea,dialog,[aria-hidden="true"],.sr').forEach((e) => e.remove())
      readerClean(doc)
      ;[...doc.querySelectorAll('*')].reverse().forEach((e) => { if (!/^(BR|TD|TH|TR)$/.test(e.tagName) && !e.textContent.trim()) e.remove() })
      reader = document.createElement('div')
      reader.className = 'a11y-reader'
      reader.innerHTML = '<div class="a11y-reader__bar"><div class="a11y-reader__in"><span class="a11y-reader__ttl">Read mode</span>' +
        '<button type="button" data-a11y-open aria-haspopup="dialog" aria-expanded="false" aria-controls="a11y-panel">Accessibility adjustments</button>' +
        '<button type="button" data-a11y-readexit>Exit read mode</button></div></div>'
      const m = document.createElement('main')
      m.className = 'a11y-reader__doc'
      m.tabIndex = -1
      m.append(...doc.childNodes)
      reader.appendChild(m)
      document.body.appendChild(reader)
      scrollTo(0, 0)
    }

    const runFx = () => {
      ;['guide', 'mask', 'mag'].forEach((n) => {
        const want = n === 'mag' ? a11y.magnify : a11y[n]
        if (want) { if (n !== 'mag') fxEl(n) } else if (fx[n]) { fx[n].remove(); delete fx[n] }
      })
      if ((a11y.guide || a11y.mask) && !fxRaf) fxRaf = requestAnimationFrame(drawFx)
      $$('audio,video').forEach((m) => {
        if (a11y.mute && !m.muted) { m.muted = true; mutedHere.add(m) }
        else if (!a11y.mute && mutedHere.has(m)) { m.muted = false; mutedHere.delete(m) }
      })
      if (a11y.stop) {
        document.querySelector('.hero__pause[aria-pressed="false"]')?.click()
        document.querySelector('.highlights:not(.is-paused) .marquee__btn')?.click()
        $$('video').forEach((v) => { if (!v.paused) v.pause() })
      }
      if (a11y.read && !reader) buildReader()
      else if (!a11y.read && reader) { reader.remove(); reader = null }
    }

    // open / close: a modal dialog; focus starts on Close and returns to the button that opened it
    let a11yOpener = null
    const setExpanded = (v) => $$('[aria-controls="a11y-panel"]').forEach((b) => b.setAttribute('aria-expanded', String(v)))
    const fallbackFocus = () =>
      [document.querySelector('.a11y-reader [data-a11y-open]'), document.querySelector('.tools__a11y'), document.querySelector('.a11y-fab'), ...$$('.tools a[href],.tools button')].find(visible) ||
      document.getElementById('main')
    const openA11y = (from) => {
      if (!a11yPanel || !a11yPanel.hidden) return
      a11yOpener = from || null
      closeAll()
      a11yPanel.hidden = false
      if (a11yBackdrop) a11yBackdrop.hidden = false
      setExpanded(true)
      document.body.style.overflow = 'hidden'
      syncA11y()
      a11yPanel.querySelector('.a11yp__close')?.focus()
    }
    const closeA11y = (refocus) => {
      if (!a11yPanel || a11yPanel.hidden) return
      a11yPanel.hidden = true
      if (a11yBackdrop) a11yBackdrop.hidden = true
      setExpanded(false)
      document.body.style.overflow = ''
      if (refocus) (visible(a11yOpener) ? a11yOpener : fallbackFocus())?.focus()
      a11yOpener = null
    }
    const resetA11y = () => {
      a11y = {}
      setSize(1, false)
      setContrast(false, false)
      try { sessionStorage.removeItem('du-a11y-hide') } catch {}
      rootEl.classList.remove('a11y-hidebtn')
      commit()
      announce('All accessibility settings have been reset')
    }
    const hideA11y = () => {
      try { sessionStorage.setItem('du-a11y-hide', '1') } catch {}
      rootEl.classList.add('a11y-hidebtn')
      closeA11y(true)
      announce('The floating accessibility button is hidden until you close this tab. The accessibility button in the header still opens these adjustments.')
    }
    const goLink = (v) => {
      if (!v) { a11yPanel?.querySelector('#a11yp-links')?.focus(); return }
      closeA11y(false)
      if (v.charAt(0) !== '#') { location.assign(v); return }
      if (v === '#hq' && !visible(document.getElementById('hq'))) {
        // below 1181px the header search box is hidden: open the search panel instead (it focuses its own field)
        const b = $$('[aria-controls="p-search"]').find(visible)
        if (b) { b.click(); return }
      }
      let el = v === '#main' && reader ? reader.querySelector('.a11y-reader__doc') : document.querySelector(v)
      if (v === '#navrow' && el) el = $$('a[href],button', el).find(visible) || el
      if (!el) return
      if (!el.matches('a[href],button,input,select,textarea,[tabindex]')) el.setAttribute('tabindex', '-1')
      el.focus()
    }

    document.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null
      const opener = t?.closest('[data-a11y-open]')
      if (opener) { e.preventDefault(); openA11y(opener); return }
      if (t?.closest('[data-a11y-readexit]')) {
        put('read', undefined)
        commit()
        announce('Read mode off')
        ;[document.querySelector('.tools__a11y'), document.getElementById('main')].find(visible)?.focus()
      }
    }, opts)
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && a11yPanel && !a11yPanel.hidden) closeA11y(true) }, opts)
    // keep keyboard focus inside the open dialog
    document.addEventListener('focusin', (e) => {
      if (a11yPanel && !a11yPanel.hidden && e.target instanceof Node && !a11yPanel.contains(e.target)) a11yPanel.querySelector('.a11yp__close')?.focus()
    }, opts)
    a11yBackdrop?.addEventListener('click', () => closeA11y(true), opts)
    a11yPanel?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeA11y(true); return }
      if (e.key !== 'Tab') return
      const f = $$('a[href],button:not([disabled]),input:not([type=hidden]),select,textarea', a11yPanel).filter(visible)
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }, opts)
    a11yPanel?.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? e.target : null
      if (!t) return
      if (t.closest('.a11yp__close')) { closeA11y(true); return }
      if (t.closest('[data-a11y-close]')) { closeA11y(false); return }
      const sw = t.closest('[data-a11y]')
      if (sw) { announce(`${labelOf(sw)} ${toggle(sw.dataset.a11y, sw.dataset.v) ? 'on' : 'off'}`); return }
      const row = t.closest('.a11yp__row')
      if (row) { row.querySelector('[data-a11y]')?.click(); return }
      const st = t.closest('[data-a11y-step]')
      if (st) { announce(`${groupOf(st)} ${pct(step(st.dataset.a11yStep, Number(st.dataset.dir) || 1))}`); return }
      const col = t.closest('[data-a11y-color]')
      if (col) {
        const k = col.dataset.a11yColor
        const same = a11y[k] === col.dataset.v
        put(k, same ? undefined : col.dataset.v)
        commit()
        announce(`${groupOf(col)}: ${same ? 'default' : col.getAttribute('aria-label')}`)
        return
      }
      const cancel = t.closest('[data-a11y-color-reset]')
      if (cancel) { put(cancel.dataset.a11yColorReset, undefined); commit(); announce(`${groupOf(cancel)}: default`); return }
      if (t.closest('[data-a11y-reset]')) { resetA11y(); return }
      if (t.closest('[data-a11y-hide]')) { hideA11y(); return }
      if (t.closest('[data-a11y-go]')) goLink(a11yPanel.querySelector('#a11yp-links')?.value)
    }, opts)
    a11yPanel?.querySelector('.a11yp__dict')?.addEventListener('submit', (e) => {
      const q = e.currentTarget.querySelector('input[type=search]')
      if (!q || !q.value.trim()) { e.preventDefault(); q?.focus() }
    }, opts)
    // the header ◐ button turning high contrast on replaces dark / light contrast
    hc?.addEventListener('click', () => { if (rootEl.classList.contains('hc') && a11y.contrast) { delete a11y.contrast; commit() } }, opts)

    a11yCleanup = () => {
      if (fxRaf) cancelAnimationFrame(fxRaf)
      Object.values(fx).forEach((d) => d.remove())
      reader?.remove()
      if (a11yPanel && !a11yPanel.hidden) {
        a11yPanel.hidden = true
        if (a11yBackdrop) a11yBackdrop.hidden = true
        setExpanded(false)
      }
    }
    applyA11y()
    syncA11y()
    runFx()
  }
})()

/* DU at a glance: numbers count up once, the first time the strip comes into view.
   Only plain numbers animate (1922, 16, 86, 91, 7); "A++" and the "lakh+" suffix are left as they are.
   Skipped for reduced motion / the accessibility panel's "Stop animations". */
;(function () {
  const run = () => {
    const strip = document.querySelector('.stats')
    if (!strip || strip.dataset.counted) return
    strip.dataset.counted = '1'
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-stop')
    if (still || !('IntersectionObserver' in window)) return
    const nums = []
    strip.querySelectorAll('.stats__list b').forEach((b) => {
      const node = [...b.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.textContent))
      if (!node) return
      const m = node.textContent.match(/^(\s*)([\d,]+)(.*)$/s)
      if (!m) return
      const end = +m[2].replace(/,/g, '')
      if (!end) return
      // keep the width steady while counting, so the row does not jump
      b.style.minWidth = b.getBoundingClientRect().width + 'px'
      b.setAttribute('aria-label', b.textContent.trim())
      nums.push({ node, pre: m[1], post: m[3], end, comma: m[2].includes(',') })
      node.textContent = m[1] + '0' + m[3]
    })
    if (!nums.length) return
    const go = () => {
      const t0 = performance.now(), dur = 1600
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3)
        nums.forEach((n) => {
          const v = Math.round(n.end * e)
          n.node.textContent = n.pre + (n.comma ? v.toLocaleString('en-IN') : v) + n.post
        })
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting)) { io.disconnect(); go() }
    }, { threshold: 0.35 })
    io.observe(strip)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run)
  else run()
  // client-side navigation back to the home page renders a fresh strip
  new MutationObserver(() => { const s = document.querySelector('.stats'); if (s && !s.dataset.counted) run() }).observe(document.documentElement, { childList: true, subtree: true })
})()

/* Spotlight card: arrow & dots switch stories reliably; auto-advances every 7s until interacted. */
;(function () {
  const prevCleanup = typeof window !== 'undefined' ? window.__duCleanup : null
  const rspotAc = typeof AbortController !== 'undefined' ? new AbortController() : null
  const rspotOpts = rspotAc ? { signal: rspotAc.signal } : undefined
  if (typeof window !== 'undefined') {
    window.__duCleanup = () => {
      prevCleanup?.()
      rspotAc?.abort()
    }
  }
  const show = (card, n) => {
    const slides = [...card.querySelectorAll('.rspot__slide')]
    const dots = [...card.querySelectorAll('[data-rspot-dot]')]
    if (slides.length < 2) return
    const curIdx = Math.max(0, slides.findIndex((s) => s.classList.contains('is-active')))
    const nextIdx = (typeof n === 'number' ? n : curIdx + 1 + slides.length) % slides.length
    const target = ((nextIdx % slides.length) + slides.length) % slides.length
    slides.forEach((s, i) => {
      s.classList.toggle('is-active', i === target)
      if (i === target) s.removeAttribute('aria-hidden')
      else s.setAttribute('aria-hidden', 'true')
    })
    dots.forEach((d, i) => {
      if (i === target) d.setAttribute('aria-current', 'true')
      else d.removeAttribute('aria-current')
    })
  }
  const stopCard = (card) => {
    const tid = Number(card?.dataset?.rspotTimer || 0)
    if (tid) { clearInterval(tid); delete card.dataset.rspotTimer }
  }
  document.addEventListener('click', (e) => {
    const next = e.target.closest?.('[data-rspot-next]')
    if (next) {
      e.preventDefault(); e.stopPropagation()
      const card = next.closest('[data-rspot]')
      if (card) { stopCard(card); show(card) }
      return
    }
    const dot = e.target.closest?.('[data-rspot-dot]')
    if (dot) {
      e.preventDefault(); e.stopPropagation()
      const card = dot.closest('[data-rspot]')
      if (card) { stopCard(card); show(card, +dot.dataset.rspotDot) }
    }
  }, rspotOpts)
  const wire = (card) => {
    if (card.dataset.wired) return
    card.dataset.wired = '1'
    const slides = card.querySelectorAll('.rspot__slide')
    if (slides.length < 2) return
    const stop = () => stopCard(card)
    card.addEventListener('focusin', stop, rspotOpts)
    card.addEventListener('mouseenter', stop, rspotOpts)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-stop')
    if (!still) {
      const tid = setInterval(() => show(card), 7000)
      card.dataset.rspotTimer = String(tid)
      rspotAc?.signal?.addEventListener('abort', () => clearInterval(tid), { once: true })
    }
  }
  const run = () => document.querySelectorAll('[data-rspot]').forEach(wire)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, rspotOpts)
  else run()
  const mo = new MutationObserver(run)
  mo.observe(document.documentElement, { childList: true, subtree: true })
  rspotAc?.signal?.addEventListener('abort', () => mo.disconnect(), { once: true })
})()

/* Lazy-load official Facebook Page Plugin & X widgets only when .social scrolls into view */
;(function () {
  const loadScript = (id, src, onload) => {
    const existing = document.getElementById(id)
    if (existing) {
      onload?.()
      if (onload) existing.addEventListener('load', onload, { once: true })
      return
    }
    const s = document.createElement('script')
    s.id = id; s.async = true; s.defer = true; s.crossOrigin = 'anonymous'; s.src = src
    if (onload) s.onload = onload
    document.body.appendChild(s)
  }
  const activate = (container) => {
    if (container.querySelector('[data-social-embed="facebook"]')) {
      loadScript('du-fb-sdk', 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v21.0', () => {
        if (window.FB && window.FB.XFBML) window.FB.XFBML.parse(container)
      })
    }
    if (container.querySelector('[data-social-embed="x"]')) {
      loadScript('du-x-widgets', 'https://platform.x.com/widgets.js', () => {
        if (window.twttr && window.twttr.widgets) window.twttr.widgets.load(container)
      })
    }
  }
  const wire = (section) => {
    if (section.dataset.socialWired) return
    section.dataset.socialWired = '1'
    if (!section.querySelector('[data-social-embed]')) return
    if (!('IntersectionObserver' in window)) { activate(section); return }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); activate(section) }
    }, { rootMargin: '200px 0px' })
    io.observe(section)
  }
  const run = () => document.querySelectorAll('.social').forEach(wire)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run)
  else run()
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true })
})()

/* Clicking the header DU logo always lands at the exact top (y = 0), even across Next.js App Router navigations
   where Next.js otherwise scrolls to the <main> page segment below the layout header. */
;(function () {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.logo, .navrow__emblem')
    if (!a) return
    const href = a.getAttribute('href')
    if (href !== '/' && href !== '/home') return
    if (location.pathname === '/' || location.pathname === '/home') {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      try { sessionStorage.setItem('du-top', '1') } catch {}
    }
  })
  const snapTop = () => {
    try {
      if (!sessionStorage.getItem('du-top')) return
      sessionStorage.removeItem('du-top')
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    } catch {}
  }
  new MutationObserver(snapTop).observe(document.documentElement, { childList: true, subtree: true })

  // Scroll-in reveals across home sections (Points of Pride 3D turn + shimmer, stats, cards, CPC, Admissions)
  const revealTargets = [...document.querySelectorAll('.pride, .stats.royal, .aud, .grid4:has(.svc), .cpc, .adm-cta, .explore, .mosaic')]
  if (revealTargets.length) {
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          e.target.removeAttribute('data-anim')
          io.unobserve(e.target)
        })
      }, { threshold: 0.01, rootMargin: '0px 0px -40px 0px' })
      revealTargets.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
          el.classList.add('is-in')
        } else {
          el.setAttribute('data-anim', 'ready')
          io.observe(el)
        }
      })
    } else {
      revealTargets.forEach((el) => el.classList.add('is-in'))
    }
  }
})()
