/** Template 4 content blocks (prose, heading, figure, quote, stats, key facts, notice, video,
 *  table, text split, feature, CTA band, search band, map). */
import React from 'react'
import { A, Btn, BtnGroup, Icon, Img, MetaList, Tags, arr, cx, isVideo, mediaUrl, slugify, str, type Any } from '../lib'
import { UqRich } from '../UqRichText'
import { HIDE, Section, SearchBand, revealOn, rv, rvs, type Ctx } from '../parts'

type P = { block: Any; ctx: Ctx }

/* uqRichText → .c-prose (size / width) */
export function UqRichTextBlock({ block: b, ctx }: P) {
  // Inside a shared .c-prose column: bare nodes; the chunk's anchor is the id of its first h2.
  if (ctx.inProse) return <UqRich data={b.body} bare firstH2Id={str(b.sec?.anchor) || undefined} />
  const cls = cx('c-prose', b.size === 'small' && 'c-prose--small', b.width === 'measure' && 'u-measure')
  const prose = <UqRich data={b.body} className={cls} />
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      {b.width === 'col8' ? (
        <div className="l-grid">
          <div className="lg-col-8">{prose}</div>
        </div>
      ) : (
        prose
      )}
    </Section>
  )
}

/* uqHeading → h2/h3/h4.u-heading (+ .hN visual size, spacing) */
export function UqHeadingBlock({ block: b, ctx }: P) {
  const Tag = (['h2', 'h3', 'h4'].includes(b.level) ? b.level : 'h2') as 'h2'
  const size = b.size && b.size !== 'auto' && b.size !== b.level ? b.size : null
  const mt = b.spaceAbove === 'lg' ? 'u-mt-lg' : b.spaceAbove === 'xl' ? 'u-mt-xl' : null
  const anchor = str(b.sec?.anchor)
  if (ctx.nested) {
    // proto: <h2 class="u-heading u-mt-xl" id="event-speakers"> / <h3 class="h5 u-heading u-mt-lg">
    return (
      <Tag className={cx(size, 'u-heading', mt, HIDE[str(b.sec?.hideOn)])} id={anchor || undefined}>
        {b.text}
      </Tag>
    )
  }
  const id = anchor ? `${anchor}-title` : slugify(str(b.text)) || `${ctx.uid}-h`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <Tag className={cx(size, 'u-heading', mt)} id={id} {...rv(revealOn(b.sec))}>
        {b.text}
      </Tag>
    </Section>
  )
}

/* uqFigure → figure + figcaption (plain prose caption or .c-figure-caption bar) */
export function UqFigureBlock({ block: b, ctx }: P) {
  const caption = str(b.caption) || str(b.image?.caption)
  const imgStyle = b.rounded === false ? { borderRadius: 0 } : { borderRadius: 'var(--radius-fl)' }
  const bar = b.captionStyle === 'bar'
  const img = <Img media={b.image} size="hero" />
  if (ctx.inProse) {
    return (
      <figure>
        {b.rounded === false ? <Img media={b.image} size="hero" style={{ borderRadius: 0 }} /> : img}
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    )
  }
  return (
    <Section sec={b.sec} ctx={ctx}>
      {bar ? (
        <figure {...rv(revealOn(b.sec))}>
          <div style={{ overflow: 'hidden', ...(caption ? { borderRadius: b.rounded === false ? 0 : 'var(--radius-fl) var(--radius-fl) 0 0' } : imgStyle) }}>
            {img}
          </div>
          {caption && (
            <figcaption className="c-figure-caption c-figure-caption--attached" style={b.rounded === false ? { borderRadius: 0 } : undefined}>
              <Icon name="info" />
              {caption}
            </figcaption>
          )}
        </figure>
      ) : (
        <div className="c-prose" {...rv(revealOn(b.sec))}>
          <figure style={{ marginBlock: 0 }}>
            <div style={{ overflow: 'hidden', ...imgStyle }}>{img}</div>
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        </div>
      )}
    </Section>
  )
}

/* uqQuote → figure.c-quote (inline) / .c-quote--feature (panel with quote mark) */
export function QuoteFigure({ b, reveal }: { b: Any; reveal: boolean }) {
  const paras = str(b.quote)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const feature = b.variant === 'feature'
  return (
    <figure className={cx('c-quote', feature && 'c-quote--feature')} data-theme={feature ? b.theme || 'dark' : undefined} {...rv(reveal)}>
      {feature && <Icon name="quote" className="c-quote__mark" />}
      <blockquote>
        {paras.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </blockquote>
      {b.cite && <figcaption className="c-quote__cite">{b.cite}</figcaption>}
    </figure>
  )
}
export function UqQuoteBlock({ block: b, ctx }: P) {
  if (ctx.inProse || (ctx.nested && b.variant === 'feature')) return <QuoteFigure b={b} reveal={ctx.inProse ? false : revealOn(b.sec)} />
  return (
    <Section sec={b.sec} ctx={ctx}>
      {b.variant === 'feature' ? (
        <QuoteFigure b={b} reveal={revealOn(b.sec)} />
      ) : (
        <div className="c-prose">
          <QuoteFigure b={b} reveal={revealOn(b.sec)} />
        </div>
      )}
    </Section>
  )
}

/* uqStats → .c-stats > .c-stat */
export function UqStatsBlock({ block: b, ctx }: P) {
  const band = b.style === 'band'
  const photo = band ? mediaUrl(b.image) : ''
  const stats = (
    <>
      <div className={cx('c-stats', band && 'uq-stats--band')} {...rvs(revealOn(b.sec))}>
        {arr(b.items).map((s: Any, i) => (
          <div className="c-stat" key={s.id || i}>
            <span className="c-stat__value">
              {s.prefix && <span className="uq-stat__affix">{s.prefix}</span>}
              {s.value}
              {s.suffix && <span className="uq-stat__affix">{s.suffix}</span>}
            </span>
            <span className="c-stat__label">{s.label}</span>
            {s.source && <span className="uq-stat__source">{s.source}</span>}
          </div>
        ))}
      </div>
      {b.cta?.url && b.cta?.label && (
        <div className="uq-center u-mt-lg">
          <Btn href={b.cta.url} newTab={b.cta.newTab} label={b.cta.label} icon={b.cta.icon || 'chevron-right'} variant={band ? 'secondary' : 'primary'} />
        </div>
      )}
    </>
  )
  if (!band) {
    return (
      <Section sec={b.sec} head={b.head} ctx={ctx}>
        {stats}
      </Section>
    )
  }
  // Template 3 big-number band: always dark; the optional photo sits behind a navy scrim.
  return (
    <Section sec={{ ...(b.sec || {}), band: 'navy', theme: 'dark' }} head={b.head} ctx={ctx}>
      {photo && (
        <div className="uq-band-media" aria-hidden="true">
          <Img media={b.image} decorative size="hero" />
        </div>
      )}
      {stats}
    </Section>
  )
}

/* uqKeyFacts → dl.p-keyfacts (course detail) */
export function UqKeyFactsBlock({ block: b, ctx }: P) {
  const sr = str(b.srTitle)
  const id = `${ctx.uid}-keyfacts`
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx} labelledBy={!b.head?.title && sr ? id : undefined}>
      {!b.head?.title && sr && (
        <h2 className="u-sr-only" id={id}>
          {sr}
        </h2>
      )}
      <dl className="p-keyfacts" {...rv(revealOn(b.sec))}>
        {arr(b.items).map((f: Any, i) => (
          <div key={f.id || i}>
            <dt>
              <Icon name={f.icon} />
              {f.label}
            </dt>
            <dd>
              {f.value}
              {f.note && <small>{f.note}</small>}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/* uqNotice → .c-notice (info / warning / error / success) */
export function Notice({ b, className }: { b: Any; className?: string }) {
  const v = str(b.variant) || 'info'
  if (v === 'success') {
    return (
      <div className={cx('c-notice p-form-success', className)} role="status">
        <h3 className="p-form-success__title">
          <Icon name={b.icon || 'check'} className="c-icon--md" />
          {b.title || b.text}
        </h3>
        {b.title && <p>{b.text}</p>}
      </div>
    )
  }
  const icon = b.icon || (v === 'info' ? 'info' : 'alert')
  return (
    <div className={cx('c-notice', v === 'warning' && 'c-notice--warning', v === 'error' && 'c-notice--error', className)} role={v === 'error' ? 'alert' : 'note'}>
      <Icon name={icon} />
      {b.title ? (
        <div>
          <h3 className="h6 u-mb-0" style={{ color: 'inherit' }}>
            {b.title}
          </h3>
          <p>{b.text}</p>
        </div>
      ) : (
        <p>{b.text}</p>
      )}
    </div>
  )
}
export function UqNoticeBlock({ block: b, ctx }: P) {
  if (ctx.inProse) return <Notice b={b} />
  return (
    <Section sec={b.sec} ctx={ctx}>
      <Notice b={b} />
    </Section>
  )
}

/* uqVideo → figure > .c-video (poster + play) + .c-figure-caption; optional 8/4 side text */
export function embedSrc(url: string) {
  const u = url.trim()
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`
  return u
}
export function VideoFigure({ b, className }: { b: Any; className?: string }) {
  const file = b.sourceType === 'file' ? mediaUrl(b.file) : ''
  const embed = b.sourceType !== 'file' && b.embedUrl ? embedSrc(str(b.embedUrl)) : ''
  const poster = mediaUrl(b.poster)
  const label = b.playLabel || 'Play video'
  const t = b.transcript
  return (
    <figure className={className}>
      <div className="c-video" data-theme="dark" data-video-embed={embed || undefined} data-video-file={file || undefined} data-video-title={label}>
        {poster ? (
          <>
            <Img media={b.poster} decorative size="hero" />
            <button className="c-btn c-btn--primary c-btn--round c-video__play" type="button" aria-label={label}>
              <Icon name="play" className="c-icon--md" />
            </button>
          </>
        ) : embed ? (
          <iframe src={embed} title={label} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy"></iframe>
        ) : file ? (
          <video src={file} controls preload="metadata" aria-label={label}></video>
        ) : null}
      </div>
      {(b.caption || (t?.url && t?.label)) && (
        <figcaption className="c-figure-caption">
          <Icon name="info" />
          <span>
            {b.caption}
            {t?.url && t?.label && (
              <>
                {b.caption ? ' ' : ''}
                <A className="u-ul--on u-ul" href={t.url} newTab={t.newTab}>
                  {t.label}
                </A>
              </>
            )}
          </span>
        </figcaption>
      )}
    </figure>
  )
}
export function UqVideoBlock({ block: b, ctx }: P) {
  const side = b.layout === 'withText'
  if (ctx.inProse && !side) return <VideoFigure b={b} />
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      {side ? (
        <div className="l-grid l-grid--gap-lg" {...rv(revealOn(b.sec))}>
          <VideoFigure b={b} className="lg-col-8" />
          <div className="lg-col-4">
            {b.sideTitle && <h3 className="u-heading">{b.sideTitle}</h3>}
            <UqRich data={b.sideBody} className="c-prose c-prose--small" />
            <Tags tags={b.sideTags} className="u-mt-sm" />
          </div>
        </div>
      ) : ctx.nested ? (
        <VideoFigure b={b} />
      ) : (
        <div {...rv(revealOn(b.sec))}>
          <VideoFigure b={b} />
        </div>
      )}
    </Section>
  )
}

/* uqTable → .c-table-wrap > table.c-table */
export function Table({ b }: { b: Any }) {
  const cols = arr(b.columns)
  const rowHead = b.rowHeaders !== false
  const defaultVAlign = b.verticalAlign && b.verticalAlign !== 'default' ? b.verticalAlign : 'top'
  const defaultHAlign = b.align && b.align !== 'default' ? b.align : undefined

  return (
    // Scrolls sideways on small screens: focusable + named so keyboard users can scroll it too.
    <div className="c-table-wrap" tabIndex={0} role="region" aria-label={str(b.caption) || 'Table'}>
      <table className="c-table">
        {b.caption && <caption>{b.caption}</caption>}
        {cols.length > 0 && (
          <thead>
            <tr>
              {cols.map((c: Any, i) => (
                <th scope="col" key={c.id || i}>
                  {c.text}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {arr(b.rows).map((r: Any, i) => {
            const rowVAlign = r.verticalAlign && r.verticalAlign !== 'default' ? r.verticalAlign : defaultVAlign
            const rowHAlign = r.align && r.align !== 'default' ? r.align : defaultHAlign

            return (
              <tr key={r.id || i}>
                {arr(r.cells).map((c: Any, j) => {
                  const cellVAlign = c.verticalAlign && c.verticalAlign !== 'default' ? c.verticalAlign : rowVAlign
                  const cellHAlign = c.align && c.align !== 'default' ? c.align : rowHAlign

                  const cellStyle: React.CSSProperties = {
                    ...(cellVAlign ? { verticalAlign: cellVAlign } : {}),
                    ...(cellHAlign ? { textAlign: cellHAlign } : {}),
                  }

                  const content = c.url ? <A href={c.url}>{c.text}</A> : c.text
                  return rowHead && j === 0 ? (
                    <th scope="row" key={c.id || j} style={Object.keys(cellStyle).length ? cellStyle : undefined}>
                      {content}
                    </th>
                  ) : (
                    <td key={c.id || j} style={Object.keys(cellStyle).length ? cellStyle : undefined}>
                      {content}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
export function UqTableBlock({ block: b, ctx }: P) {
  if (ctx.inProse) return <Table b={b} />
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className="c-prose" {...rv(revealOn(b.sec))}>
        <Table b={b} />
      </div>
    </Section>
  )
}

/* uqTextSplit → .c-text-split (h2 4fr / prose 8fr) */
export function UqTextSplitBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className="c-text-split" {...rv(revealOn(b.sec))}>
        <h2 className="c-text-split__title" id={id}>
          {b.title}
        </h2>
        <div className="c-prose">
          <UqRich data={b.body} bare />
          <BtnGroup buttons={b.buttons} />
        </div>
      </div>
    </Section>
  )
}

/* uqFeature → .c-feature (image + dark/light text box) */
export function UqFeatureBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className={cx('c-feature', b.reverse && 'c-feature--reverse')} data-theme={b.theme || 'dark'} {...rv(revealOn(b.sec))}>
        {mediaUrl(b.image) ? (
          <div className="c-feature__media">
            <Img media={b.image} size="hero" />
          </div>
        ) : (
          // no image (or its file is missing): the Template 1 connected-lines pattern panel keeps the split
          <div className="c-feature__media uq-pattern" aria-hidden="true"></div>
        )}
        <div className="c-feature__body">
          <h2 className="c-feature__title" id={id}>
            {b.title}
          </h2>
          <UqRich data={b.body} className="c-prose" />
          <MetaList rows={b.contact} className="c-profile__contact" />
          <ChevLinks items={b.links} className="uq-chev--cols" />
          {b.cta?.url && b.cta?.label && (
            <Btn href={b.cta.url} newTab={b.cta.newTab} label={b.cta.label} icon={b.cta.icon || 'chevron-right'} className="c-feature__cta" />
          )}
        </div>
      </div>
    </Section>
  )
}

/* uqCtaBand → .c-cta-band */
export function UqCtaBandBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  // Template 3 photo / video band: the media fills the box behind a scrim; the video has a pause button.
  const video = isVideo(b.video) ? mediaUrl(b.video) : ''
  const photo = !video && mediaUrl(b.image) ? b.image : null
  const media = Boolean(video || photo)
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className={cx('c-cta-band', media && 'uq-cta-band--media')} data-theme={media ? 'dark' : b.theme || 'dark'} {...rv(revealOn(b.sec))}>
        {video ? (
          <video className="uq-cta-band__media" src={video} poster={mediaUrl(b.image) || undefined} autoPlay muted loop playsInline aria-hidden="true" data-uq-video="" />
        ) : (
          photo && <Img media={photo} className="uq-cta-band__media" decorative size="hero" />
        )}
        <h2 className="c-cta-band__title" id={id}>
          {b.title}
        </h2>
        <div className="c-cta-band__body">
          {b.text && <p>{b.text}</p>}
          {(b.button?.url || b.secondary?.url) && (
            <div className="c-btn-group">
              {b.button?.url && b.button?.label && <Btn href={b.button.url} newTab={b.button.newTab} label={b.button.label} icon={b.button.icon || 'chevron-right'} />}
              {b.secondary?.url && b.secondary?.label && <Btn href={b.secondary.url} newTab={b.secondary.newTab} label={b.secondary.label} icon={b.secondary.icon || 'chevron-right'} variant="secondary" />}
            </div>
          )}
        </div>
        {video && <VideoToggle />}
      </div>
    </Section>
  )
}

/** Pause / play for a decorative background video (Template 3); wired by the runtime (`data-uq-video-toggle`). */
export function VideoToggle() {
  return (
    <button type="button" className="uq-media-toggle" data-uq-video-toggle="" aria-label="Pause background video" aria-pressed="false">
      <Icon name="pause" className="uq-i--pause" />
      <Icon name="play" className="uq-i--play" />
    </button>
  )
}

/** Chevron link list (Template 1 "chevron links" / Template 3 link rows). */
export function ChevLinks({ items, className }: { items: unknown; className?: string }) {
  const list = arr(items).filter((l: Any) => l?.url && l?.label)
  if (!list.length) return null
  return (
    <ul className={cx('uq-chev', className)}>
      {list.map((l: Any, i) => (
        <li key={l.id || i}>
          <A href={l.url} newTab={l.newTab}>
            {l.label}
            <span className="uq-chev__icon" aria-hidden="true">
              <Icon name={l.newTab ? 'external' : 'chevron-right'} />
              {!l.newTab && <Icon name="chevron-right" />}
            </span>
          </A>
        </li>
      ))}
    </ul>
  )
}

/* uqQuotes → Template 3 "Faces & voices" quote carousel (slides switch via the avatar buttons) */
export function UqQuotesBlock({ block: b, ctx }: P) {
  const items = arr(b.items).filter((q: Any) => q?.quote)
  if (!items.length) return null
  const many = items.length > 1
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className="uq-quotes" data-uq-slider={many ? 'manual' : undefined} aria-roledescription={many ? 'carousel' : undefined} aria-label={many ? str(b.head?.title) || 'Testimonials' : undefined} {...rv(revealOn(b.sec))}>
        {items.map((q: Any, i) => (
          <figure key={q.id || i} className={cx('uq-quote', i === 0 && 'is-active', !mediaUrl(q.image) && 'uq-quote--text')} data-uq-slide="" aria-roledescription={many ? 'slide' : undefined} aria-label={many ? `${i + 1} of ${items.length}` : undefined}>
            {mediaUrl(q.image) && (
              <div className="uq-quote__photo">
                <Img media={q.image} decorative size="card" />
              </div>
            )}
            <div className="uq-quote__body">
              <Icon name="quote" className="uq-quote__mark" />
              <blockquote>
                <p>{q.quote}</p>
              </blockquote>
              {(q.name || q.role) && (
                <figcaption>
                  {q.name && <strong>{q.name}</strong>} {q.role && <span>{q.role}</span>}
                </figcaption>
              )}
            </div>
          </figure>
        ))}
        {many && (
          <div className="uq-quotes__thumbs">
            {items.map((q: Any, i) => (
              <button key={q.id || i} type="button" className={cx('uq-thumb', i === 0 && 'is-active')} data-uq-go={i} aria-label={`Show quote ${i + 1}${q.name ? ` from ${q.name}` : ''}`} aria-current={i === 0 ? 'true' : undefined}>
                {mediaUrl(q.image) ? <Img media={q.image} decorative size="thumbnail" /> : <span>{i + 1}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </Section>
  )
}

/* uqDivider → hr */
export function UqDividerBlock({ block: b, ctx }: P) {
  return (
    <Section sec={{ ...(b.sec || {}), padding: b.sec?.padding || 'sm' }} ctx={ctx}>
      <hr className="uq-divider" />
    </Section>
  )
}

/* uqSearchBand → .c-search-band (course / job search) */
export function UqSearchBandBlock({ block: b, ctx }: P) {
  const sec = b.sec || {}
  // proto about page: the course search sits between bands in <div class="u-mt-sm u-mb-sm" data-reveal>
  // (CONTRACT: imported as sec.padding = 'sm' on the page band).
  if (!ctx.nested && sec.padding === 'sm' && (!sec.band || sec.band === 'page') && !sec.flushTop) {
    return (
      <div className={cx('u-mt-sm u-mb-sm', HIDE[str(sec.hideOn)])} id={str(sec.anchor) || undefined} data-theme={sec.theme === 'light' || sec.theme === 'dark' ? sec.theme : undefined} {...rv(revealOn(sec))}>
        <SearchBand s={b} />
      </div>
    )
  }
  return (
    <Section sec={b.sec} ctx={ctx} container={false}>
      <SearchBand s={b} reveal={revealOn(b.sec)} flushBottom={ctx.nextContinues} />
    </Section>
  )
}


/* uqGateway → "Start your journey: [select] Explore" bar (Template 1 audience gateway). The runtime sends
   the visitor to the chosen page; without JS the destinations are listed as links. */
export function UqGatewayBlock({ block: b, ctx }: P) {
  const options = arr(b.options).filter((o: Any) => o?.label && o?.url)
  if (!options.length) return null
  const id = `${ctx.uid}-gateway`
  const hide = HIDE[str(b.sec?.hideOn)]
  return (
    <section className={cx('uq-gateway', hide)} id={str(b.sec?.anchor) || undefined} data-theme="dark" aria-label={str(b.title) || 'Find your way'}>
      <div className="l-container">
        <form className="uq-gateway__form" action={options[0].url} method="get" data-uq-gateway="">
          <label className="uq-gateway__label" htmlFor={id}>
            {b.title || 'Start your journey:'}
          </label>
          <span className="uq-gateway__select">
            <select id={id} defaultValue={options[0].url}>
              {options.map((o: Any, i) => (
                <option key={o.id || i} value={o.url} data-new-tab={o.newTab ? '' : undefined}>
                  {o.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" />
          </span>
          <button className="c-btn c-btn--primary" type="submit">
            {b.buttonLabel || 'Explore'} <Icon name="chevron-right" />
          </button>
        </form>
        <noscript>
          <ul className="uq-gateway__links">
            {options.map((o: Any, i) => (
              <li key={o.id || i}>
                <A className="u-ul" href={o.url}>
                  {o.label}
                </A>
              </li>
            ))}
          </ul>
        </noscript>
      </div>
    </section>
  )
}
