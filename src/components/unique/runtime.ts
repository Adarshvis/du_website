/* ==========================================================================
   Template 4 runtime — a port of proto-ox/assets/js/main.js (+ pages/utility.js)
   that can be initialised per route and torn down again, so every behaviour keeps
   working after Next.js client-side navigation (and in React Strict Mode).

     initHeader()      header panels, mega-menu drill-down, sticky header (once)
     initPage(root)    accordions, tabs, carousels, drop-downs, disclosure, reveal,
                       lightbox, feedback, video play, chips, demo form validation, year
   Both return a cleanup function. Markup contracts: proto-ox/DESIGN.md §7.
   ========================================================================== */
/* eslint-disable @typescript-eslint/no-explicit-any */

type Cleanup = () => void

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector(sel) as T | null
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll(sel)) as T[]
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function afterTransition(el: HTMLElement, prop: string | null, cb: () => void) {
  if (reduceMotion()) {
    cb()
    return
  }
  let done = false
  const finish = (e?: TransitionEvent) => {
    if (e && (e.target !== el || (prop && e.propertyName !== prop))) return
    if (done) return
    done = true
    el.removeEventListener('transitionend', finish as any)
    cb()
  }
  el.addEventListener('transitionend', finish as any)
  setTimeout(() => finish(), 600)
}

/** Small helper collecting listeners / disposers. */
function bag() {
  const fns: Cleanup[] = []
  return {
    on(el: EventTarget, type: string, fn: any, opts?: AddEventListenerOptions | boolean) {
      el.addEventListener(type, fn, opts)
      fns.push(() => el.removeEventListener(type, fn, opts))
    },
    add(fn: Cleanup) {
      fns.push(fn)
    },
    run() {
      while (fns.length) {
        try {
          fns.pop()!()
        } catch {
          /* ignore */
        }
      }
    },
  }
}

/* ------------------------------------------------------------------------
   1. Header: panels (menu + search), mega-menu drill-down, sticky
   ------------------------------------------------------------------------ */
export type HeaderController = { cleanup: Cleanup; closePanels: () => void; refresh: () => void }

export function initHeader(): HeaderController {
  const root = document.documentElement
  const header = $('.c-header')
  const b = bag()
  const noop = { cleanup: () => b.run(), closePanels: () => {}, refresh: () => {} }
  if (!header) return noop

  const setHeaderBottom = () => {
    const bar = $('.c-header__bar', header) || header
    root.style.setProperty('--header-bottom', Math.max(0, Math.round(bar.getBoundingClientRect().bottom)) + 'px')
  }

  const toggles = $$<HTMLButtonElement>('[data-panel-toggle]', header)
  const panels = toggles.map((t) => document.getElementById(t.getAttribute('aria-controls') || '')).filter(Boolean) as HTMLElement[]
  panels.forEach((p) => {
    p.inert = true
  })
  let openPanel: HTMLElement | null = null

  const resetMegamenu = (panel: HTMLElement) => {
    const nav = $('[data-megamenu]', panel) as any
    if (!nav) return
    $$('.c-megamenu__level', nav).forEach((l) => l.classList.remove('is-active', 'is-behind', 'is-leaving'))
    nav.style.height = ''
    nav.scrollTop = 0
    nav._stack = []
  }

  const close = (returnFocus = true) => {
    if (!openPanel) return
    const panel = openPanel
    const toggle = toggles.find((t) => t.getAttribute('aria-controls') === panel.id)
    panel.classList.remove('is-open')
    panel.inert = true
    toggle?.setAttribute('aria-expanded', 'false')
    header.classList.remove('is-open')
    root.classList.remove('is-locked')
    openPanel = null
    afterTransition(panel, 'height', () => resetMegamenu(panel))
    if (returnFocus && toggle && panel.contains(document.activeElement)) toggle.focus()
  }

  const open = (panel: HTMLElement, toggle: HTMLElement) => {
    if (openPanel && openPanel !== panel) close(false)
    header.classList.remove('is-hidden')
    if (header.getBoundingClientRect().bottom < 0 || (!header.classList.contains('is-pinned') && window.scrollY > header.offsetHeight)) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    setHeaderBottom()
    const scroller = $('.c-panel__scroll', panel)
    if (scroller) scroller.scrollTop = 0
    const nav = $('[data-megamenu]', panel)
    if (nav) nav.scrollTop = 0
    panel.inert = false
    panel.classList.add('is-open')
    toggle.setAttribute('aria-expanded', 'true')
    header.classList.add('is-open')
    root.classList.add('is-locked')
    openPanel = panel
    const first = (panel.querySelector('[data-autofocus]') || panel.querySelector(FOCUSABLE)) as HTMLElement | null
    if (first) setTimeout(() => first.focus({ preventScroll: true }), reduceMotion() ? 0 : 120)
  }

  toggles.forEach((toggle) => {
    toggle.setAttribute('aria-expanded', 'false')
    b.on(toggle, 'click', () => {
      const panel = document.getElementById(toggle.getAttribute('aria-controls') || '')
      if (!panel) return
      if (openPanel === panel) close()
      else open(panel, toggle)
    })
  })

  b.on(document, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && openPanel) close()
  })
  b.on(header, 'focusout', (e: FocusEvent) => {
    if (openPanel && e.relatedTarget && !header.contains(e.relatedTarget as Node)) close(false)
  })
  // Following a link inside a panel (client-side navigation) closes it.
  b.on(header, 'click', (e: MouseEvent) => {
    const a = (e.target as Element).closest('a[href]')
    if (a && openPanel && openPanel.contains(a)) setTimeout(() => close(false), 0)
  })

  // Mega-menu drill-down
  const desktopMq = window.matchMedia('(min-width: 1280px)')
  const mmNavs: any[] = []
  $$('[data-megamenu]', header).forEach((navEl) => {
    const nav = navEl as any
    nav._stack = []
    mmNavs.push(nav)
    const levelOf = (id: string) => document.getElementById(id) as HTMLElement
    const measureLevel = (level: HTMLElement) => Math.max(level.offsetHeight, level.scrollHeight)
    const sizeTo = (level: HTMLElement | null) => {
      if (desktopMq.matches || !level || level.classList.contains('c-megamenu__level--root')) {
        nav.style.height = ''
        return
      }
      nav.style.height = measureLevel(level) + 'px'
    }
    nav._sync = () => {
      const top = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : ($('.c-megamenu__level--root', nav) as HTMLElement)
      sizeTo(top)
    }
    if ('ResizeObserver' in window) {
      const levelRo = new ResizeObserver(() => {
        if (!desktopMq.matches && nav._stack.length) nav._sync()
      })
      $$('.c-megamenu__level', nav).forEach((lvl) => levelRo.observe(lvl))
      b.add(() => levelRo.disconnect())
    }
    b.on(nav, 'click', (e: MouseEvent) => {
      const t = e.target as Element
      const opener = t.closest('[data-mm-open]') as HTMLElement | null
      const back = t.closest('[data-mm-back]')
      if (opener) {
        e.preventDefault()
        const current = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : ($('.c-megamenu__level--root', nav) as HTMLElement)
        const target = levelOf(opener.getAttribute('data-mm-open') || '')
        if (!target) return
        const fromH = nav.offsetHeight
        target.classList.remove('is-leaving', 'is-behind')
        current.classList.add('is-behind')
        current.classList.remove('is-active', 'is-leaving')
        target.classList.add('is-active')
        nav._stack.push({ id: target.id, opener })
        if (!desktopMq.matches) {
          nav.style.height = fromH + 'px'
          void nav.offsetHeight
          sizeTo(target)
        } else {
          nav.style.height = ''
        }
        const backBtn = $('[data-mm-back]', target)
        if (backBtn) setTimeout(() => backBtn.focus({ preventScroll: true }), reduceMotion() ? 0 : 60)
        nav.scrollTo({ top: 0 })
        const scroller = nav.closest('.c-panel__scroll')
        scroller?.scrollTo({ top: 0 })
      } else if (back) {
        e.preventDefault()
        const entry = nav._stack.pop()
        if (!entry) return
        const closing = levelOf(entry.id)
        closing.classList.add('is-leaving')
        closing.classList.remove('is-active')
        afterTransition(closing, 'transform', () => closing.classList.remove('is-leaving'))
        const prev = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : ($('.c-megamenu__level--root', nav) as HTMLElement)
        prev.classList.remove('is-behind', 'is-leaving')
        if (!prev.classList.contains('c-megamenu__level--root')) prev.classList.add('is-active')
        if (desktopMq.matches) {
          nav.style.height = ''
        } else if (prev.classList.contains('c-megamenu__level--root')) {
          nav.style.height = measureLevel($('.c-megamenu__level--root', nav) as HTMLElement) + 'px'
          afterTransition(nav, 'height', () => {
            if (!nav._stack.length) nav.style.height = ''
          })
        } else sizeTo(prev)
        nav.scrollTo({ top: 0 })
        const scroller = nav.closest('.c-panel__scroll')
        scroller?.scrollTo({ top: 0 })
        entry.opener?.focus({ preventScroll: true })
      }
    })
  })

  // Sticky / pinned header (opt-in: data-sticky)
  let spacer: HTMLElement | null = null
  const unpin = () => {
    header.classList.remove('is-pinned', 'is-hidden')
    spacer?.remove()
    spacer = null
  }
  if (header.hasAttribute('data-sticky')) {
    let lastY = window.scrollY
    let ticking = false
    const onScroll = () => {
      ticking = false
      if (openPanel) return
      const y = window.scrollY
      const h = header.offsetHeight
      if (y > h * 2) {
        if (!header.classList.contains('is-pinned')) {
          header.classList.add('is-pinned')
          const overlay = header.classList.contains('c-header--overlay') || Boolean(document.querySelector('#main-content .c-hero'))
          if (!overlay) {
            spacer = document.createElement('div')
            spacer.style.height = h + 'px'
            header.after(spacer)
          }
        }
        header.classList.toggle('is-hidden', y > lastY && y - lastY > 4)
      } else if (y <= 0 || y < h) {
        unpin()
      }
      if (Math.abs(y - lastY) > 4) lastY = y
    }
    b.on(
      window,
      'scroll',
      () => {
        if (!ticking) {
          ticking = true
          requestAnimationFrame(onScroll)
        }
      },
      { passive: true },
    )
    b.add(unpin)
  }

  const onResize = () => {
    setHeaderBottom()
    mmNavs.forEach((n) => n._sync?.())
  }
  setHeaderBottom()
  b.on(window, 'resize', onResize)
  const barEl = $('.c-header__bar', header) || header
  if ('ResizeObserver' in window) {
    const barRo = new ResizeObserver(() => setHeaderBottom())
    barRo.observe(barEl)
    b.add(() => barRo.disconnect())
  }
  b.add(() => {
    close(false)
    root.classList.remove('is-locked')
  })

  return {
    cleanup: () => b.run(),
    closePanels: () => close(false),
    refresh: () => {
      if (window.scrollY < header.offsetHeight) unpin()
      setHeaderBottom()
    },
  }
}

/* ------------------------------------------------------------------------
   2–10. Page behaviours
   ------------------------------------------------------------------------ */
export function initPage(scope: ParentNode = document): Cleanup {
  const b = bag()

  /* 2. Accordion — [data-accordion] (+ data-accordion-single) */
  const setPanel = (trigger: HTMLElement, expand: boolean, animate = true) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls') || '')
    if (!panel || (trigger.getAttribute('aria-expanded') === 'true') === expand) return
    trigger.setAttribute('aria-expanded', String(expand))
    if (!animate || reduceMotion()) {
      panel.hidden = !expand
      panel.style.height = ''
      return
    }
    if (expand) {
      panel.hidden = false
      const h = panel.scrollHeight
      panel.style.height = '0px'
      void panel.offsetHeight
      panel.style.height = h + 'px'
      afterTransition(panel, 'height', () => {
        panel.style.height = ''
      })
    } else {
      panel.style.height = panel.scrollHeight + 'px'
      void panel.offsetHeight
      panel.style.height = '0px'
      afterTransition(panel, 'height', () => {
        panel.hidden = true
        panel.style.height = ''
      })
    }
  }
  const syncExpandAll = (acc: HTMLElement) => {
    const box = $<HTMLInputElement>(`[data-accordion-expand-all="${acc.id}"]`, scope)
    if (box) box.checked = $$('.c-accordion__trigger', acc).every((t) => t.getAttribute('aria-expanded') === 'true')
  }
  $$('[data-accordion]', scope).forEach((acc) => {
    const triggers = $$('.c-accordion__trigger', acc)
    triggers.forEach((t) => {
      const panel = document.getElementById(t.getAttribute('aria-controls') || '')
      if (panel) panel.hidden = t.getAttribute('aria-expanded') !== 'true'
      b.on(t, 'click', () => {
        const expand = t.getAttribute('aria-expanded') !== 'true'
        if (expand && acc.hasAttribute('data-accordion-single')) triggers.forEach((o) => o !== t && setPanel(o, false))
        setPanel(t, expand)
        syncExpandAll(acc)
      })
    })
    acc.classList.add('is-ready')
    if (location.hash) {
      const target = acc.querySelector(location.hash.replace(/[^#\w-]/g, ''))
      const t = target && triggers.find((x) => x.getAttribute('aria-controls') === target.id)
      if (t) setPanel(t, true, false)
    }
    syncExpandAll(acc)
  })
  $$<HTMLInputElement>('[data-accordion-expand-all]', scope).forEach((box) => {
    b.on(box, 'change', () => {
      const acc = document.getElementById(box.getAttribute('data-accordion-expand-all') || '')
      if (acc) $$('.c-accordion__trigger', acc).forEach((t) => setPanel(t, box.checked))
    })
  })

  /* 3. Tabs — [data-tabs] */
  $$('[data-tabs]', scope).forEach((tabsEl) => {
    const tabs = $$('[role="tab"]', tabsEl).filter((t) => t.closest('[data-tabs]') === tabsEl)
    const select = (tab: HTMLElement, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        const p = document.getElementById(t.getAttribute('aria-controls') || '')
        if (p) {
          p.hidden = !on
          if (on) {
            p.classList.remove('is-entering')
            void p.offsetWidth
            p.classList.add('is-entering')
          }
        }
      })
      if (focus) tab.focus()
    }
    tabs.forEach((tab, i) => {
      b.on(tab, 'click', () => select(tab))
      b.on(tab, 'keydown', (e: KeyboardEvent) => {
        const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }
        if (!(e.key in map)) return
        e.preventDefault()
        select(tabs[(map[e.key] + tabs.length) % tabs.length], true)
      })
    })
    if (tabs.length) select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0])
    tabsEl.classList.add('is-ready')
  })

  /* 3b. Expandable & searchable link directories — [data-link-directory] */
  $$('[data-link-directory]', scope).forEach((dir) => {
    const list = $('[data-list-items]', dir)
    if (!list) return
    const items = Array.from(list.children) as HTMLElement[]
    const limit = Number(dir.getAttribute('data-initial-count')) || 0
    const search = $<HTMLInputElement>('[data-list-filter]', dir)
    const toggle = $<HTMLButtonElement>('[data-list-expand]', dir)
    const status = $('[data-list-status]', dir)
    const moreText = dir.getAttribute('data-label-more') || 'View more'
    const lessText = dir.getAttribute('data-label-less') || 'Show less'
    let expanded = false

    const setToggleLabel = (isExpanded: boolean, remaining: number) => {
      if (!toggle) return
      toggle.setAttribute('aria-expanded', String(isExpanded))
      const textNode = Array.from(toggle.childNodes).find((n) => n.nodeType === Node.TEXT_NODE)
      const label = isExpanded ? `${lessText} ` : `${moreText} (${remaining} more) `
      if (textNode) textNode.textContent = label
      else toggle.prepend(label)
      const icon = $('.c-icon', toggle)
      if (icon) icon.style.transform = isExpanded ? 'rotate(180deg)' : ''
    }

    const sync = () => {
      const q = (search?.value || '').trim().toLowerCase()
      const filtering = q.length > 0
      let visible = 0
      items.forEach((li, i) => {
        const show = filtering
          ? (li.textContent || '').toLowerCase().includes(q)
          : expanded || !limit || i < limit
        li.hidden = !show
        if (show) visible += 1
      })
      if (toggle) {
        const showBtn = !filtering && limit > 0 && items.length > limit
        toggle.hidden = !showBtn
        if (showBtn) setToggleLabel(expanded, items.length - limit)
      }
      if (status) {
        status.textContent = filtering
          ? visible > 0
            ? `Matching ${visible} of ${items.length}`
            : `No matches in ${items.length} items`
          : limit > 0 && items.length > limit
            ? `Showing ${visible} of ${items.length}`
            : `${items.length} items`
      }
    }

    if (toggle) {
      b.on(toggle, 'click', () => {
        expanded = !expanded
        sync()
      })
    }
    if (search) b.on(search, 'input', sync)
    sync()
  })

  /* 4. Carousel — [data-carousel] */
  $$('[data-carousel]', scope).forEach((car) => {
    const viewport = $('.c-carousel__viewport', car)
    const track = $('.c-carousel__track', car)
    if (!viewport || !track) return
    const slides = Array.from(track.children) as HTMLElement[]
    if (!slides.length) return
    const prev = $<HTMLButtonElement>('[data-carousel-prev]', car)
    const next = $<HTMLButtonElement>('[data-carousel-next]', car)
    const dotsWrap = $('.c-carousel__dots', car)
    const status = document.createElement('p')
    status.className = 'u-sr-only'
    status.setAttribute('aria-live', 'polite')
    car.appendChild(status)
    b.add(() => status.remove())
    let page = 0
    let per = 1
    let pages = 1
    let offset = 0
    let timer: ReturnType<typeof setInterval> | null = null

    slides.forEach((s, i) => {
      s.setAttribute('role', 'group')
      s.setAttribute('aria-roledescription', 'slide')
      s.setAttribute('aria-label', `${i + 1} of ${slides.length}`)
    })
    const startIndex = (p: number) => Math.max(0, Math.min(p * per, slides.length - per))
    const update = (announce = true) => {
      const idx = startIndex(page)
      offset = slides[idx].offsetLeft - slides[0].offsetLeft
      track.style.transform = `translateX(${-offset}px)`
      slides.forEach((s, i) => {
        const active = i >= idx && i < idx + per
        s.classList.toggle('is-active', active)
        s.setAttribute('aria-hidden', String(!active))
        $$(FOCUSABLE, s).forEach((el) => {
          if (active) el.removeAttribute('tabindex')
          else el.setAttribute('tabindex', '-1')
        })
      })
      if (prev) prev.disabled = page === 0
      if (next) next.disabled = page >= pages - 1
      $$('.c-carousel__dot', dotsWrap || car).forEach((d, i) => {
        d.setAttribute('aria-selected', String(i === page))
        d.tabIndex = i === page ? 0 : -1
      })
      if (announce) status.textContent = `Showing slides ${idx + 1} to ${Math.min(idx + per, slides.length)} of ${slides.length}`
    }
    const go = (p: number) => {
      page = Math.max(0, Math.min(pages - 1, p))
      update()
    }
    const buildDots = () => {
      if (!dotsWrap) return
      dotsWrap.innerHTML = ''
      dotsWrap.setAttribute('role', 'tablist')
      dotsWrap.setAttribute('aria-label', 'Select a slide to show')
      for (let i = 0; i < pages; i++) {
        const d = document.createElement('button')
        d.type = 'button'
        d.className = 'c-carousel__dot'
        d.setAttribute('role', 'tab')
        d.setAttribute('aria-label', `Go to page ${i + 1}`)
        d.addEventListener('click', () => go(i))
        dotsWrap.appendChild(d)
      }
    }
    const measure = () => {
      const media = $('.c-carousel__media', car)
      if (media) car.style.setProperty('--clip-offset', (media.offsetHeight * 0.06).toFixed(2) + 'px')
      const newPer = parseInt(getComputedStyle(car).getPropertyValue('--per'), 10) || 1
      const newPages = Math.max(1, Math.ceil(slides.length / newPer))
      if (newPer !== per || newPages !== pages || !dotsWrap?.children.length) {
        per = newPer
        pages = newPages
        page = Math.min(page, pages - 1)
        buildDots()
      }
      update(false)
    }
    if (prev) b.on(prev, 'click', () => go(page - 1))
    if (next) b.on(next, 'click', () => go(page + 1))
    b.on(car, 'keydown', (e: KeyboardEvent) => {
      if ((e.target as Element).closest('input, textarea')) return
      if (e.key === 'ArrowRight') go(page + 1)
      else if (e.key === 'ArrowLeft') go(page - 1)
    })

    let startX = 0
    let startY = 0
    let dx = 0
    let dragging = false
    let moved = false
    b.on(viewport, 'pointerdown', (e: PointerEvent) => {
      if (e.button !== 0) return
      startX = e.clientX
      startY = e.clientY
      dx = 0
      dragging = true
      moved = false
    })
    b.on(viewport, 'pointermove', (e: PointerEvent) => {
      if (!dragging) return
      dx = e.clientX - startX
      if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
        moved = true
        car.classList.add('is-dragging')
        viewport.setPointerCapture(e.pointerId)
      }
      if (moved) track.style.transform = `translateX(${-offset + dx}px)`
    })
    const endDrag = () => {
      if (!dragging) return
      dragging = false
      car.classList.remove('is-dragging')
      if (moved) {
        if (dx < -50) go(page + 1)
        else if (dx > 50) go(page - 1)
        else update(false)
      }
    }
    b.on(viewport, 'pointerup', endDrag)
    b.on(viewport, 'pointercancel', endDrag)
    b.on(
      viewport,
      'click',
      (e: MouseEvent) => {
        if (moved) {
          e.preventDefault()
          e.stopPropagation()
          moved = false
        }
      },
      true,
    )
    b.on(viewport, 'dragstart', (e: Event) => e.preventDefault())

    const delay = parseInt(car.getAttribute('data-carousel-autoplay') || '', 10)
    if (delay && !reduceMotion()) {
      const stop = () => {
        if (timer) clearInterval(timer)
        timer = null
      }
      const play = () => {
        stop()
        timer = setInterval(() => go(page >= pages - 1 ? 0 : page + 1), delay)
      }
      b.on(car, 'mouseenter', stop)
      b.on(car, 'mouseleave', play)
      b.on(car, 'focusin', stop)
      b.on(car, 'focusout', play)
      play()
      b.add(stop)
    }
    const ro = new ResizeObserver(() => measure())
    ro.observe(viewport)
    b.add(() => ro.disconnect())
    measure()
  })

  /* 5. Filter drop-downs — [data-dropdown] */
  const dropdowns = $$('[data-dropdown]', scope)
  const closeDropdown = (dd: HTMLElement) => {
    $('.c-dropdown__trigger', dd)?.setAttribute('aria-expanded', 'false')
    const p = $('.c-dropdown__panel', dd) as HTMLElement | null
    if (p) {
      p.classList.remove('is-open', 'is-align-end', 'is-above')
      p.style.maxHeight = ''
    }
  }
  const fitDropdown = (dd: HTMLElement, trigger: HTMLElement, panel: HTMLElement) => {
    panel.classList.remove('is-align-end', 'is-above')
    panel.style.maxHeight = ''
    const tRect = trigger.getBoundingClientRect()
    const pRect = panel.getBoundingClientRect()
    if (pRect.right > window.innerWidth - 16 && tRect.right - pRect.width >= 16) {
      panel.classList.add('is-align-end')
    }
    const below = window.innerHeight - tRect.bottom - 16
    const above = tRect.top - 16
    if (below < 220 && above > below) {
      panel.classList.add('is-above')
      panel.style.maxHeight = Math.max(140, Math.min(352, above)) + 'px'
    } else if (below > 0 && below < 352) {
      panel.style.maxHeight = Math.max(140, below) + 'px'
    }
  }
  dropdowns.forEach((dd) => {
    const trigger = $('.c-dropdown__trigger', dd)
    const panel = $('.c-dropdown__panel', dd)
    const count = $('.c-dropdown__count', dd)
    if (!trigger || !panel) return
    trigger.setAttribute('aria-expanded', 'false')
    b.on(trigger, 'click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true'
      dropdowns.forEach((o) => o !== dd && closeDropdown(o))
      trigger.setAttribute('aria-expanded', String(!isOpen))
      if (!isOpen) {
        panel.classList.add('is-open')
        fitDropdown(dd, trigger, panel)
        ;(panel.querySelector(FOCUSABLE) as HTMLElement | null)?.focus()
      } else {
        closeDropdown(dd)
      }
    })
    const recount = () => {
      if (count) {
        const n = $$('input:checked', panel).length
        count.textContent = n ? String(n) : ''
      }
    }
    b.on(panel, 'change', recount)
    recount()
    b.on(dd, 'keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDropdown(dd)
        trigger.focus()
      }
    })
  })
  if (dropdowns.length) {
    b.on(document, 'click', (e: MouseEvent) => {
      dropdowns.forEach((dd) => {
        if (!dd.contains(e.target as Node)) closeDropdown(dd)
      })
    })
  }

  /* 6. Generic disclosure — <button data-disclosure aria-controls="id"> */
  $$('[data-disclosure]', scope).forEach((btn) => {
    const target = document.getElementById(btn.getAttribute('aria-controls') || '')
    if (!target) return
    const expanded = btn.getAttribute('aria-expanded') === 'true'
    btn.setAttribute('aria-expanded', String(expanded))
    target.hidden = !expanded
    b.on(btn, 'click', () => {
      const exp = btn.getAttribute('aria-expanded') !== 'true'
      btn.setAttribute('aria-expanded', String(exp))
      target.hidden = !exp
    })
  })

  /* 7. Scroll reveal — [data-reveal], [data-reveal-stagger] */
  const revealEls = $$('[data-reveal], [data-reveal-stagger]', scope)
  $$('[data-reveal-stagger]', scope).forEach((parent) => {
    const step = parseInt(parent.getAttribute('data-reveal-stagger') || '', 10) || 80
    Array.from(parent.children).forEach((c, i) => (c as HTMLElement).style.setProperty('--reveal-delay', `${i * step}ms`))
  })
  $$('[data-reveal][data-reveal-delay]', scope).forEach((el) => el.style.setProperty('--reveal-delay', el.getAttribute('data-reveal-delay') + 'ms'))
  if ('IntersectionObserver' in window && !reduceMotion()) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-revealed')
            io.unobserve(en.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    // Elements already on screen when the route initialises (after hydration) reveal straight
    // away, exactly as the prototype's first IntersectionObserver pass would; the rest on scroll.
    const vh = window.innerHeight * 0.92
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.bottom > 0 && r.top < vh && (r.width || r.height)) el.classList.add('is-revealed')
      else io.observe(el)
    })
    b.add(() => io.disconnect())
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'))
  }

  /* 8. Lightbox — <a href="large" data-lightbox="group" data-caption="…" [data-video="embed url"]> */
  const lbLinks = $$<HTMLAnchorElement>('[data-lightbox]', scope)
  if (lbLinks.length && 'HTMLDialogElement' in window) {
    const dlg = document.createElement('dialog')
    dlg.className = 'c-lightbox'
    dlg.setAttribute('aria-label', 'Image viewer')
    dlg.innerHTML = `
      <div class="c-lightbox__bar"><span class="c-lightbox__count" aria-live="polite"></span>
        <button type="button" class="c-btn c-btn--round" data-lb-close aria-label="Close"><svg class="c-icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>
      <div class="c-lightbox__stage" data-theme="dark">
        <button type="button" class="c-btn c-btn--round" data-lb-prev aria-label="Previous image"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-left"></use></svg></button>
        <figure class="c-lightbox__figure"><img alt=""></figure>
        <button type="button" class="c-btn c-btn--round" data-lb-next aria-label="Next image"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></button>
      </div>
      <p class="c-lightbox__caption"></p>`
    dlg.setAttribute('data-theme', 'dark')
    document.body.appendChild(dlg)
    b.add(() => {
      if (dlg.open) dlg.close()
      dlg.remove()
    })
    let group: HTMLAnchorElement[] = []
    let idx = 0
    const figure = $('.c-lightbox__figure', dlg) as HTMLElement
    const show = (i: number) => {
      idx = (i + group.length) % group.length
      const a = group[idx]
      const video = a.getAttribute('data-video')
      const thumbAlt = (a.querySelector('img') as HTMLImageElement | null)?.alt || ''
      figure.textContent = ''
      if (video) {
        const f = document.createElement('iframe')
        f.src = video
        f.title = a.getAttribute('data-caption') || thumbAlt || 'Video'
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
        f.setAttribute('allowfullscreen', '')
        f.style.cssText = 'width:min(100%,1280px);max-height:72dvh;aspect-ratio:16/9;border:0;display:block'
        figure.appendChild(f)
      } else {
        const img = document.createElement('img')
        img.src = a.getAttribute('href') || ''
        img.alt = thumbAlt
        figure.appendChild(img)
      }
      ;($('.c-lightbox__caption', dlg) as HTMLElement).textContent = a.getAttribute('data-caption') || thumbAlt
      ;($('.c-lightbox__count', dlg) as HTMLElement).textContent = `${idx + 1} / ${group.length}`
    }
    lbLinks.forEach((a) =>
      b.on(a, 'click', (e: MouseEvent) => {
        e.preventDefault()
        group = lbLinks.filter((x) => x.getAttribute('data-lightbox') === a.getAttribute('data-lightbox'))
        show(group.indexOf(a))
        dlg.showModal()
      }),
    )
    b.on(dlg, 'click', (e: MouseEvent) => {
      const t = e.target as Element
      if (t.closest('[data-lb-close]') || t === dlg) dlg.close()
      else if (t.closest('[data-lb-prev]')) show(idx - 1)
      else if (t.closest('[data-lb-next]')) show(idx + 1)
    })
    b.on(dlg, 'keydown', (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') show(idx + 1)
      if (e.key === 'ArrowLeft') show(idx - 1)
    })
    b.on(dlg, 'close', () => {
      figure.textContent = ''
    })
  }

  /* 9. Feedback — [data-feedback] */
  $$('[data-feedback]', scope).forEach((fb) => {
    const thanks = $('.c-feedback__thanks', fb)
    $$('[data-feedback-answer]', fb).forEach((btn) =>
      b.on(btn, 'click', () => {
        const actions = $('.c-feedback__actions', fb)
        if (actions) actions.hidden = true
        if (thanks) {
          thanks.hidden = false
          thanks.focus()
        }
      }),
    )
  })

  /* Video play — .c-video[data-video-embed|data-video-file] .c-video__play swaps the poster for the player */
  $$('.c-video', scope).forEach((box) => {
    const btn = $('.c-video__play', box)
    const embed = box.getAttribute('data-video-embed')
    const file = box.getAttribute('data-video-file')
    if (!btn || (!embed && !file)) return
    b.on(btn, 'click', () => {
      const title = box.getAttribute('data-video-title') || 'Video'
      box.textContent = ''
      if (embed) {
        const f = document.createElement('iframe')
        f.src = embed + (embed.includes('?') ? '&' : '?') + 'autoplay=1'
        f.title = title
        f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen'
        f.setAttribute('allowfullscreen', '')
        box.appendChild(f)
        f.focus()
      } else if (file) {
        const v = document.createElement('video')
        v.src = file
        v.controls = true
        v.autoplay = true
        v.setAttribute('aria-label', title)
        box.appendChild(v)
        v.focus()
      }
    })
  })

  /* 10. Year */
  $$('[data-year]', scope).forEach((el) => {
    el.textContent = String(new Date().getFullYear())
  })

  /* utility.js §2 — removable filter chips (.c-chip > button; data-for="<checkbox id>") */
  $$('.c-chip button', scope).forEach((btn) =>
    b.on(btn, 'click', () => {
      const chip = btn.closest('.c-chip') as HTMLElement
      const box = chip.dataset.for ? (document.getElementById(chip.dataset.for) as HTMLInputElement | null) : null
      if (box) {
        box.checked = false
        box.dispatchEvent(new Event('change', { bubbles: true }))
      }
      const nextEl = chip.nextElementSibling as HTMLElement | null
      const form = chip.closest('form.c-filters') as HTMLFormElement | null
      chip.remove()
      if (form && box) form.requestSubmit()
      else nextEl?.focus?.()
    }),
  )

  /* utility.js §1 — form validation — <form data-demo-form novalidate> */
  $$<HTMLFormElement>('form[data-demo-form]', scope).forEach((form) => {
    const summary = document.querySelector(form.getAttribute('data-error-summary') || '[data-error-summary]') as HTMLElement | null
    const success = document.querySelector(form.getAttribute('data-form-success') || '[data-form-success]') as HTMLElement | null
    type Ctl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    const controls = () => $$<Ctl>('input, select, textarea', form).filter((el) => el.required)
    const groups = () => {
      const seen = new Set<string>()
      return controls().filter((el) => {
        if (el.type !== 'radio') return true
        if (seen.has(el.name)) return false
        seen.add(el.name)
        return true
      })
    }
    const isValid = (el: Ctl) =>
      el.type === 'radio' ? $$<HTMLInputElement>(`input[type="radio"][name="${el.name}"]`, form).some((r) => r.checked) : el.checkValidity()
    const describe = (el: Ctl, on: boolean) => {
      const errId = el.id + '-err'
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).filter((x) => x !== errId)
      if (on) ids.push(errId)
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '))
      else el.removeAttribute('aria-describedby')
    }
    const setError = (el: Ctl, on: boolean) => {
      const field = el.closest('.c-field, .c-check')
      const err = document.getElementById(el.id + '-err')
      const targets = el.type === 'radio' ? $$(`input[type="radio"][name="${el.name}"]`, form) : [el]
      targets.forEach((t) => (on ? t.setAttribute('aria-invalid', 'true') : t.removeAttribute('aria-invalid')))
      describe(el, on)
      field?.classList.toggle('has-error', on)
      if (err) err.hidden = !on
    }
    const messageFor = (el: Ctl) =>
      el.getAttribute('data-error') || ((document.getElementById(el.id + '-err') || ({} as any)).textContent || 'This field is required').trim()
    const validate = () => {
      const invalid = groups().filter((el) => !isValid(el))
      groups().forEach((el) => setError(el, invalid.includes(el)))
      if (summary) {
        const list = summary.querySelector('ul')
        if (list) {
          list.innerHTML = ''
          invalid.forEach((el) => {
            const li = document.createElement('li')
            const a = document.createElement('a')
            a.href = '#' + el.id
            a.textContent = messageFor(el)
            a.addEventListener('click', (e) => {
              e.preventDefault()
              el.focus()
            })
            li.appendChild(a)
            list.appendChild(li)
          })
        }
        summary.hidden = invalid.length === 0
      }
      return invalid
    }
    b.on(form, 'submit', (e: SubmitEvent) => {
      e.preventDefault()
      const invalid = validate()
      if (invalid.length) {
        if (summary) summary.focus()
        else invalid[0].focus()
        return
      }
      const action = form.getAttribute('action') || '#'
      if (action && action !== '#' && !action.startsWith('#')) {
        HTMLFormElement.prototype.submit.call(form)
        return
      }
      if (success) {
        form.hidden = true
        if (summary) summary.hidden = true
        success.hidden = false
        success.focus()
      }
    })
    b.on(form, 'input', (e: Event) => {
      const el = e.target as Ctl
      if (el.required && el.getAttribute('aria-invalid') === 'true' && isValid(el)) setError(el, false)
    })
    b.on(form, 'change', (e: Event) => {
      const el = e.target as Ctl
      if (!el.required && el.type !== 'radio') return
      const lead = el.type === 'radio' ? groups().find((g) => g.name === el.name) : el
      if (lead && lead.getAttribute('aria-invalid') === 'true' && isValid(lead)) setError(lead, false)
    })
    b.on(form, 'reset', () => {
      groups().forEach((el) => setError(el, false))
      if (summary) summary.hidden = true
    })
    if (success) {
      $$('[data-form-restart]', success).forEach((btn) =>
        b.on(btn, 'click', () => {
          form.reset()
          success.hidden = true
          form.hidden = false
          controls()[0]?.focus()
        }),
      )
    }
    if (location.hash === '#preview-errors') validate()
    if (location.hash === '#preview-success' && success) {
      form.hidden = true
      success.hidden = false
    }
  })

  return () => b.run()
}
