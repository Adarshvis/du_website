/** Template 2 content blocks (prose, heading, figure, quote, stats, key facts, notice, video,
 *  table, text split, feature, CTA band, search band, map). */
import React from 'react'
import { A, Btn, BtnGroup, Icon, Img, MetaList, Tags, arr, cx, mediaUrl, slugify, str, type Any } from '../lib'
import { OxRich } from '../OxRichText'
import { HIDE, Section, SearchBand, revealOn, rv, rvs, type Ctx } from '../parts'

type P = { block: Any; ctx: Ctx }

/* oxRichText → .c-prose (size / width) */
export function OxRichTextBlock({ block: b, ctx }: P) {
  // Inside a shared .c-prose column: bare nodes; the chunk's anchor is the id of its first h2.
  if (ctx.inProse) return <OxRich data={b.body} bare firstH2Id={str(b.sec?.anchor) || undefined} />
  const cls = cx('c-prose', b.size === 'small' && 'c-prose--small', b.width === 'measure' && 'u-measure')
  const prose = <OxRich data={b.body} className={cls} />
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

/* oxHeading → h2/h3/h4.u-heading (+ .hN visual size, spacing) */
export function OxHeadingBlock({ block: b, ctx }: P) {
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

/* oxFigure → figure + figcaption (plain prose caption or .c-figure-caption bar) */
export function OxFigureBlock({ block: b, ctx }: P) {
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

/* oxQuote → figure.c-quote (inline) / .c-quote--feature (panel with quote mark) */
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
export function OxQuoteBlock({ block: b, ctx }: P) {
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

/* oxStats → .c-stats > .c-stat */
export function OxStatsBlock({ block: b, ctx }: P) {
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className="c-stats" {...rvs(revealOn(b.sec))}>
        {arr(b.items).map((s: Any, i) => (
          <div className="c-stat" key={s.id || i}>
            <span className="c-stat__value">{s.value}</span>
            <span className="c-stat__label">{s.label}</span>
          </div>
        ))}
      </div>
    </Section>
  )
}

/* oxKeyFacts → dl.p-keyfacts (course detail) */
export function OxKeyFactsBlock({ block: b, ctx }: P) {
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

/* oxNotice → .c-notice (info / warning / error / success) */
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
export function OxNoticeBlock({ block: b, ctx }: P) {
  if (ctx.inProse) return <Notice b={b} />
  return (
    <Section sec={b.sec} ctx={ctx}>
      <Notice b={b} />
    </Section>
  )
}

/* oxVideo → figure > .c-video (poster + play) + .c-figure-caption; optional 8/4 side text */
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
export function OxVideoBlock({ block: b, ctx }: P) {
  const side = b.layout === 'withText'
  if (ctx.inProse && !side) return <VideoFigure b={b} />
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      {side ? (
        <div className="l-grid l-grid--gap-lg" {...rv(revealOn(b.sec))}>
          <VideoFigure b={b} className="lg-col-8" />
          <div className="lg-col-4">
            {b.sideTitle && <h3 className="u-heading">{b.sideTitle}</h3>}
            <OxRich data={b.sideBody} className="c-prose c-prose--small" />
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

/* oxTable → .c-table-wrap > table.c-table */
export function Table({ b }: { b: Any }) {
  const cols = arr(b.columns)
  const rowHead = b.rowHeaders !== false
  const defaultVAlign = b.verticalAlign && b.verticalAlign !== 'default' ? b.verticalAlign : 'top'
  const defaultHAlign = b.align && b.align !== 'default' ? b.align : undefined

  return (
    <div className="c-table-wrap">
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
export function OxTableBlock({ block: b, ctx }: P) {
  if (ctx.inProse) return <Table b={b} />
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      <div className="c-prose" {...rv(revealOn(b.sec))}>
        <Table b={b} />
      </div>
    </Section>
  )
}

/* oxTextSplit → .c-text-split (h2 4fr / prose 8fr) */
export function OxTextSplitBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className="c-text-split" {...rv(revealOn(b.sec))}>
        <h2 className="c-text-split__title" id={id}>
          {b.title}
        </h2>
        <div className="c-prose">
          <OxRich data={b.body} bare />
          <BtnGroup buttons={b.buttons} />
        </div>
      </div>
    </Section>
  )
}

/* oxFeature → .c-feature (image + dark/light text box) */
export function OxFeatureBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className={cx('c-feature', b.reverse && 'c-feature--reverse')} data-theme={b.theme || 'dark'} {...rv(revealOn(b.sec))}>
        {b.image && (
          <div className="c-feature__media">
            <Img media={b.image} size="hero" />
          </div>
        )}
        <div className="c-feature__body">
          <h2 className="c-feature__title" id={id}>
            {b.title}
          </h2>
          <OxRich data={b.body} className="c-prose" />
          <MetaList rows={b.contact} className="c-profile__contact" />
          {b.cta?.url && b.cta?.label && (
            <Btn href={b.cta.url} newTab={b.cta.newTab} label={b.cta.label} icon={b.cta.icon || 'chevron-right'} className="c-feature__cta" />
          )}
        </div>
      </div>
    </Section>
  )
}

/* oxCtaBand → .c-cta-band */
export function OxCtaBandBlock({ block: b, ctx }: P) {
  const id = `${ctx.uid}-title`
  return (
    <Section sec={b.sec} ctx={ctx} labelledBy={id}>
      <div className="c-cta-band" data-theme={b.theme || 'dark'} {...rv(revealOn(b.sec))}>
        <h2 className="c-cta-band__title" id={id}>
          {b.title}
        </h2>
        <div className="c-cta-band__body">
          {b.text && <p>{b.text}</p>}
          {b.button?.url && b.button?.label && <Btn href={b.button.url} newTab={b.button.newTab} label={b.button.label} icon={b.button.icon || 'chevron-right'} />}
        </div>
      </div>
    </Section>
  )
}

/* oxSearchBand → .c-search-band (course / job search) */
export function OxSearchBandBlock({ block: b, ctx }: P) {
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

/* oxMap → figure > .c-map / .p-map (+ pin) + caption with link */
export function MapFigure({ b }: { b: Any }) {
  const contact = b.style === 'contact'
  const x = Number(b.pinX ?? 50)
  const y = Number(b.pinY ?? 50)
  const pinStyle = x !== 50 || y !== 50 ? { left: `${x}%`, top: `${y}%` } : undefined
  const link = b.link
  const hasLink = Boolean(link?.url && link?.label)
  return (
    <figure>
      <div className={contact ? 'p-map' : 'c-map'}>
        <Img media={b.image} />
        {b.showPin !== false && (
          <span className={contact ? 'p-map__pin' : 'c-map__pin'} aria-hidden="true" style={pinStyle}>
            <Icon name="map-pin" />
          </span>
        )}
      </div>
      {(b.caption || hasLink) && (
        <figcaption className="c-figure-caption">
          {contact ? (
            <>
              <Icon name="info" />
              {b.caption}
            </>
          ) : (
            b.caption && <span>{b.caption}</span>
          )}
          {hasLink && (
            <A className="c-text-link" href={link.url} newTab={link.newTab}>
              <span className="u-ul">{link.label}</span>
              <Icon name={link.icon || 'external'} />
            </A>
          )}
        </figcaption>
      )}
    </figure>
  )
}
export function OxMapBlock({ block: b, ctx }: P) {
  return (
    <Section sec={b.sec} head={b.head} ctx={ctx}>
      {ctx.nested ? (
        <MapFigure b={b} />
      ) : (
        <div {...rv(revealOn(b.sec))}>
          <MapFigure b={b} />
        </div>
      )}
    </Section>
  )
}
