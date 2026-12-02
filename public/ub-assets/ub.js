/* Template 3 behaviours. Everything is event delegation on `document`, so content swapped in by
   client-side navigation works without re-initialising. No dependencies. */
(function () {
  var html = document.documentElement
  html.classList.add('ub-js')
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---------------------------------------------------------------- menus (mega panels, Info for) */
  function closeMenus(except) {
    document.querySelectorAll('[data-ub-menu].is-open').forEach(function (m) {
      if (m === except) return
      m.classList.remove('is-open')
      var b = m.querySelector('[data-ub-toggle]')
      if (b) b.setAttribute('aria-expanded', 'false')
    })
  }
  function closeOverlay(id) {
    var el = document.getElementById(id)
    if (!el || el.hidden) return
    el.hidden = true
    document.querySelectorAll('[data-ub-open="' + id + '"]').forEach(function (b) {
      b.setAttribute('aria-expanded', 'false')
    })
  }

  /* ---------------------------------------------------------------- sliders */
  function slides(root) {
    return Array.prototype.filter.call(root.querySelectorAll('[data-ub-slide]'), function (s) {
      return s.closest('[data-ub-slider]') === root
    })
  }
  function go(root, i) {
    var list = slides(root)
    if (!list.length) return
    var n = (i + list.length) % list.length
    list.forEach(function (s, k) {
      s.classList.toggle('is-active', k === n)
      s.setAttribute('aria-hidden', k === n ? 'false' : 'true')
    })
    root.querySelectorAll('[data-ub-go]').forEach(function (d) {
      var on = Number(d.getAttribute('data-ub-go')) === n
      d.classList.toggle('is-active', on)
      if (on) d.setAttribute('aria-current', 'true')
      else d.removeAttribute('aria-current')
    })
    root.setAttribute('data-ub-index', String(n))
  }
  function current(root) {
    return Number(root.getAttribute('data-ub-index') || 0)
  }
  setInterval(function () {
    if (reduced || document.hidden) return
    document.querySelectorAll('[data-ub-slider="auto"]:not([data-ub-paused])').forEach(function (root) {
      if (root.matches(':hover') || root.contains(document.activeElement)) return
      go(root, current(root) + 1)
    })
  }, 10000) // reference: 10 s per slide (2 s crossfade in CSS)

  /* ---------------------------------------------------------------- scroll reveal (once per section) */
  var io =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          function (entries) {
            entries.forEach(function (e) {
              if (!e.isIntersecting) return
              e.target.classList.add('is-in')
              io.unobserve(e.target)
            })
          },
          { rootMargin: '0px 0px -15% 0px' },
        )
      : null
  // Only after React has hydrated (window.__ubReady, set by components/ub/UbReady.tsx): marking
  // sections earlier would change attributes React is about to hydrate.
  var watched = new WeakSet()
  function watchReveals() {
    if (!window.__ubReady) return
    document.querySelectorAll('[data-ub-reveal]:not(.is-in)').forEach(function (el) {
      if (watched.has(el)) return
      watched.add(el)
      if (io) io.observe(el)
      else el.classList.add('is-in')
    })
  }
  window.ubWatch = function () {
    watchReveals()
    updateSticky()
  }
  // sections arrive with client-side navigation too: re-scan when the DOM changes
  var scanQueued = false
  new MutationObserver(function () {
    if (scanQueued) return
    scanQueued = true
    requestAnimationFrame(function () {
      scanQueued = false
      watchReveals()
    })
  }).observe(document.documentElement, { childList: true, subtree: true })
  watchReveals() // no-op until hydrated; UbReady calls window.ubWatch() then

  /* ---------------------------------------------------------------- sticky header after the flag */
  var stickyQueued = false
  function updateSticky() {
    stickyQueued = false
    if (!window.__ubReady) return
    var hd = document.querySelector('.ub-hd')
    if (hd) hd.classList.toggle('is-sticky', window.scrollY > 160)
  }
  window.addEventListener(
    'scroll',
    function () {
      if (stickyQueued) return
      stickyQueued = true
      requestAnimationFrame(updateSticky)
    },
    { passive: true },
  )
  updateSticky()

  /* ---------------------------------------------------------------- tabs */
  function selectTab(btn) {
    var root = btn.closest('[data-ub-tabs]')
    var i = Number(btn.getAttribute('data-ub-tab'))
    root.querySelectorAll('[data-ub-tab]').forEach(function (t, k) {
      if (t.closest('[data-ub-tabs]') !== root) return
      var on = k === i
      t.classList.toggle('is-active', on)
      t.setAttribute('aria-selected', on ? 'true' : 'false')
      t.tabIndex = on ? 0 : -1
    })
    Array.prototype.forEach.call(root.children, function (p) {
      if (p.getAttribute('role') === 'tabpanel') p.classList.toggle('is-active', p.id === btn.getAttribute('aria-controls'))
    })
  }

  /* ---------------------------------------------------------------- directory list expand & filter */
  function syncDir(dir, expanded) {
    var list = dir.querySelector('[data-ub-list-items]')
    if (!list) return
    var items = Array.prototype.slice.call(list.children)
    var limit = Number(dir.getAttribute('data-initial-count') || 0)
    var inp = dir.querySelector('[data-ub-list-filter]')
    var btn = dir.querySelector('[data-ub-list-expand]')
    var status = dir.querySelector('[data-ub-list-status]')
    var q = inp ? String(inp.value || '').trim().toLowerCase() : ''
    var filtering = q.length > 0
    var shown = 0
    items.forEach(function (li, i) {
      var show = filtering ? String(li.textContent || '').toLowerCase().indexOf(q) !== -1 : expanded || !limit || i < limit
      li.hidden = !show
      if (show) shown += 1
    })
    if (btn) {
      var canToggle = !filtering && limit > 0 && items.length > limit
      btn.hidden = !canToggle
      if (canToggle) {
        var moreText = dir.getAttribute('data-label-more') || 'View more'
        var lessText = dir.getAttribute('data-label-less') || 'Show less'
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false')
        btn.textContent = expanded ? lessText : moreText + ' (' + (items.length - limit) + ' more)'
      }
    }
    if (status) {
      status.textContent = filtering
        ? shown > 0
          ? 'Matching ' + shown + ' of ' + items.length
          : 'No matches in ' + items.length + ' items'
        : limit > 0 && items.length > limit
          ? 'Showing ' + shown + ' of ' + items.length
          : items.length + ' items'
    }
  }
  document.addEventListener('input', function (e) {
    var inp = e.target && e.target.closest && e.target.closest('[data-ub-list-filter]')
    if (!inp) return
    var dir = inp.closest('[data-ub-dir]')
    if (dir) syncDir(dir, dir.getAttribute('data-ub-expanded') === 'true')
  })

  /* ---------------------------------------------------------------- clicks */
  document.addEventListener('click', function (e) {
    var t = e.target.closest
      ? e.target.closest('[data-ub-toggle],[data-ub-open],[data-ub-go],[data-ub-prev],[data-ub-next],[data-ub-pause],[data-ub-tab],[data-ub-scroll],[data-ub-video-toggle],[data-ub-print],[data-ub-list-expand]')
      : null
    if (!t) {
      if (!e.target.closest || !e.target.closest('[data-ub-menu]')) closeMenus()
      return
    }
    if (t.hasAttribute('data-ub-toggle')) {
      var m = t.closest('[data-ub-menu]')
      var open = !m.classList.contains('is-open')
      closeMenus(m)
      m.classList.toggle('is-open', open)
      m.classList.toggle('is-closed', !open)
      t.setAttribute('aria-expanded', open ? 'true' : 'false')
      return
    }
    if (t.hasAttribute('data-ub-open')) {
      var id = t.getAttribute('data-ub-open')
      var el = document.getElementById(id)
      if (!el) return
      var show = el.hidden
      ;['ub-search', 'ub-drawer'].forEach(closeOverlay)
      el.hidden = !show
      t.setAttribute('aria-expanded', show ? 'true' : 'false')
      if (show) {
        var inp = el.querySelector('input')
        if (inp) inp.focus()
      }
      return
    }
    var slider = t.closest('[data-ub-slider]')
    if (slider) {
      if (t.hasAttribute('data-ub-go')) return go(slider, Number(t.getAttribute('data-ub-go')))
      if (t.hasAttribute('data-ub-prev')) return go(slider, current(slider) - 1)
      if (t.hasAttribute('data-ub-next')) return go(slider, current(slider) + 1)
      if (t.hasAttribute('data-ub-pause')) {
        var paused = slider.toggleAttribute('data-ub-paused')
        t.setAttribute('aria-pressed', paused ? 'true' : 'false')
        t.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow')
        return
      }
    }
    if (t.hasAttribute('data-ub-tab')) return selectTab(t)
    if (t.hasAttribute('data-ub-list-expand')) {
      var dir = t.closest('[data-ub-dir]')
      if (!dir) return
      var next = dir.getAttribute('data-ub-expanded') !== 'true'
      dir.setAttribute('data-ub-expanded', next ? 'true' : 'false')
      syncDir(dir, next)
      return
    }
    if (t.hasAttribute('data-ub-scroll')) {
      var row = t.parentElement.querySelector('[data-ub-scroller]')
      if (row) row.scrollBy({ left: Number(t.getAttribute('data-ub-scroll')) * row.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' })
      return
    }
    if (t.hasAttribute('data-ub-video-toggle')) {
      var v = t.parentElement.querySelector('video')
      if (!v) return
      if (v.paused) v.play()
      else v.pause()
      t.setAttribute('aria-pressed', v.paused ? 'true' : 'false')
      t.setAttribute('aria-label', v.paused ? 'Play background video' : 'Pause background video')
      return
    }
    if (t.hasAttribute('data-ub-print')) window.print()
  })

  /* hover leaves a click-opened menu? the CSS :hover rule takes over again */
  document.addEventListener('mouseover', function (e) {
    var m = e.target.closest && e.target.closest('[data-ub-menu].is-closed')
    if (m) m.classList.remove('is-closed')
  })

  /* ---------------------------------------------------------------- keyboard */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var openMenu = document.querySelector('[data-ub-menu].is-open [data-ub-toggle]')
      closeMenus()
      ;['ub-search', 'ub-drawer'].forEach(closeOverlay)
      if (openMenu) openMenu.focus()
      return
    }
    var tab = e.target.closest && e.target.closest('[data-ub-tab]')
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var list = Array.prototype.slice.call(tab.parentElement.querySelectorAll('[data-ub-tab]'))
      var next = list[(list.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length]
      next.focus()
      selectTab(next)
      e.preventDefault()
    }
  })

  /* respect reduced motion for autoplaying background videos */
  if (reduced) {
    var stop = function () {
      document.querySelectorAll('video[autoplay]').forEach(function (v) {
        v.pause()
      })
    }
    document.addEventListener('DOMContentLoaded', stop)
    stop()
  }
})()

