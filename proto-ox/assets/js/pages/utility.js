/* ==========================================================================
   pages/utility.js — demo-only behaviours for the utility templates
   (contact form validation, removable filter chips). Static prototype: no
   data is sent anywhere. Included only on: contact, search, courses.
   ========================================================================== */
(function () {
  'use strict';
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ------------------------------------------------------------------------
     1. Form validation demo — <form data-demo-form novalidate>
        Each required control: id, optional data-error="message"; its error
        element is #<id>-err (.c-field__error, hidden). Summary:
        [data-error-summary] (contains a <ul>); success: [data-form-success].
        Preview states with #preview-errors / #preview-success in the URL.
     ------------------------------------------------------------------------ */
  $$('form[data-demo-form]').forEach(form => {
    const summary = document.querySelector(form.getAttribute('data-error-summary') || '[data-error-summary]');
    const success = document.querySelector(form.getAttribute('data-form-success') || '[data-form-success]');
    const controls = () => $$('input, select, textarea', form).filter(el => el.required);
    // One entry per radio group
    const groups = () => {
      const seen = new Set();
      return controls().filter(el => {
        if (el.type !== 'radio') return true;
        if (seen.has(el.name)) return false;
        seen.add(el.name); return true;
      });
    };
    const isValid = el => el.type === 'radio'
      ? $$(`input[type="radio"][name="${el.name}"]`, form).some(r => r.checked)
      : el.checkValidity();
    const describe = (el, on) => {
      const errId = el.id + '-err';
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).filter(x => x !== errId);
      if (on) ids.push(errId);
      ids.length ? el.setAttribute('aria-describedby', ids.join(' ')) : el.removeAttribute('aria-describedby');
    };
    const setError = (el, on) => {
      const field = el.closest('.c-field, .c-check');
      const err = document.getElementById(el.id + '-err');
      const targets = el.type === 'radio' ? $$(`input[type="radio"][name="${el.name}"]`, form) : [el];
      targets.forEach(t => { on ? t.setAttribute('aria-invalid', 'true') : t.removeAttribute('aria-invalid'); });
      describe(el, on);
      if (field) field.classList.toggle('has-error', on);
      if (err) err.hidden = !on;
    };
    const messageFor = el => el.getAttribute('data-error') ||
      ((document.getElementById(el.id + '-err') || {}).textContent || 'This field is required').trim();

    const validate = () => {
      const invalid = groups().filter(el => !isValid(el));
      groups().forEach(el => setError(el, invalid.includes(el)));
      if (summary) {
        const list = summary.querySelector('ul');
        list.innerHTML = '';
        invalid.forEach(el => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = '#' + el.id; a.textContent = messageFor(el);
          a.addEventListener('click', e => { e.preventDefault(); el.focus(); });
          li.appendChild(a); list.appendChild(li);
        });
        summary.hidden = invalid.length === 0;
      }
      return invalid;
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      const invalid = validate();
      if (invalid.length) { summary ? summary.focus() : invalid[0].focus(); return; }
      if (success) { form.hidden = true; if (summary) summary.hidden = true; success.hidden = false; success.focus(); }
    });
    // Live re-check once a field has been flagged
    form.addEventListener('input', e => { const el = e.target; if (el.required && el.getAttribute('aria-invalid') === 'true' && isValid(el)) setError(el, false); });
    form.addEventListener('change', e => {
      const el = e.target; if (!el.required) return;
      const lead = el.type === 'radio' ? groups().find(g => g.name === el.name) : el;
      if (lead && lead.getAttribute('aria-invalid') === 'true' && isValid(lead)) setError(lead, false);
    });
    form.addEventListener('reset', () => { groups().forEach(el => setError(el, false)); if (summary) summary.hidden = true; });
    // "Send another" link inside the success message
    if (success) $$('[data-form-restart]', success).forEach(b => b.addEventListener('click', () => {
      form.reset(); success.hidden = true; form.hidden = false; const f = controls()[0]; f && f.focus();
    }));

    if (location.hash === '#preview-errors') { validate(); }
    if (location.hash === '#preview-success' && success) { form.hidden = true; success.hidden = false; }
  });

  /* ------------------------------------------------------------------------
     2. Removable filter chips — .c-chip > button; optional data-for="<checkbox id>"
     ------------------------------------------------------------------------ */
  $$('.c-chip button').forEach(btn => btn.addEventListener('click', () => {
    const chip = btn.closest('.c-chip');
    const box = chip.dataset.for && document.getElementById(chip.dataset.for);
    if (box) { box.checked = false; box.dispatchEvent(new Event('change', { bubbles: true })); }
    const next = chip.nextElementSibling;
    chip.remove();
    if (next && next.focus) next.focus();
  }));
})();
