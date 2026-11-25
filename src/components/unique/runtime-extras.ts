/**
 * Behaviours of the blocks Unique borrowed from Template 1 / Template 3 (the Template 2 base
 * behaviours live in ./runtime.ts). Called from `initPage`; returns a cleanup.
 *
 *  - slide shows: hero slider + testimonials (port of the Template 3 ub.js slider)
 *  - pause / play for decorative background videos (Template 3)
 *  - A–Z filter box (Template 1 directory search)
 */
type Cleanup = () => void

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]'
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll(sel)) as T[]
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initExtras(scope: ParentNode = document): Cleanup {
  const fns: Cleanup[] = []
  const on = (el: EventTarget, type: string, fn: EventListener) => {
    el.addEventListener(type, fn)
    fns.push(() => el.removeEventListener(type, fn))
  }

  /* Slide shows: one visible [data-uq-slide]; dots / thumbs (data-uq-go), prev / next, pause.
     data-uq-slider="auto" advances every data-uq-interval seconds unless paused, hovered,
     focused, the tab is hidden, or the visitor prefers reduced motion. */
  $$('[data-uq-slider]', scope).forEach((root) => {
    const slides = $$('[data-uq-slide]', root).filter((x) => x.closest('[data-uq-slider]') === root)
    if (slides.length < 2) return
    let index = 0
    const go = (i: number) => {
      index = (i + slides.length) % slides.length
      slides.forEach((sl, k) => {
        const active = k === index
        sl.classList.toggle('is-active', active)
        sl.setAttribute('aria-hidden', active ? 'false' : 'true')
        // links in hidden slides stay out of the tab order
        $$<HTMLElement>(FOCUSABLE, sl).forEach((el) => (active ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1')))
      })
      $$('[data-uq-go]', root).forEach((d) => {
        const current = Number(d.getAttribute('data-uq-go')) === index
        d.classList.toggle('is-active', current)
        if (current) d.setAttribute('aria-current', 'true')
        else d.removeAttribute('aria-current')
      })
    }
    go(0)
    on(root, 'click', (e) => {
      const t = (e.target as Element).closest('[data-uq-go],[data-uq-prev],[data-uq-next],[data-uq-pause]')
      if (!t || t.closest('[data-uq-slider]') !== root) return
      if (t.hasAttribute('data-uq-go')) go(Number(t.getAttribute('data-uq-go')))
      else if (t.hasAttribute('data-uq-prev')) go(index - 1)
      else if (t.hasAttribute('data-uq-next')) go(index + 1)
      else {
        const paused = root.toggleAttribute('data-uq-paused')
        t.setAttribute('aria-pressed', paused ? 'true' : 'false')
        t.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow')
      }
    })
    if (root.getAttribute('data-uq-slider') !== 'auto') return
    if (reduceMotion()) {
      root.setAttribute('data-uq-paused', '')
      const btn = root.querySelector('[data-uq-pause]')
      btn?.setAttribute('aria-pressed', 'true')
      btn?.setAttribute('aria-label', 'Play slideshow')
      return
    }
    const seconds = Math.max(3, Number(root.getAttribute('data-uq-interval')) || 8)
    const timer = window.setInterval(() => {
      if (document.hidden || root.hasAttribute('data-uq-paused') || root.matches(':hover') || root.contains(document.activeElement)) return
      go(index + 1)
    }, seconds * 1000)
    fns.push(() => window.clearInterval(timer))
  })

  /* Background videos: reduced motion starts them paused; the toggle button flips play / pause. */
  const sync = (btn: Element, v: HTMLVideoElement) => {
    btn.setAttribute('aria-pressed', v.paused ? 'true' : 'false')
    btn.setAttribute('aria-label', v.paused ? 'Play background video' : 'Pause background video')
  }
  if (reduceMotion()) $$<HTMLVideoElement>('video[data-uq-video]', scope).forEach((v) => v.pause())
  $$('[data-uq-video-toggle]', scope).forEach((btn) => {
    const v = btn.parentElement?.querySelector('video') as HTMLVideoElement | null
    if (!v) return
    sync(btn, v)
    on(btn, 'click', () => {
      if (v.paused) void v.play()
      else v.pause()
      sync(btn, v)
    })
  })

  /* A–Z filter: hide entries and empty letter groups that do not match; announce the count. */
  $$('[data-uq-az]', scope).forEach((root) => {
    const input = root.querySelector<HTMLInputElement>('[data-uq-az-input]')
    const status = root.querySelector('[data-uq-az-status]')
    if (!input) return
    on(input, 'input', () => {
      const q = input.value.trim().toLowerCase()
      let shown = 0
      $$('.c-az__group', root).forEach((g) => {
        let any = false
        $$('.c-az__list > li', g).forEach((li) => {
          const hit = !q || (li.textContent || '').toLowerCase().includes(q)
          li.hidden = !hit
          if (hit) {
            any = true
            shown++
          }
        })
        g.hidden = !any
        root.querySelector(`.c-az__nav a[href="#${g.id}"]`)?.classList.toggle('is-empty', !any)
      })
      if (status) status.textContent = q ? `${shown} matching ${shown === 1 ? 'entry' : 'entries'}` : ''
    })
  })

  /* Audience gateway: go to the chosen destination (new tab when the option says so). */
  $$<HTMLFormElement>('form[data-uq-gateway]', scope).forEach((form) => {
    on(form, 'submit', (e) => {
      const sel = form.querySelector('select')
      const opt = sel?.selectedOptions[0]
      if (!sel || !opt) return
      e.preventDefault()
      if (opt.hasAttribute('data-new-tab')) window.open(sel.value, '_blank', 'noopener')
      else window.location.assign(sel.value)
    })
  })

  /* Header dropdowns ("Quick links", "Info for": native <details>) and the main-menu panels
     ([data-uq-menu]): one open at a time; navigation, outside click and Escape close them. */
  const menus = $$<HTMLDetailsElement>('details[data-uq-infofor]')
  const navItems = $$('[data-uq-menu]')
  const setNav = (item: Element, open: boolean) => {
    item.classList.toggle('is-open', open)
    item.querySelector('[data-uq-menu-toggle]')?.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
  const closeAll = (except?: Element) => {
    menus.forEach((d) => d !== except && (d.open = false))
    navItems.forEach((it) => it !== except && setNav(it, false))
  }
  closeAll()
  menus.forEach((d) => on(d, 'toggle', () => d.open && closeAll(d)))
  navItems.forEach((item) => {
    const btn = item.querySelector('[data-uq-menu-toggle]')
    if (!btn) return
    on(btn, 'click', () => {
      const open = !item.classList.contains('is-open')
      closeAll(item)
      setNav(item, open)
    })
  })
  if (menus.length || navItems.length) {
    on(document, 'click', (e) => {
      const t = e.target as Node
      menus.forEach((d) => d.open && !d.contains(t) && (d.open = false))
      navItems.forEach((it) => it.classList.contains('is-open') && !it.contains(t) && setNav(it, false))
    })
    on(document, 'keydown', (e) => {
      if ((e as KeyboardEvent).key !== 'Escape') return
      const openNav = navItems.find((it) => it.classList.contains('is-open'))
      const openMenu = menus.find((d) => d.open)
      closeAll()
      ;(openNav?.querySelector('[data-uq-menu-toggle]') as HTMLElement | null)?.focus()
      openMenu?.querySelector('summary')?.focus()
    })
  }

  return () => {
    while (fns.length) fns.pop()!()
  }
}
