/* ==========================================================================
   main.js — progressive enhancement for the prototype (vanilla, no deps).
   Every behaviour is opt-in through data attributes (see DESIGN.md §7):
     [data-panel-toggle]          header drop-down panels (menu / search)
     [data-megamenu]              drill-down levels inside the menu panel
     [data-accordion]             accordions (+ [data-accordion-expand-all])
     [data-tabs]                  tabs
     [data-carousel]              teaser carousel (+ data-carousel-autoplay="ms")
     [data-dropdown]              filter drop-downs with checkbox counts
     [data-disclosure]            generic show/hide button (aria-controls)
     [data-reveal] / [data-reveal-stagger]   scroll reveal
     .c-header[data-sticky]       pinned header that hides on scroll down
     [data-lightbox]              gallery lightbox
     [data-feedback]              "Was this page helpful?" buttons
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const afterTransition = (el, prop, cb) => {
    if (reduceMotion.matches) { cb(); return; }
    let done = false;
    const finish = (e) => { if (e && (e.target !== el || (prop && e.propertyName !== prop))) return; if (done) return; done = true; el.removeEventListener('transitionend', finish); cb(); };
    el.addEventListener('transitionend', finish);
    setTimeout(finish, 600); // safety net
  };

  /* ------------------------------------------------------------------------
     1. Header: panels (menu + search), mega-menu drill-down, sticky
     ------------------------------------------------------------------------ */
  const header = $('.c-header');
  const setHeaderBottom = () => {
    if (!header) return;
    const bar = $('.c-header__bar', header) || header;
    root.style.setProperty('--header-bottom', Math.max(0, Math.round(bar.getBoundingClientRect().bottom)) + 'px');
  };

  if (header) {
    const toggles = $$('[data-panel-toggle]', header);
    const panels = toggles.map(t => document.getElementById(t.getAttribute('aria-controls'))).filter(Boolean);
    panels.forEach(p => { p.inert = true; });
    let openPanel = null;

    const resetMegamenu = (panel) => {
      const nav = $('[data-megamenu]', panel);
      if (!nav) return;
      $$('.c-megamenu__level', nav).forEach(l => l.classList.remove('is-active', 'is-behind', 'is-leaving'));
      nav.style.height = '';
      nav.scrollTop = 0;
      nav._stack = [];
    };

    const close = (returnFocus = true) => {
      if (!openPanel) return;
      const panel = openPanel, toggle = toggles.find(t => t.getAttribute('aria-controls') === panel.id);
      panel.classList.remove('is-open');
      panel.inert = true;
      toggle && toggle.setAttribute('aria-expanded', 'false');
      header.classList.remove('is-open');
      root.classList.remove('is-locked');
      openPanel = null;
      afterTransition(panel, 'height', () => resetMegamenu(panel));
      if (returnFocus && toggle && panel.contains(document.activeElement)) toggle.focus();
    };

    const open = (panel, toggle) => {
      if (openPanel && openPanel !== panel) close(false);
      header.classList.remove('is-hidden');
      if (header.getBoundingClientRect().bottom < 0 || (!header.classList.contains('is-pinned') && window.scrollY > header.offsetHeight)) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      setHeaderBottom();
      const scroller = $('.c-panel__scroll', panel);
      if (scroller) scroller.scrollTop = 0;
      const nav = $('[data-megamenu]', panel);
      if (nav) nav.scrollTop = 0;
      panel.inert = false;
      panel.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      header.classList.add('is-open');
      root.classList.add('is-locked');
      openPanel = panel;
      const first = panel.querySelector('[data-autofocus]') || panel.querySelector(FOCUSABLE);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 120);
    };

    toggles.forEach(toggle => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        const panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (!panel) return;
        openPanel === panel ? close() : open(panel, toggle);
      });
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openPanel) { close(); } });
    header.addEventListener('focusout', (e) => {
      if (openPanel && e.relatedTarget && !header.contains(e.relatedTarget)) close(false);
    });

    // Mega-menu drill-down
    const desktopMq = window.matchMedia('(min-width: 1280px)');
    const mmNavs = [];
    $$('[data-megamenu]', header).forEach(nav => {
      nav._stack = [];
      mmNavs.push(nav);
      const levelOf = (id) => document.getElementById(id);
      const measureLevel = (level) => Math.max(level.offsetHeight, level.scrollHeight);
      const sizeTo = (level) => {
        if (desktopMq.matches || !level || level.classList.contains('c-megamenu__level--root')) { nav.style.height = ''; return; }
        nav.style.height = measureLevel(level) + 'px';
      };
      nav._sync = () => {
        const top = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : $('.c-megamenu__level--root', nav);
        sizeTo(top);
      };
      if ('ResizeObserver' in window) {
        const levelRo = new ResizeObserver(() => {
          if (!desktopMq.matches && nav._stack.length) nav._sync();
        });
        $$('.c-megamenu__level', nav).forEach(lvl => levelRo.observe(lvl));
      }
      nav.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-mm-open]');
        const back = e.target.closest('[data-mm-back]');
        if (opener) {
          e.preventDefault();
          const current = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : $('.c-megamenu__level--root', nav);
          const target = levelOf(opener.getAttribute('data-mm-open'));
          if (!target) return;
          const fromH = nav.offsetHeight;
          target.classList.remove('is-leaving', 'is-behind');
          current.classList.add('is-behind');
          current.classList.remove('is-active', 'is-leaving');
          target.classList.add('is-active');
          nav._stack.push({ id: target.id, opener });
          if (!desktopMq.matches) {
            nav.style.height = fromH + 'px';
            void nav.offsetHeight;
            sizeTo(target);
          } else {
            nav.style.height = '';
          }
          const backBtn = $('[data-mm-back]', target);
          backBtn && setTimeout(() => backBtn.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 60);
          nav.scrollTo({ top: 0 });
          const scroller = nav.closest('.c-panel__scroll'); scroller && scroller.scrollTo({ top: 0 });
        } else if (back) {
          e.preventDefault();
          const entry = nav._stack.pop();
          if (!entry) return;
          const closing = levelOf(entry.id);
          closing.classList.add('is-leaving');
          closing.classList.remove('is-active');
          afterTransition(closing, 'transform', () => closing.classList.remove('is-leaving'));
          const prev = nav._stack.length ? levelOf(nav._stack[nav._stack.length - 1].id) : $('.c-megamenu__level--root', nav);
          prev.classList.remove('is-behind', 'is-leaving');
          if (!prev.classList.contains('c-megamenu__level--root')) prev.classList.add('is-active');
          if (desktopMq.matches) {
            nav.style.height = '';
          } else if (prev.classList.contains('c-megamenu__level--root')) {
            nav.style.height = measureLevel($('.c-megamenu__level--root', nav)) + 'px';
            afterTransition(nav, 'height', () => { if (!nav._stack.length) nav.style.height = ''; });
          } else sizeTo(prev);
          nav.scrollTo({ top: 0 });
          const scroller = nav.closest('.c-panel__scroll'); scroller && scroller.scrollTo({ top: 0 });
          entry.opener && entry.opener.focus({ preventScroll: true });
        }
      });
    });

    // Sticky / pinned header (opt-in)
    if (header.hasAttribute('data-sticky')) {
      let lastY = window.scrollY, spacer = null, ticking = false;
      const overlay = header.classList.contains('c-header--overlay');
      const onScroll = () => {
        ticking = false;
        if (openPanel) return;
        const y = window.scrollY, h = header.offsetHeight;
        if (y > h * 2) {
          if (!header.classList.contains('is-pinned')) {
            header.classList.add('is-pinned');
            if (!overlay) { spacer = document.createElement('div'); spacer.style.height = h + 'px'; header.after(spacer); }
          }
          header.classList.toggle('is-hidden', y > lastY && y - lastY > 4);
        } else if (y <= 0 || y < h) {
          header.classList.remove('is-pinned', 'is-hidden');
          spacer && spacer.remove(); spacer = null;
        }
        if (Math.abs(y - lastY) > 4) lastY = y;
      };
      window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    }

    setHeaderBottom();
    window.addEventListener('resize', () => {
      setHeaderBottom();
      mmNavs.forEach(n => n._sync && n._sync());
    });
  }

  /* ------------------------------------------------------------------------
     2. Accordion  — [data-accordion] (+ data-accordion-single)
     ------------------------------------------------------------------------ */
  const setPanel = (trigger, expand, animate = true) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!panel || (trigger.getAttribute('aria-expanded') === 'true') === expand) return;
    trigger.setAttribute('aria-expanded', String(expand));
    if (!animate || reduceMotion.matches) { panel.hidden = !expand; panel.style.height = ''; return; }
    if (expand) {
      panel.hidden = false;
      const h = panel.scrollHeight;
      panel.style.height = '0px';
      panel.offsetHeight; // reflow
      panel.style.height = h + 'px';
      afterTransition(panel, 'height', () => { panel.style.height = ''; });
    } else {
      panel.style.height = panel.scrollHeight + 'px';
      panel.offsetHeight;
      panel.style.height = '0px';
      afterTransition(panel, 'height', () => { panel.hidden = true; panel.style.height = ''; });
    }
  };

  $$('[data-accordion]').forEach(acc => {
    const triggers = $$('.c-accordion__trigger', acc);
    triggers.forEach(t => {
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = t.getAttribute('aria-expanded') !== 'true';
      t.addEventListener('click', () => {
        const expand = t.getAttribute('aria-expanded') !== 'true';
        if (expand && acc.hasAttribute('data-accordion-single')) triggers.forEach(o => o !== t && setPanel(o, false));
        setPanel(t, expand);
        syncExpandAll(acc);
      });
    });
    acc.classList.add('is-ready');
    // Deep link: #panel-id opens it
    if (location.hash) {
      const target = acc.querySelector(location.hash.replace(/[^#\w-]/g, ''));
      const t = target && triggers.find(x => x.getAttribute('aria-controls') === target.id);
      t && setPanel(t, true, false);
    }
  });
  function syncExpandAll(acc) {
    const box = $(`[data-accordion-expand-all="${acc.id}"]`);
    if (box) box.checked = $$('.c-accordion__trigger', acc).every(t => t.getAttribute('aria-expanded') === 'true');
  }
  $$('[data-accordion-expand-all]').forEach(box => {
    box.addEventListener('change', () => {
      const acc = document.getElementById(box.getAttribute('data-accordion-expand-all'));
      acc && $$('.c-accordion__trigger', acc).forEach(t => setPanel(t, box.checked));
    });
  });

  /* ------------------------------------------------------------------------
     3. Tabs — [data-tabs] with role=tablist/tab/tabpanel markup
     ------------------------------------------------------------------------ */
  $$('[data-tabs]').forEach(tabsEl => {
    const tabs = $$('[role="tab"]', tabsEl);
    const select = (tab, focus = false) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; if (on) { p.classList.remove('is-entering'); p.offsetWidth; p.classList.add('is-entering'); } }
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        select(tabs[(map[e.key] + tabs.length) % tabs.length], true);
      });
    });
    select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    tabsEl.classList.add('is-ready');
  });

  /* ------------------------------------------------------------------------
     4. Carousel — [data-carousel]
        Markup: .c-carousel > .c-carousel__viewport > .c-carousel__track > .c-carousel__slide*
                .c-carousel__dots, [data-carousel-prev], [data-carousel-next]
        Slides per page come from the CSS custom property --per (responsive).
     ------------------------------------------------------------------------ */
  $$('[data-carousel]').forEach(car => {
    const viewport = $('.c-carousel__viewport', car), track = $('.c-carousel__track', car);
    const slides = Array.from(track.children);
    const prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car);
    const dotsWrap = $('.c-carousel__dots', car);
    const status = document.createElement('p');
    status.className = 'u-sr-only'; status.setAttribute('aria-live', 'polite'); car.appendChild(status);
    let page = 0, per = 1, pages = 1, offset = 0, timer = null;

    slides.forEach((s, i) => { s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} of ${slides.length}`); });

    const startIndex = (p) => Math.max(0, Math.min(p * per, slides.length - per));
    const update = (announce = true) => {
      const idx = startIndex(page);
      offset = slides[idx].offsetLeft - slides[0].offsetLeft;
      track.style.transform = `translateX(${-offset}px)`;
      slides.forEach((s, i) => {
        const active = i >= idx && i < idx + per;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', String(!active));
        $$(FOCUSABLE, s).forEach(el => { active ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1'); });
      });
      if (prev) prev.disabled = page === 0;
      if (next) next.disabled = page >= pages - 1;
      $$('.c-carousel__dot', dotsWrap || car).forEach((d, i) => { d.setAttribute('aria-selected', String(i === page)); d.tabIndex = i === page ? 0 : -1; });
      if (announce) status.textContent = `Showing slides ${idx + 1} to ${Math.min(idx + per, slides.length)} of ${slides.length}`;
    };
    const buildDots = () => {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      dotsWrap.setAttribute('role', 'tablist');
      dotsWrap.setAttribute('aria-label', 'Select a slide to show');
      for (let i = 0; i < pages; i++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'c-carousel__dot'; b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', `Go to page ${i + 1}`);
        b.addEventListener('click', () => go(i));
        dotsWrap.appendChild(b);
      }
    };
    const measure = () => {
      const media = $('.c-carousel__media', car);
      if (media) car.style.setProperty('--clip-offset', (media.offsetHeight * 0.06).toFixed(2) + 'px');
      const newPer = parseInt(getComputedStyle(car).getPropertyValue('--per'), 10) || 1;
      const newPages = Math.max(1, Math.ceil(slides.length / newPer));
      if (newPer !== per || newPages !== pages || !dotsWrap.children.length) { per = newPer; pages = newPages; page = Math.min(page, pages - 1); buildDots(); }
      update(false);
    };
    const go = (p) => { page = Math.max(0, Math.min(pages - 1, p)); update(); };
    prev && prev.addEventListener('click', () => go(page - 1));
    next && next.addEventListener('click', () => go(page + 1));
    car.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') { go(page + 1); } else if (e.key === 'ArrowLeft') { go(page - 1); }
    });

    // Pointer drag / swipe
    let startX = 0, startY = 0, dx = 0, dragging = false, moved = false;
    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; dx = 0; dragging = true; moved = false;
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - startY)) { moved = true; car.classList.add('is-dragging'); viewport.setPointerCapture(e.pointerId); }
      if (moved) track.style.transform = `translateX(${-offset + dx}px)`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false; car.classList.remove('is-dragging');
      if (moved) { if (dx < -50) go(page + 1); else if (dx > 50) go(page - 1); else update(false); }
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    viewport.addEventListener('dragstart', (e) => e.preventDefault());

    // Optional autoplay (pauses on hover / focus; disabled for reduced motion)
    const delay = parseInt(car.getAttribute('data-carousel-autoplay'), 10);
    if (delay && !reduceMotion.matches) {
      const play = () => { stop(); timer = setInterval(() => go(page >= pages - 1 ? 0 : page + 1), delay); };
      const stop = () => { clearInterval(timer); timer = null; };
      car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', play);
      car.addEventListener('focusin', stop); car.addEventListener('focusout', play);
      play();
    }

    new ResizeObserver(() => measure()).observe(viewport);
    measure();
  });

  /* ------------------------------------------------------------------------
     5. Filter drop-downs — [data-dropdown]
     ------------------------------------------------------------------------ */
  const dropdowns = $$('[data-dropdown]');
  const closeDropdown = (dd) => {
    const t = $('.c-dropdown__trigger', dd), p = $('.c-dropdown__panel', dd);
    t.setAttribute('aria-expanded', 'false');
    p.classList.remove('is-open', 'is-align-end', 'is-above');
    p.style.maxHeight = '';
  };
  const fitDropdown = (trigger, panel) => {
    panel.classList.remove('is-align-end', 'is-above');
    panel.style.maxHeight = '';
    const tRect = trigger.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    if (pRect.right > window.innerWidth - 16 && tRect.right - pRect.width >= 16) {
      panel.classList.add('is-align-end');
    }
    const below = window.innerHeight - tRect.bottom - 16;
    const above = tRect.top - 16;
    if (below < 220 && above > below) {
      panel.classList.add('is-above');
      panel.style.maxHeight = Math.max(140, Math.min(352, above)) + 'px';
    } else if (below > 0 && below < 352) {
      panel.style.maxHeight = Math.max(140, below) + 'px';
    }
  };
  dropdowns.forEach(dd => {
    const trigger = $('.c-dropdown__trigger', dd), panel = $('.c-dropdown__panel', dd), count = $('.c-dropdown__count', dd);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      dropdowns.forEach(o => o !== dd && closeDropdown(o));
      trigger.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen) {
        panel.classList.add('is-open');
        fitDropdown(trigger, panel);
        const f = panel.querySelector(FOCUSABLE); f && f.focus();
      } else {
        closeDropdown(dd);
      }
    });
    const recount = () => { if (count) { const n = $$('input:checked', panel).length; count.textContent = n ? String(n) : ''; } };
    panel.addEventListener('change', recount); recount();
    dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDropdown(dd); trigger.focus(); } });
  });
  document.addEventListener('click', (e) => { dropdowns.forEach(dd => { if (!dd.contains(e.target)) closeDropdown(dd); }); });

  /* ------------------------------------------------------------------------
     6. Generic disclosure — <button data-disclosure aria-controls="id">
     ------------------------------------------------------------------------ */
  $$('[data-disclosure]').forEach(btn => {
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    if (!target) return;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(expanded)); target.hidden = !expanded;
    btn.addEventListener('click', () => {
      const exp = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(exp)); target.hidden = !exp;
    });
  });

  /* ------------------------------------------------------------------------
     7. Scroll reveal — [data-reveal], [data-reveal-stagger]
     ------------------------------------------------------------------------ */
  const revealEls = $$('[data-reveal], [data-reveal-stagger]');
  $$('[data-reveal-stagger]').forEach(parent => {
    const step = parseInt(parent.getAttribute('data-reveal-stagger'), 10) || 80;
    Array.from(parent.children).forEach((c, i) => c.style.setProperty('--reveal-delay', `${i * step}ms`));
  });
  $$('[data-reveal][data-reveal-delay]').forEach(el => el.style.setProperty('--reveal-delay', el.getAttribute('data-reveal-delay') + 'ms'));
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-revealed'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  }

  /* ------------------------------------------------------------------------
     8. Lightbox — <a href="large.svg" data-lightbox="group" data-caption="…">
     ------------------------------------------------------------------------ */
  const lbLinks = $$('[data-lightbox]');
  if (lbLinks.length && 'HTMLDialogElement' in window) {
    const dlg = document.createElement('dialog');
    dlg.className = 'c-lightbox';
    dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = `
      <div class="c-lightbox__bar"><span class="c-lightbox__count" aria-live="polite"></span>
        <button type="button" class="c-btn c-btn--round" data-lb-close aria-label="Close"><svg class="c-icon" aria-hidden="true"><use href="#i-close"></use></svg></button></div>
      <div class="c-lightbox__stage" data-theme="dark">
        <button type="button" class="c-btn c-btn--round" data-lb-prev aria-label="Previous image"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-left"></use></svg></button>
        <figure class="c-lightbox__figure"><img alt=""></figure>
        <button type="button" class="c-btn c-btn--round" data-lb-next aria-label="Next image"><svg class="c-icon" aria-hidden="true"><use href="#i-chevron-right"></use></svg></button>
      </div>
      <p class="c-lightbox__caption"></p>`;
    dlg.setAttribute('data-theme', 'dark');
    document.body.appendChild(dlg);
    let group = [], idx = 0;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const a = group[idx], img = $('img', dlg);
      img.src = a.getAttribute('href'); img.alt = ($('img', a) || {}).alt || '';
      $('.c-lightbox__caption', dlg).textContent = a.getAttribute('data-caption') || img.alt;
      $('.c-lightbox__count', dlg).textContent = `${idx + 1} / ${group.length}`;
    };
    lbLinks.forEach(a => a.addEventListener('click', (e) => {
      e.preventDefault();
      group = lbLinks.filter(x => x.getAttribute('data-lightbox') === a.getAttribute('data-lightbox'));
      show(group.indexOf(a)); dlg.showModal();
    }));
    dlg.addEventListener('click', (e) => {
      if (e.target.closest('[data-lb-close]') || e.target === dlg) dlg.close();
      else if (e.target.closest('[data-lb-prev]')) show(idx - 1);
      else if (e.target.closest('[data-lb-next]')) show(idx + 1);
    });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
  }

  /* ------------------------------------------------------------------------
     9. Feedback — [data-feedback] wrapper with buttons [data-feedback-answer]
     ------------------------------------------------------------------------ */
  $$('[data-feedback]').forEach(fb => {
    const thanks = $('.c-feedback__thanks', fb);
    $$('[data-feedback-answer]', fb).forEach(b => b.addEventListener('click', () => {
      $('.c-feedback__actions', fb).hidden = true;
      if (thanks) { thanks.hidden = false; thanks.focus(); }
    }));
  });

  /* ------------------------------------------------------------------------
     10. Small helpers
     ------------------------------------------------------------------------ */
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
})();
