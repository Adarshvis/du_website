(() => {
  if (typeof window !== 'undefined' && window.__duCleanup) {
    try { window.__duCleanup() } catch {}
  }
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null
  const opts = ac ? { signal: ac.signal } : undefined
  let heroTimer = null
  let liveEl = null
  let langObs = null
  if (typeof window !== 'undefined') {
    window.__duCleanup = () => {
      if (heroTimer) clearTimeout(heroTimer)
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
})()
