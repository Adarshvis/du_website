/** Template 4 interactive blocks: accordion, tabs, contact form, side navigation + TOC. */
import React from 'react'
import { A, Icon, arr, cx, str, type Any } from '../lib'
import { UqRich, hasRich } from '../UqRichText'
import { Section, revealOn, rv, type Ctx } from '../parts'

type P = { block: Any; ctx: Ctx }

/* ------------------------------------------------------------------------------------------
 * uqAccordion — .c-accordion-block (intro column + expand-all) or .c-accordion--plain
 * ---------------------------------------------------------------------------------------- */
export function Accordion({ items, id, plain, level = 'h3', className }: { items: Any[]; id: string; plain?: boolean; level?: 'h3' | 'h4'; className?: string }) {
  const H = level
  return (
    <div className={cx('c-accordion', plain && 'c-accordion--plain', className)} id={id} data-accordion="">
      {items.map((it: Any, i) => {
        const t = `${id}-t${i + 1}`
        const p = `${id}-p${i + 1}`
        return (
          <div className="c-accordion__item" key={it.id || i}>
            <H className="c-accordion__heading">
              <button className="c-accordion__trigger" type="button" id={t} aria-expanded={it.openByDefault ? 'true' : 'false'} aria-controls={p}>
                <span className="u-ul">{it.heading}</span>
                <Icon name="chevron-circle-down" className="c-accordion__icon" />
              </button>
            </H>
            <div className="c-accordion__panel" id={p} role="region" aria-labelledby={t}>
              <UqRich data={it.content} className="c-accordion__content c-prose c-prose--small" />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function UqAccordionBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-acc`
  const items = arr(b.items)
  const title = str(b.title)
  const level = b.itemLevel === 'h4' ? 'h4' : 'h3'
  const plain = b.variant ? b.variant === 'plain' : !title && !b.intro?.root
  const reveal = revealOn(b.sec)
  if (plain) {
    // inside a .c-prose column (content page FAQ) the list keeps proto's bottom spacing
    if (ctx.inProse) return <Accordion items={items} id={id} plain level={level} className="u-mb-lg" />
    if (ctx.nested) return <Accordion items={items} id={id} plain level={level} />
    return (
      <Section sec={b.sec} head={b.head} ctx={ctx}>
        <div {...rv(reveal)}>
          <Accordion items={items} id={id} plain level={level} />
        </div>
      </Section>
    )
  }
  const hid = `${ctx.uid}-acc-title`
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx} labelledBy={title ? hid : undefined}>
      <div className="c-accordion-block" {...rv(reveal)}>
        <div className="c-accordion-block__intro">
          {title && <h2 id={hid}>{title}</h2>}
          {b.showExpandAll !== false && (
            <label className="c-toggle">
              <span className="c-toggle__text">Expand all</span>
              <span className="c-toggle__switch">
                <input className="c-toggle__checkbox" type="checkbox" data-accordion-expand-all={id} defaultChecked={items.length > 0 && items.every((i: Any) => i.openByDefault)} />
              </span>
            </label>
          )}
          <UqRich data={b.intro} className="c-prose" />
        </div>
        <div className="c-accordion-block__items">
          <Accordion items={items} id={id} level={level} />
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqContactForm — (.p-panel >) .c-form with demo validation (pages/utility.js behaviour)
 * ---------------------------------------------------------------------------------------- */
const lc = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s)
function errorFor(f: Any, fallback?: string) {
  if (f.error) return str(f.error)
  switch (f.fieldType) {
    case 'email':
      return 'Enter an email address in the correct format, like name@example.com'
    case 'select':
    case 'radio':
      return `Select ${lc(str(f.label)).replace(/\?$/, '')}`
    case 'checkbox':
    case 'checkboxes':
      return fallback || 'Tick this box to continue'
    default:
      return fallback ? fallback : `Enter ${lc(str(f.label))}`
  }
}

function FieldError({ id, msg }: { id: string; msg: string }) {
  return (
    <p className="c-field__error" id={`${id}-err`} hidden>
      <Icon name="alert" className="c-icon--xs" />
      {msg}
    </p>
  )
}

function FormField({ f, prefix, fallbackError }: { f: Any; prefix: string; fallbackError?: string }) {
  const id = `${prefix}-${str(f.name) || 'field'}`
  const req = Boolean(f.required)
  const hintId = f.hint ? `${id}-hint` : undefined
  const msg = errorFor(f, f.fieldType === 'text' || f.fieldType === 'textarea' || f.fieldType === 'tel' ? undefined : fallbackError)
  const hint = f.hint && (
    <p className="c-hint" id={hintId}>
      {f.hint}
    </p>
  )
  const common = {
    id,
    name: f.name,
    required: req || undefined,
    'aria-describedby': hintId,
    'data-error': req ? msg : undefined,
    autoComplete: f.autocomplete || undefined,
  }
  const opts = arr(f.options)
  switch (f.fieldType) {
    case 'select':
      return (
        <div className={cx('c-field', req && 'is-required')}>
          <label className="c-label" htmlFor={id}>
            {f.label}
          </label>
          {hint}
          <select className="c-select" {...common} defaultValue={opts.find((o: Any) => o.checked)?.value ?? (f.emptyOption || f.placeholder ? '' : undefined)}>
            {(f.emptyOption || f.placeholder) && <option value="">{f.emptyOption || f.placeholder}</option>}
            {opts.map((o: Any, i) => (
              <option value={o.value} key={o.id || i}>
                {o.label}
              </option>
            ))}
          </select>
          {req && <FieldError id={id} msg={msg} />}
        </div>
      )
    case 'radio':
      return (
        <fieldset className={cx('c-field', req && 'is-required')}>
          <legend className="c-label">{f.label}</legend>
          {hint}
          <div className="c-radios">
            {opts.map((o: Any, i) => (
              <div className="c-radio" key={o.id || i}>
                <input
                  className="c-radio__input"
                  type="radio"
                  id={`${id}-${i + 1}`}
                  name={f.name}
                  value={o.value}
                  defaultChecked={Boolean(o.checked) || undefined}
                  required={req && i === 0 ? true : undefined}
                  data-error={req && i === 0 ? msg : undefined}
                />
                <label className="c-radio__label" htmlFor={`${id}-${i + 1}`}>
                  {o.label}
                </label>
              </div>
            ))}
          </div>
          {req && <FieldError id={`${id}-1`} msg={msg} />}
        </fieldset>
      )
    case 'checkboxes':
      return (
        <fieldset className={cx('c-field', req && 'is-required')}>
          <legend className="c-label">{f.label}</legend>
          {hint}
          <div className="p-checks">
            {opts.map((o: Any, i) => (
              <div className="c-check" key={o.id || i}>
                <input className="c-check__input" type="checkbox" id={`${id}-${str(o.value) || i + 1}`} name={f.name} value={o.value} defaultChecked={Boolean(o.checked) || undefined} />
                <label className="c-check__label" htmlFor={`${id}-${str(o.value) || i + 1}`}>
                  {o.label}
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      )
    case 'textarea':
      return (
        <div className={cx('c-field', req && 'is-required')}>
          <label className="c-label" htmlFor={id}>
            {f.label}
          </label>
          {hint}
          <textarea className="c-textarea" rows={Number(f.rows) || 6} maxLength={Number(f.maxLength) || undefined} placeholder={f.placeholder || undefined} {...common}></textarea>
          {req && <FieldError id={id} msg={msg} />}
        </div>
      )
    case 'file':
      return (
        <div className={cx('c-field p-file', req && 'is-required')}>
          <label className="c-label" htmlFor={id}>
            {f.label}
          </label>
          {hint}
          <input className="c-input" type="file" accept={f.accept || undefined} {...common} />
          {req && <FieldError id={id} msg={msg} />}
        </div>
      )
    case 'checkbox':
      return (
        <div className="c-field">
          {hint}
          <div className="c-check">
            <input className="c-check__input" type="checkbox" {...common} defaultChecked={opts.some((o: Any) => o.checked) || undefined} />
            <label className="c-check__label" htmlFor={id}>
              {f.label}
              {f.linkLabel && f.linkUrl && (
                <>
                  {' '}
                  <A className="u-ul u-ul--on" href={f.linkUrl}>
                    {f.linkLabel}
                  </A>
                </>
              )}
              {req && <span className="u-sr-only"> (required)</span>}
            </label>
          </div>
          {req && <FieldError id={id} msg={msg} />}
        </div>
      )
    default:
      return (
        <div className={cx('c-field', req && 'is-required')}>
          <label className="c-label" htmlFor={id}>
            {f.label}
          </label>
          {hint}
          <input
            className="c-input"
            type={f.fieldType === 'email' || f.fieldType === 'tel' ? f.fieldType : undefined}
            spellCheck={f.fieldType === 'email' ? false : undefined}
            maxLength={Number(f.maxLength) || undefined}
            placeholder={f.placeholder || undefined}
            {...common}
          />
          {req && <FieldError id={id} msg={msg} />}
        </div>
      )
  }
}

/** "Fields marked * are required." with the asterisk as aria-hidden + sr-only text (proto contact). */
function RequiredNote({ text }: { text: string }) {
  const [pre, ...rest] = text.split('*')
  if (!rest.length) return <p className="p-form-note u-mb-lg">{text}</p>
  return (
    <p className="p-form-note u-mb-lg">
      {pre}
      <span aria-hidden="true">*</span>
      <span className="u-sr-only">with an asterisk</span>
      {rest.join('*')}
    </p>
  )
}

export function UqContactFormBlock({ block: b, ctx }: P) {
  const prefix = str(b.idPrefix) || ctx.uid
  const fields = arr(b.fields)
  const anyReq = fields.some((f: Any) => f.required)
  const title = str(b.panelTitle) || str(b.head?.title)
  const hid = title ? `${prefix}-form-title` : undefined
  const rows: Any[][] = []
  for (const f of fields) {
    const last = rows[rows.length - 1]
    if (f.halfWidth && last && last.length === 1 && last[0].halfWidth) last.push(f)
    else rows.push([f])
  }
  const hasBody = hasRich(b.successBody)
  const inner = (
    <>
      {title && (
        <h2 className={b.panel === false ? 'u-heading' : 'p-panel__title'} id={hid}>
          {title}
        </h2>
      )}
      {b.head?.intro && <p className="c-section-head__intro u-mb-sm">{b.head.intro}</p>}
      <UqRich data={b.intro} className="c-prose u-mb-lg" />
      {anyReq && b.requiredNote !== '' && <RequiredNote text={str(b.requiredNote) || 'Fields marked * are required.'} />}
      <div
        className="c-notice c-notice--error p-error-summary u-mb-lg"
        id={`${prefix}-errors`}
        role="alert"
        aria-labelledby={`${prefix}-errors-title`}
        tabIndex={-1}
        data-error-summary=""
        hidden
      >
        <h3 className="p-error-summary__title" id={`${prefix}-errors-title`}>
          <Icon name="alert" />
          {b.errorTitle || 'There is a problem'}
        </h3>
        <ul></ul>
      </div>
      <form
        className="c-form"
        id={`${prefix}-form`}
        action={b.action || '#'}
        method={b.method === 'get' ? 'get' : 'post'}
        encType={fields.some((f: Any) => f.fieldType === 'file') ? 'multipart/form-data' : undefined}
        noValidate
        data-demo-form=""
        data-error-summary={`#${prefix}-errors`}
        data-form-success={`#${prefix}-success`}
      >
        {rows.map((r, i) =>
          r.length === 2 || r[0].halfWidth ? (
            <div className="c-form__row c-form__row--2" key={i}>
              {r.map((f, j) => (
                <FormField f={f} prefix={prefix} fallbackError={b.errorMessage} key={j} />
              ))}
            </div>
          ) : (
            <FormField f={r[0]} prefix={prefix} fallbackError={b.errorMessage} key={i} />
          ),
        )}
        <div className="c-form__actions">
          <button className="c-btn c-btn--primary" type="submit">
            {b.submitLabel || 'Send enquiry'} <Icon name={b.submitIcon || 'chevron-right'} />
          </button>
          {b.showReset !== false && (
            <button className="c-btn c-btn--secondary" type="reset">
              {b.resetLabel || 'Clear form'}
            </button>
          )}
        </div>
      </form>
      <div className="c-notice p-form-success" id={`${prefix}-success`} role="status" tabIndex={-1} data-form-success="" hidden>
        <h3 className="p-form-success__title">
          <Icon name="check" className="c-icon--md" />
          {b.successTitle || b.successMessage || 'Thank you for your enquiry. We will reply shortly.'}
        </h3>
        {hasBody ? <UqRich data={b.successBody} bare /> : b.successTitle && b.successMessage ? <p>{b.successMessage}</p> : null}
        {b.restartLabel && (
          <p>
            <button className="c-text-link" type="button" data-form-restart="">
              <span className="u-ul">{b.restartLabel}</span>
              <Icon name="chevron-circle-right" />
            </button>
          </p>
        )}
      </div>
    </>
  )
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={hid}>
      {b.panel === false ? <div {...rv(revealOn(b.sec) && !ctx.nested)}>{inner}</div> : <div className="p-panel" {...rv(revealOn(b.sec) && !ctx.nested)}>{inner}</div>}
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * uqSidenav — .c-sidenav (mobile disclosure) + optional .c-toc
 * ---------------------------------------------------------------------------------------- */
export function UqSidenavBlock({ block: b, ctx }: P) {
  const uid = ctx.uid
  const cur = (it: Any) => Boolean(it.isCurrent)
  const titleId = `${uid}-sidenav-title`
  const panelId = `${uid}-sidenav-panel`
  const toc = arr(b.tocItems)
  const navs = (
    <div className={b.sticky ? 'uq-sticky' : undefined}>
        <nav className="c-sidenav" aria-labelledby={titleId}>
          <button className="c-sidenav__toggle" type="button" data-disclosure="" aria-controls={panelId} aria-expanded="false">
            {b.mobileToggle || 'In this section'} <Icon name="chevron-down" />
          </button>
          <div className="c-sidenav__panel" id={panelId}>
            <h2 className="c-sidenav__title" id={titleId}>
              {b.sectionUrl ? (
                <A className="u-ul" href={b.sectionUrl}>
                  {b.sectionTitle}
                </A>
              ) : (
                b.sectionTitle
              )}
            </h2>
            <ul className="c-sidenav__list">
              {arr(b.navItems).map((it: Any, i) => (
                <li key={it.id || i}>
                  <A className="c-sidenav__link" href={it.url} aria-current={cur(it) ? 'page' : undefined}>
                    {it.label}
                  </A>
                  {arr(it.subItems).length > 0 && (
                    <ul className="c-sidenav__sub">
                      {arr(it.subItems).map((s: Any, j) => (
                        <li key={s.id || j}>
                          <A className="c-sidenav__link" href={s.url} aria-current={cur(s) ? 'page' : undefined}>
                            {s.label}
                          </A>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>
        {b.showToc && toc.length > 0 && (
          <nav className="c-toc u-mt-lg" aria-labelledby={`${uid}-toc-title`}>
            <h2 className="c-toc__title" id={`${uid}-toc-title`}>
              {b.tocTitle || 'On this page'}
            </h2>
            <ol>
              {toc.map((t: Any, i) => (
                <li key={t.id || i}>
                  <a className="u-ul" href={t.url}>
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
    </div>
  )
  // Nested in an uqColumns aside: the column already is the <aside>.
  if (ctx.nested) return <Section sec={b.sec} head={b.head} ctx={ctx}>{navs}</Section>
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <aside aria-label="Section navigation" {...rv(revealOn(b.sec))}>
        {navs}
      </aside>
    </Section>
  )
}
