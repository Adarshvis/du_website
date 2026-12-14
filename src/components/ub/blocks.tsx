/**
 * Template 3 block renderers (`ub-pages.layout`, also every translated page). Markup uses the `ub-*`
 * classes in public/ub-assets/ub.css; behaviour (sliders, tabs, menus) is public/ub-assets/ub.js,
 * attached by event delegation so it survives client-side navigation. Without JS every slide /
 * tab panel stays reachable (first one shown, the rest stacked) and accordions are native <details>.
 */
import React from 'react'
import { getOxEvents, getOxNews, oxSearch } from '@/lib/payload'
import { UbIcon } from './icons'
import {
  A,
  Btn,
  Btns,
  ChevList,
  DateTile,
  Img,
  Rich,
  Wrap,
  arr,
  cx,
  dateParts,
  eventHref,
  longDate,
  mediaDoc,
  newsHref,
  str,
  type Any,
  type UbCtx,
} from './parts'

const isVid = (m: unknown) => String(mediaDoc(m)?.mimeType || '').startsWith('video')
const H = ({ children, className }: { children: React.ReactNode; className?: string }) => (children ? <h2 className={cx('ub-h2', className)}>{children}</h2> : null)

/* ---------------------------------------------------------------- carousel chrome */
function SliderNav({ count, label, inBox }: { count: number; label: string; inBox?: boolean }) {
  if (count < 2) return null
  return (
    <div className={cx('ub-slider__nav', inBox && 'ub-slider__nav--box')}>
      <div className="ub-dots">
        {Array.from({ length: count }, (_, i) => (
          <button key={i} type="button" className={cx('ub-dot', i === 0 && 'is-active')} data-ub-go={i} aria-label={`${label} ${i + 1}`} aria-current={i === 0 ? 'true' : undefined} />
        ))}
      </div>
      {!inBox && (
        <div className="ub-ctrl">
          <button type="button" data-ub-prev aria-label="Previous slide">
            <UbIcon name="chev-l" />
          </button>
          <button type="button" data-ub-pause aria-label="Pause slideshow" aria-pressed="false">
            <UbIcon name="pause" className="ub-i--pause" />
            <UbIcon name="play" className="ub-i--play" />
          </button>
          <button type="button" data-ub-next aria-label="Next slide">
            <UbIcon name="chev-r" />
          </button>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- heroes */
function HeroSlider({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const slides = arr(b.slides).filter((s: Any) => mediaDoc(s.image) || mediaDoc(s.video))
  if (!slides.length) return null
  return (
    <section className={cx('ub-slider', `ub-slider--${b.height === 'tall' ? 'tall' : 'full'}`)} data-ub-slider={slides.length > 1 ? 'auto' : undefined} aria-roledescription="carousel" aria-label="Featured stories">
      <h1 className="ub-sr">{str(b.srTitle) || ctx.title}</h1>
      {slides.map((s: Any, i) => (
        <div key={s.id || i} className={cx('ub-slide', i === 0 && 'is-active')} data-ub-slide aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
          {isVid(s.video) ? (
            <video className="ub-slide__media" src={mediaDoc(s.video).url} poster={mediaDoc(s.image)?.url} autoPlay muted loop playsInline aria-hidden="true" />
          ) : (
            <Img media={s.image} className="ub-slide__media" size="hero" decorative />
          )}
          <div className="ub-slide__text">
            {s.heading && <p className="ub-slide__h">{s.link?.url ? <A href={s.link.url} newTab={s.link.newTab}>{s.heading}</A> : s.heading}</p>}
          </div>
        </div>
      ))}
      <SliderNav count={slides.length} label="Show slide" />
    </section>
  )
}

function CaptionHero({ b }: { b: Any }) {
  const slides = arr(b.slides).filter((s: Any) => mediaDoc(s.image))
  if (!slides.length) return null
  return (
    <section className="ub-caphero" data-ub-slider={slides.length > 1 ? 'manual' : undefined} aria-roledescription="carousel" aria-label="Highlights">
      {slides.map((s: Any, i) => (
        <div key={s.id || i} className={cx('ub-slide', i === 0 && 'is-active')} data-ub-slide>
          <Img media={s.image} className="ub-slide__media" size="hero" decorative />
          <div className="ub-caphero__box">
            {s.heading && <h2 className="ub-caphero__h">{s.link?.url ? <A href={s.link.url}>{s.heading}</A> : s.heading}</h2>}
            {s.text && <p>{s.text}</p>}
          </div>
        </div>
      ))}
      {slides.length > 1 && (
        <>
          <button type="button" className="ub-caphero__arrow ub-caphero__arrow--prev" data-ub-prev aria-label="Previous">
            <UbIcon name="chev-l" />
          </button>
          <button type="button" className="ub-caphero__arrow ub-caphero__arrow--next" data-ub-next aria-label="Next">
            <UbIcon name="chev-r" />
          </button>
          <SliderNav count={slides.length} label="Show highlight" inBox />
        </>
      )}
    </section>
  )
}

function PageHeader({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const title = str(b.heading) || ctx.title
  if (mediaDoc(b.image) && !ctx.inCol) {
    const hl = str(b.highlight)
    const at = hl ? title.lastIndexOf(hl) : -1
    return (
      <>
        <section className="ub-banner">
          <Img media={b.image} className="ub-banner__img" size="hero" decorative />
          <div className="ub-banner__band">
            <h1>{at >= 0 ? <>{title.slice(0, at)}<span className="ub-ul">{hl}</span>{title.slice(at + hl.length)}</> : title}</h1>
          </div>
        </section>
        {b.lead && (
          <div className="ub-wrap ub-wrap--narrow">
            <p className="ub-lead ub-lead--center">{b.lead}</p>
          </div>
        )}
      </>
    )
  }
  if (!ctx.inCol) {
    return (
      <section className="ub-titleband">
        <div className="ub-wrap ub-wrap--narrow">
          <h1 className="ub-titleband__h">{title}</h1>
          {b.lead && <p className="ub-titleband__lead">{b.lead}</p>}
        </div>
      </section>
    )
  }
  return (
    <Wrap ctx={ctx} className="ub-pagehead">
      <div className="ub-pagehead__row">
        <h1 className="ub-h1">{title}</h1>
        {b.share && (
          <a className="ub-share" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(ctx.path)}`}>
            <UbIcon name="share" /> Share This
          </a>
        )}
      </div>
      {b.lead && <p className="ub-lead">{b.lead}</p>}
    </Wrap>
  )
}

/* ---------------------------------------------------------------- content */
function RichTextB({ b, ctx }: { b: Any; ctx: UbCtx }) {
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx} narrow={b.width === 'narrow'}>
        <H>{b.heading}</H>
        <Rich data={b.body} />
        <Btns items={b.buttons} />
      </Wrap>
    </section>
  )
}

function Intro({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const text = str(b.text)
  const em = str(b.emphasis)
  const at = em ? text.indexOf(em) : -1
  const prompts = arr(b.prompts).filter((p: Any) => p.text)
  return (
    <section className="ub-sec ub-intro" data-ub-reveal>
      <Wrap ctx={ctx}>
        {b.heading && <h2 className="ub-intro__h">{b.heading}</h2>}
        <div className={cx('ub-intro__grid', !prompts.length && 'ub-intro__grid--single')}>
          {prompts.length > 0 && (
            <ul className="ub-intro__prompts">
              {prompts.map((p: Any, i) => (
                <li key={p.id || i}>{p.text}</li>
              ))}
            </ul>
          )}
          <div>
            {text && <p className="ub-intro__text">{at >= 0 ? <>{text.slice(0, at)}<strong>{em}</strong>{text.slice(at + em.length)}</> : text}</p>}
            <Btns items={b.buttons} />
          </div>
        </div>
      </Wrap>
    </section>
  )
}

function ButtonRow({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const n = arr(b.buttons).filter((x: Any) => x?.url).length
  if (!n) return null
  return (
    <Wrap ctx={ctx}>
      <Btns items={b.buttons} className={cx('ub-btnrow', `ub-btnrow--${Math.min(n, 3)}`)} />
    </Wrap>
  )
}

function SectionBar({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const heading = str(b.heading)
  if (b.style === 'centered' && heading) {
    const l = b.link
    const at = l?.url && l.label ? heading.indexOf(l.label) : -1
    return (
      <div className="ub-centerline">
        <Wrap ctx={ctx}>
          <p className="ub-centerline__text">
            {at >= 0 ? (
              <>
                {heading.slice(0, at)}
                <A href={l.url} newTab={l.newTab}>{l.label}</A>
                {heading.slice(at + l.label.length)}
              </>
            ) : l?.url ? (
              <A href={l.url}>{heading}</A>
            ) : (
              heading
            )}
          </p>
        </Wrap>
      </div>
    )
  }
  return (
    <Wrap ctx={ctx} className="ub-secbar">
      {!heading ? <hr className="ub-rule" /> : b.style === 'bar' ? <h2 className="ub-bar">{heading}</h2> : <h2 className="ub-h2">{heading}</h2>}
      {b.text && <p className="ub-lead">{b.text}</p>}
    </Wrap>
  )
}

function Stats({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.items).filter((i: Any) => i.value)
  const bg = ['net', 'navy', 'photo', 'white'].includes(b.bg) ? b.bg : 'net'
  const photo = bg === 'photo' ? mediaDoc(b.image)?.url : null
  return (
    <section className={cx('ub-stats', `ub-stats--${bg}`)} data-ub-reveal style={photo ? { backgroundImage: `linear-gradient(rgba(0,20,45,.55),rgba(0,20,45,.55)), url("${photo}")` } : undefined}>
      <Wrap ctx={ctx}>
        <H className="ub-stats__h">{b.heading}</H>
        <ul className="ub-stats__list">
          {items.map((i: Any, k) => (
            <li key={i.id || k} className="ub-stat">
              <span className="ub-stat__num">
                {i.prefix && <small>{i.prefix}</small>}
                {i.value}
                {i.suffix && <sup>{i.suffix}</sup>}
              </span>
              {i.label && <span className="ub-stat__label">{i.label}</span>}
              {i.source && <span className="ub-stat__src">{i.source}</span>}
            </li>
          ))}
        </ul>
        {b.cta?.url && (
          <p className="ub-center">
            <Btn l={b.cta} style={bg === 'white' ? 'blue' : 'white'} />
          </p>
        )}
      </Wrap>
    </section>
  )
}

function IconGrid({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.items).filter((i: Any) => i.value)
  const bg = ['blue', 'navy', 'white'].includes(b.bg) ? b.bg : 'blue'
  const list = (
    <ul className={cx('ub-icons__list', b.carousel && 'ub-icons__list--row')} data-ub-scroller={b.carousel ? '' : undefined}>
      {items.map((i: Any, k) => (
        <li key={i.id || k} className="ub-icon">
          <UbIcon name={i.icon || 'star'} className="ub-icon__art" />
          <span className="ub-icon__value">{i.value}</span>
          {i.label && <span className="ub-icon__label">{i.label}</span>}
          {b.carousel && i.text ? (
            <details className="ub-icon__more">
              <summary aria-label={`More about ${i.value}`}>
                <UbIcon name="plus" />
              </summary>
              <p>{i.text}</p>
            </details>
          ) : (
            i.text && <span className="ub-icon__label">{i.text}</span>
          )}
        </li>
      ))}
    </ul>
  )
  return (
    <section className={cx('ub-icons', `ub-icons--${bg}`)} data-ub-reveal>
      <Wrap ctx={ctx}>
        <H className="ub-icons__h">{b.heading}</H>
        {b.carousel ? (
          <div className="ub-scroller">
            <button type="button" className="ub-scroller__btn" data-ub-scroll="-1" aria-label="Scroll back">
              <UbIcon name="chev-l" />
            </button>
            {list}
            <button type="button" className="ub-scroller__btn" data-ub-scroll="1" aria-label="Scroll forward">
              <UbIcon name="chev-r" />
            </button>
          </div>
        ) : (
          list
        )}
        {b.cta?.url && (
          <p className="ub-center">
            <Btn l={b.cta} style={bg === 'white' ? 'blue' : 'white'} />
          </p>
        )}
      </Wrap>
    </section>
  )
}

function Quotes({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.items).filter((q: Any) => q.quote)
  if (!items.length) return null
  return (
    <section className="ub-voices" data-ub-reveal data-ub-slider={items.length > 1 ? 'manual' : undefined} aria-roledescription="carousel" aria-label={str(b.heading) || 'Quotes'}>
      <Wrap ctx={ctx}>
        {items.map((q: Any, i) => (
          <figure key={q.id || i} className={cx('ub-slide', 'ub-voice', i === 0 && 'is-active', !mediaDoc(q.image) && 'ub-voice--text')} data-ub-slide>
            {mediaDoc(q.image) && (
              <div className="ub-voice__photo">
                <span className="ub-dotdeco ub-dotdeco--teal" />
                <span className="ub-dotdeco ub-dotdeco--gold" />
                <span className="ub-dotdeco ub-dotdeco--coral" />
                <Img media={q.image} className="ub-voice__img" decorative />
              </div>
            )}
            <div className="ub-voice__body">
              {b.heading && <h2 className="ub-h2">{b.heading}</h2>}
              <blockquote>“{q.quote}”</blockquote>
              {(q.name || q.role) && (
                <figcaption>
                  <strong>{q.name}</strong> {q.role}
                </figcaption>
              )}
            </div>
          </figure>
        ))}
        {items.length > 1 && (
          <div className="ub-voices__thumbs">
            {items.map((q: Any, i) => (
              <button key={q.id || i} type="button" className={cx('ub-thumb', i === 0 && 'is-active')} data-ub-go={i} aria-label={`Quote from ${q.name || i + 1}`}>
                {mediaDoc(q.image) ? <Img media={q.image} decorative size="thumbnail" /> : <span>{i + 1}</span>}
              </button>
            ))}
          </div>
        )}
      </Wrap>
    </section>
  )
}

function CtaBand({ b }: { b: Any }) {
  const video = isVid(b.video) ? mediaDoc(b.video) : null
  return (
    <section className="ub-ctaband">
      {video ? (
        <video className="ub-ctaband__media" src={video.url} poster={mediaDoc(b.image)?.url} autoPlay muted loop playsInline aria-hidden="true" data-ub-video />
      ) : (
        <Img media={b.image} className="ub-ctaband__media" size="hero" decorative />
      )}
      <div className="ub-wrap ub-ctaband__inner">
        {b.heading && <h2 className="ub-ctaband__h">{b.heading}</h2>}
        {b.text && <p className="ub-ctaband__text">{b.text}</p>}
        <Btns items={b.buttons} className="ub-btns--band" />
      </div>
      {video && (
        <button type="button" className="ub-ctaband__pause" data-ub-video-toggle aria-label="Pause background video" aria-pressed="false">
          <UbIcon name="pause" className="ub-i--pause" />
          <UbIcon name="play" className="ub-i--play" />
        </button>
      )}
    </section>
  )
}

function FeatureStack({ b, ctx }: { b: Any; ctx: UbCtx }) {
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
        {arr(b.rows).map((r: Any, i) => (
          <article key={r.id || i} className="ub-feat">
            {mediaDoc(r.image) && <Img media={r.image} className="ub-feat__img" decorative />}
            <h2 className="ub-feat__h">{r.url ? <A href={r.url}>{r.heading}</A> : r.heading}</h2>
            <Rich data={r.text} />
            <ChevList items={r.links} className="ub-chev--3" />
          </article>
        ))}
      </Wrap>
    </section>
  )
}

function Figure({ b, ctx }: { b: Any; ctx: UbCtx }) {
  if (!mediaDoc(b.image)) return null
  const img = <Img media={b.image} />
  return (
    <Wrap ctx={ctx}>
      <figure className="ub-fig">
        {b.url ? <A href={b.url}>{img}</A> : img}
        {(b.caption || mediaDoc(b.image)?.caption) && <figcaption>{b.caption || mediaDoc(b.image).caption}</figcaption>}
      </figure>
    </Wrap>
  )
}

function Video({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const file = mediaDoc(b.file)
  const embed = str(b.embedUrl).replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
  if (!file && !embed) return null
  return (
    <Wrap ctx={ctx}>
      <figure className="ub-fig">
        {b.heading && <h2 className="ub-h2">{b.heading}</h2>}
        {file ? (
          <video className="ub-video" src={file.url} poster={mediaDoc(b.poster)?.url} controls preload="metadata" />
        ) : (
          <div className={cx('ub-embed', !b.height && 'ub-embed--16x9')} style={b.height ? { height: Number(b.height) } : undefined}>
            <iframe src={embed} title={str(b.heading) || str(b.caption) || 'Embedded content'} loading="lazy" allowFullScreen />
          </div>
        )}
        {b.caption && <figcaption>{b.caption}</figcaption>}
      </figure>
    </Wrap>
  )
}

function Notice({ b, ctx }: { b: Any; ctx: UbCtx }) {
  return (
    <Wrap ctx={ctx}>
      <div className={cx('ub-notice', `ub-notice--${b.tone || 'gold'}`)}>
        {b.heading && <h2>{b.heading}</h2>}
        <Rich data={b.body} />
      </div>
    </Wrap>
  )
}

function FileList({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const files = arr(b.files).filter((f: Any) => mediaDoc(f.file)?.url || f.url)
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
      {b.heading && <h3 className="ub-h3">{b.heading}</h3>}
      <ul className="ub-files">
        {files.map((f: Any, i) => (
          <li key={f.id || i}>
            <UbIcon name="doc" />
            <A href={mediaDoc(f.file)?.url || f.url} newTab>
              {f.label}
            </A>
            {f.size && <span> ({f.size})</span>}
          </li>
        ))}
      </ul>
      </Wrap>
    </section>
  )
}

function Table({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const cols = str(b.columns).split('|').map((c) => c.trim())
  return (
    <section className="ub-sec">
    <Wrap ctx={ctx} className="ub-tablewrap">
      <table className="ub-table">
        {b.caption && <caption>{b.caption}</caption>}
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {arr(b.rows).map((r: Any, i) => (
            <tr key={r.id || i}>
              {str(r.cells)
                .split('|')
                .map((c, k) => (
                  <td key={k}>{c.trim()}</td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Wrap>
    </section>
  )
}

/* ---------------------------------------------------------------- lists */
const byCategory = (list: Any[], cat?: string) => (cat ? list.filter((n) => str(n.category).toLowerCase().includes(cat.toLowerCase())) : list)

async function NewsCards({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items: Any[] =
    b.source === 'manual'
      ? arr(b.items).map((c: Any) => ({ title: c.title, image: c.image, url: c.url }))
      : byCategory(await getOxNews(60), str(b.category))
          .slice(0, Number(b.limit) || 3)
          .map((n: Any) => ({ title: n.title, image: n.listingImage || n.featuredImage, url: newsHref(n) }))
  if (!items.length) return null
  return (
    <section className="ub-stories" data-ub-reveal>
      <div className="ub-stripe" aria-hidden="true" />
      <ul className={cx('ub-stories__list', `ub-stories__list--${Math.min(items.length, 3)}`)}>
        {items.map((c, i) => (
          <li key={i}>
            <A href={c.url} className="ub-story">
              <span className="ub-story__media">
                {mediaDoc(c.image) ? <Img media={c.image} className="ub-story__img" decorative /> : <span className="ub-story__img ub-ph" />}
              </span>
              <span className="ub-story__cap">{c.title}</span>
            </A>
          </li>
        ))}
      </ul>
      {b.more?.url && b.more?.label && (
        <div className="ub-centerline">
          <p className="ub-centerline__text">
            <A href={b.more.url} newTab={b.more.newTab}>{b.more.label}</A>
          </p>
        </div>
      )}
    </section>
  )
}

async function NewsGrid({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const all = byCategory(await getOxNews(300), str(b.category))
  const nFeat = Math.max(0, Number(b.feature ?? 3))
  const feat = all.slice(0, nFeat)
  const rest = all.slice(nFeat)
  const size = Math.max(1, Number(b.pageSize) || 8)
  const pages = Math.max(1, Math.ceil(rest.length / size))
  const page = Math.min(pages, Math.max(1, Number(ctx.searchParams.page) || 1))
  const shown = rest.slice((page - 1) * size, page * size)
  const pageHref = (p: number) => `${ctx.path}?page=${p}#${ctx.uid}`
  return (
    <section className="ub-sec ub-newsgrid" id={ctx.uid}>
      <Wrap ctx={ctx}>
        <H>{b.heading}</H>
        {page === 1 && feat.length > 0 && (
          <div className="ub-newsfeat" data-ub-slider={feat.length > 1 ? 'manual' : undefined} aria-roledescription="carousel" aria-label="Top stories">
            {feat.map((n: Any, i) => (
              <article key={n.id} className={cx('ub-slide', 'ub-newsfeat__item', i === 0 && 'is-active')} data-ub-slide>
                <Img media={n.featuredImage || n.listingImage} className="ub-newsfeat__img" decorative />
                <div className="ub-newsfeat__panel">
                  <h2 className="ub-newsfeat__h">
                    <A href={newsHref(n)}>{n.title}</A>
                  </h2>
                  {n.excerpt && <p>{n.excerpt}</p>}
                </div>
              </article>
            ))}
            {feat.length > 1 && (
              <div className="ub-newsfeat__nav">
                <button type="button" data-ub-prev aria-label="Previous story">
                  <UbIcon name="chev-l" />
                </button>
                <SliderNav count={feat.length} label="Show story" inBox />
                <button type="button" data-ub-next aria-label="Next story">
                  <UbIcon name="chev-r" />
                </button>
              </div>
            )}
          </div>
        )}
        <ul className="ub-newscards">
          {shown.map((n: Any) => (
            <li key={n.id} className="ub-newscard">
              {n.category && <p className="ub-kicker">{n.category}</p>}
              {mediaDoc(n.listingImage || n.featuredImage) && <Img media={n.listingImage || n.featuredImage} className="ub-newscard__img" decorative />}
              <h3 className="ub-newscard__h">
                <A href={newsHref(n)}>{n.title}</A>
              </h3>
              <p className="ub-newscard__text">
                {dateParts(n.publishedAt) && <strong>{dateParts(n.publishedAt)!.short} </strong>}
                {n.excerpt}
              </p>
            </li>
          ))}
        </ul>
        {!all.length && <p>No stories yet.</p>}
        {pages > 1 && (
          <nav className="ub-pager" aria-label="News pages">
            {page > 1 && <A href={pageHref(page - 1)}>‹ Previous</A>}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages && <A href={pageHref(page + 1)}>Next ›</A>}
          </nav>
        )}
      </Wrap>
    </section>
  )
}

async function Events({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const manual = arr(b.items).filter((e: Any) => e.title)
  const list: Any[] = manual.length
    ? manual.map((e: Any) => ({ title: e.title, url: e.url, date: e.date, time: e.time, place: e.place }))
    : (await getOxEvents('upcoming', Number(b.limit) || 4)).map((e: Any) => ({ title: e.title, url: eventHref(e), date: e.startDate, time: e.timeString, place: e.location }))
  if (!list.length) return null
  const compact = Boolean(ctx.inCol || b.layout === 'compact')
  const [first, ...rest] = compact || b.featureFirst === false ? [null, ...list] : list
  const Meta = ({ e }: { e: Any }) => (
    <p className="ub-event__meta">
      {e.time && <span>{e.time}</span>}
      {e.place && <span>{e.place}</span>}
    </p>
  )
  return (
    <section className={cx('ub-events', compact && 'ub-events--compact')} data-ub-reveal>
      <Wrap ctx={ctx}>
        <H>{b.heading}</H>
        <div className={cx('ub-events__grid', !first && 'ub-events__grid--list')}>
          {first && (
            <div className="ub-event-feature">
              <h3 className="ub-event-feature__h">
                <A href={first.url}>{first.title}</A>
              </h3>
              <div className="ub-event-feature__row">
                <DateTile date={first.date} big />
                <Meta e={first} />
              </div>
            </div>
          )}
          <div>
            <ul className="ub-eventlist">
              {rest.map((e: Any, i) => (
                <li key={i} className="ub-event">
                  <DateTile date={e.date} />
                  <div className="ub-event__content">
                    <h3 className="ub-event__h">
                      <A href={e.url}>{e.title}</A>
                    </h3>
                    {dateParts(e.date) && <span className="ub-sr">{longDate(e.date)}</span>}
                    <Meta e={e} />
                  </div>
                </li>
              ))}
            </ul>
            {b.more?.url && <Btn l={b.more} style="blue" className="ub-btn--sm" />}
          </div>
        </div>
      </Wrap>
    </section>
  )
}

function CardRow({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.items).filter((c: Any) => c.title)
  if (b.style === 'banner') {
    return (
      <section className="ub-sec">
        <Wrap ctx={ctx}>
          <H>{b.heading}</H>
          {b.intro && <p className="ub-lead">{b.intro}</p>}
          {items.map((c: Any, i) => (
            <article key={c.id || i} className="ub-progcard">
              <h3 className="ub-progcard__h">{c.url ? <A href={c.url}>{c.title}</A> : c.title}</h3>
              <div className="ub-progcard__row">
                {mediaDoc(c.image) && <Img media={c.image} className="ub-progcard__img" decorative />}
                <div className="ub-progcard__side">
                  {c.text && <p>{c.text}</p>}
                  <div className="ub-progcard__btns">
                    {arr(c.buttons).map((x: Any, k) => (
                      <Btn key={x.id || k} l={x} style={k === 0 ? 'green' : 'outline'} />
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </Wrap>
      </section>
    )
  }
  const framed = b.mediaFit === 'framed'
  return (
    <section className={cx('ub-sec', ctx.inCol && 'ub-sec--incol')}>
      <Wrap ctx={ctx}>
        <H>{b.heading}</H>
        {b.intro && <p className="ub-lead">{b.intro}</p>}
        <ul className={cx('ub-cards', `ub-cards--${['3', '4', '5', '6'].includes(b.columns) ? b.columns : '4'}`, b.style === 'text' && 'ub-cards--text', framed && 'ub-cards--framed')}>
          {items.map((c: Any, i) => (
            <li key={c.id || i} className="ub-card">
              {b.style !== 'text' && mediaDoc(c.image) && (
                <div className="ub-card__media">
                  <Img media={c.image} className="ub-card__img" decorative />
                </div>
              )}
              <div className="ub-card__body">
                {c.kicker && <p className="ub-kicker">{c.kicker}</p>}
                <h3 className="ub-card__h">{c.url ? <A href={c.url}>{c.title}</A> : c.title}</h3>
                {c.text &&
                  (c.url ? (
                    <A href={c.url} className="ub-card__link">
                      {c.text}
                    </A>
                  ) : (
                    <p className="ub-card__text">{c.text}</p>
                  ))}
              </div>
            </li>
          ))}
        </ul>
        {b.more?.url && <ChevList items={[b.more]} />}
      </Wrap>
    </section>
  )
}

function People({ b, ctx }: { b: Any; ctx: UbCtx }) {
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
        {arr(b.groups).map((g: Any, gi) => (
          <div key={g.id || gi} className="ub-people">
            {g.heading && <h2 className="ub-h2 ub-h2--sm">{g.heading}</h2>}
            <ul>
              {arr(g.people).map((p: Any, i) => {
                const ls = arr(p.links).filter((l: Any) => l.url)
                return (
                  <li key={p.id || i} className="ub-person">
                    {mediaDoc(p.image) ? <Img media={p.image} className="ub-person__img" decorative size="thumbnail" /> : <span className="ub-person__img ub-ph" />}
                    <div>
                      <p className="ub-person__name">{ls[0] ? <A href={ls[0].url}>{p.name}</A> : p.name}</p>
                      {p.role && <p className="ub-person__role">{p.role}</p>}
                      {p.text && <p className="ub-person__text">{p.text}</p>}
                      {ls.length > 0 && <ChevList items={ls} className="ub-chev--small" />}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </Wrap>
    </section>
  )
}

function AzList({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const tabs = arr(b.tabs).filter((t: Any) => arr(t.links).length)
  if (!tabs.length) return null
  const panel = (t: Any, ti: number) => {
    const groups = new Map<string, Any[]>()
    for (const l of arr(t.links).filter((x: Any) => x.label && x.url).sort((x: Any, y: Any) => x.label.localeCompare(y.label))) {
      const k = /[a-z]/i.test(l.label[0]) ? l.label[0].toUpperCase() : '#'
      groups.set(k, [...(groups.get(k) || []), l])
    }
    const pre = `${ctx.uid}-${ti}`
    return (
      <>
        <nav className="ub-az__letters" aria-label="Jump to letter">
          {[...groups.keys()].map((k) => (
            <a key={k} href={`#${pre}-${k}`}>
              {k}
            </a>
          ))}
        </nav>
        {[...groups.entries()].map(([k, ls]) => (
          <div key={k} className="ub-az__group" id={`${pre}-${k}`}>
            <h3>{k}</h3>
            <ChevList items={ls} className="ub-chev--2" />
          </div>
        ))}
      </>
    )
  }
  return (
    <section className="ub-sec ub-az">
      <Wrap ctx={ctx}>{tabs.length === 1 ? panel(tabs[0], 0) : <TabSet ctx={ctx} labels={tabs.map((t: Any) => t.label)} panels={tabs.map(panel)} />}</Wrap>
    </section>
  )
}

function LinkColumns({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.links).filter((l: Any) => l?.url)
  const style = str(b.style) || 'chevrons'
  const cols = ['1', '2', '3'].includes(str(b.columns)) ? str(b.columns) : '2'
  const limit = Number(b.initialCount) > 0 ? Number(b.initialCount) : 0
  const hasMoreItems = limit > 0 && items.length > limit
  const more = b.more
  const mode = b.viewMoreMode === 'expand' ? 'expand' : 'link'
  const canExpand = hasMoreItems && (mode === 'expand' || !more?.url)
  const canLinkMore = mode === 'link' && Boolean(more?.url)
  const searchable = Boolean(b.searchable) && items.length > 0
  const viewMoreLabel = str(b.viewMoreLabel) || str(more?.label) || 'View more'
  const rendered = hasMoreItems && !canExpand && !searchable ? items.slice(0, limit) : items
  const simpleChev = style === 'chevrons' && !hasMoreItems && !searchable && !b.panel && !items.some((l: Any) => l.date || l.tag || l.isNew)
  const searchId = `${ctx.uid}-dir-q`

  if (simpleChev) {
    return (
      <section className={cx('ub-sec', ctx.inCol && 'ub-sec--incol')}>
        <Wrap ctx={ctx}>
          {b.heading && <h2 className="ub-h2 ub-h2--sm">{b.heading}</h2>}
          {b.intro && <p>{b.intro}</p>}
          <ChevList items={items} className={`ub-chev--${cols}`} />
          {more?.url && more?.label && <Btn l={more} style="outline" className="ub-btn--sm" />}
        </Wrap>
      </section>
    )
  }

  return (
    <section className={cx('ub-sec', ctx.inCol && 'ub-sec--incol')}>
      <Wrap ctx={ctx}>
        <div
          className={cx('ub-dir', b.panel && 'ub-dir--panel')}
          data-ub-dir={canExpand || searchable ? '' : undefined}
          data-initial-count={hasMoreItems ? String(limit) : undefined}
          data-label-more={viewMoreLabel}
          data-label-less="Show less"
        >
          {(b.intro || b.heading || (canLinkMore && more?.url)) && (
            <div className="ub-dir__head">
              <div>
                {b.intro && <p className="ub-kicker">{b.intro}</p>}
                {b.heading && <h2 className="ub-h2 ub-h2--sm">{b.heading}</h2>}
              </div>
              {canLinkMore && more?.url && (
                <A href={more.url} newTab={more.newTab} className="ub-btn ub-btn--outline ub-btn--sm">
                  {viewMoreLabel}
                </A>
              )}
            </div>
          )}
          {(searchable || (canExpand && items.length > limit)) && (
            <div className="ub-dir__bar">
              {searchable && (
                <div className="ub-dir__searchwrap">
                  <label className="ub-sr" htmlFor={searchId}>
                    {str(b.searchPlaceholder) || 'Type to filter'}
                  </label>
                  <UbIcon name="search" className="ub-dir__searchicon" />
                  <input
                    id={searchId}
                    type="search"
                    className="ub-dir__search"
                    placeholder={str(b.searchPlaceholder) || 'Type to filter…'}
                    data-ub-list-filter=""
                    autoComplete="off"
                  />
                </div>
              )}
              <p className="ub-dir__status" data-ub-list-status="" aria-live="polite">
                {hasMoreItems ? `Showing ${Math.min(limit, items.length)} of ${items.length}` : `${items.length} items`}
              </p>
            </div>
          )}
          <ul className={cx('ub-dir__list', `ub-dir__list--${style}`, cols !== '1' && `ub-dir__list--${cols}`)} data-ub-list-items="">
            {rendered.map((l: Any, i) => {
              const hidden = hasMoreItems && i >= limit
              return (
                <li key={l.id || i} className="ub-dir__item" hidden={hidden || undefined} data-ub-extra={hidden ? '' : undefined}>
                  <A href={l.url} newTab={l.newTab} className="ub-dir__link">
                    <span className="ub-dir__main">
                      {(str(l.date) || l.isNew || str(l.tag)) && (
                        <span className="ub-dir__meta">
                          {str(l.date) && <span className="ub-dir__date">{l.date}</span>}
                          {l.isNew && <span className="ub-dir__new">New</span>}
                          {str(l.tag) && <span className="ub-dir__tag">{l.tag}</span>}
                        </span>
                      )}
                      <span className="ub-dir__label">{l.label || l.url}</span>
                    </span>
                    <span className="ub-dir__chev" aria-hidden="true" />
                  </A>
                </li>
              )
            })}
          </ul>
          {(canExpand || (more?.url && more?.label && !canLinkMore)) && (
            <div className="ub-dir__actions">
              {canExpand && (
                <button type="button" className="ub-btn ub-btn--outline ub-btn--sm" data-ub-list-expand="" aria-expanded="false">
                  {`${viewMoreLabel} (${items.length - limit} more)`}
                </button>
              )}
              {more?.url && more?.label && !canLinkMore && <ChevList items={[more]} className="ub-dir__more" />}
            </div>
          )}
        </div>
      </Wrap>
    </section>
  )
}

/* ---------------------------------------------------------------- layout / interactive */
function Accordion({ b, ctx }: { b: Any; ctx: UbCtx }) {
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
        {b.heading && <h2 className="ub-h2 ub-h2--sm">{b.heading}</h2>}
        {arr(b.items).map((i: Any, k) => (
          <details key={i.id || k} className="ub-acc" open={Boolean(i.open)}>
            <summary>
              <span className="ub-acc__icon" aria-hidden="true">
                <UbIcon name="plus" className="ub-i--plus" />
                <UbIcon name="minus" className="ub-i--minus" />
              </span>
              {i.title}
            </summary>
            <div className="ub-acc__body">
              <Rich data={i.body} />
            </div>
          </details>
        ))}
      </Wrap>
    </section>
  )
}

function TabSet({ ctx, labels, panels, panelStyle }: { ctx: UbCtx; labels: string[]; panels: React.ReactNode[]; panelStyle?: boolean }) {
  return (
    <div className={cx('ub-tabs', panelStyle && 'ub-tabs--panel')} data-ub-tabs>
      <div className="ub-tabs__list" role="tablist">
        {labels.map((l, i) => (
          <button key={i} type="button" role="tab" id={`${ctx.uid}-t${i}`} aria-controls={`${ctx.uid}-p${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} className={cx('ub-tab', i === 0 && 'is-active')} data-ub-tab={i}>
            {l}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`${ctx.uid}-p${i}`} aria-labelledby={`${ctx.uid}-t${i}`} className={cx('ub-tabs__panel', i === 0 && 'is-active')} tabIndex={0}>
          <h3 className="ub-tabs__nojs">{labels[i]}</h3>
          {p}
        </div>
      ))}
    </div>
  )
}

function Tabs({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const items = arr(b.items).filter((t: Any) => t.label)
  if (!items.length) return null
  const panels = items.map((t: Any, i) => {
    const blocks = arr(t.blocks)
    return (
      <div key={i} className={cx('ub-tabpanel', mediaDoc(t.image) && 'ub-tabpanel--img')}>
        {mediaDoc(t.image) && <Img media={t.image} className="ub-tabpanel__img" decorative />}
        {t.body && <Rich data={t.body} />}
        {blocks.length > 0 && <UbBlocks blocks={blocks} ctx={{ ...ctx, inCol: true, uid: `${ctx.uid}-t${i}` }} />}
      </div>
    )
  })
  const panelStyle = b.style === 'panel'
  const stripCard = !panelStyle && Boolean(b.panel)
  return (
    <section className={cx('ub-sec', panelStyle && 'ub-panelsec', ctx.inCol && 'ub-sec--incol')}>
      <Wrap ctx={ctx} className={panelStyle ? 'ub-panelcard' : stripCard ? 'ub-dir ub-dir--panel' : undefined}>
        {b.heading && <h2 className={cx('ub-h2', panelStyle && 'ub-h2--arrow')}>{b.heading}</h2>}
        <TabSet ctx={ctx} labels={items.map((t: Any) => t.label)} panels={panels} panelStyle={panelStyle} />
      </Wrap>
    </section>
  )
}

function ContactForm({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const action = str(b.action) || (b.email ? `mailto:${b.email}` : '#')
  const mailto = action.startsWith('mailto:')
  const id = (n: string) => `${ctx.uid}-${n}`
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
        {b.heading && <h2 className="ub-h2">{b.heading}</h2>}
        <form className="ub-form" action={action} method="post" encType={mailto ? 'text/plain' : undefined}>
          {b.intro && <p className="ub-form__intro">{b.intro}</p>}
          {arr(b.topics).length > 0 && (
            <p className="ub-form__field">
              <label htmlFor={id('topic')}>
                {b.selectLabel || 'Topic'}
                <span aria-hidden="true">*</span>
              </label>
              <select id={id('topic')} name="topic" required defaultValue="">
                <option value="" disabled>
                  Choose…
                </option>
                {arr(b.topics).map((t: Any, i) => (
                  <option key={t.id || i}>{t.label}</option>
                ))}
              </select>
            </p>
          )}
          <div className="ub-form__row">
            <p className="ub-form__field">
              <label htmlFor={id('name')}>
                My name<span aria-hidden="true">*</span>
              </label>
              <input id={id('name')} name="name" required autoComplete="name" />
            </p>
            <p className="ub-form__field">
              <label htmlFor={id('email')}>
                My email<span aria-hidden="true">*</span>
              </label>
              <input id={id('email')} name="email" type="email" required autoComplete="email" />
            </p>
          </div>
          <p className="ub-form__field">
            <label htmlFor={id('msg')}>
              My question or concern<span aria-hidden="true">*</span>
            </label>
            <textarea id={id('msg')} name="message" rows={4} required />
          </p>
          <p className="ub-center">
            <button className="ub-btn ub-btn--green" type="submit">
              {b.submitLabel || 'Submit Form'}
            </button>
          </p>
        </form>
      </Wrap>
    </section>
  )
}

async function SearchResults({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const param = str(b.param) || 'q'
  const raw = ctx.searchParams[param]
  const q = (Array.isArray(raw) ? raw[0] : raw || '').trim()
  const r = q ? await oxSearch(q) : { pages: [], news: [], events: [] }
  const hits: { title: string; url: string; text?: string; kind: string }[] = [
    ...r.pages.map((p: Any) => ({ title: p.title, url: p.slug === 'home' ? '/' : `/${p.slug}`, text: p.metaDescription, kind: 'Page' })),
    ...r.news.map((n: Any) => ({ title: n.title, url: newsHref(n), text: n.excerpt, kind: 'News' })),
    ...r.events.map((e: Any) => ({ title: e.title, url: eventHref(e), text: e.location, kind: 'Event' })),
  ]
  return (
    <section className="ub-sec">
      <Wrap ctx={ctx}>
        {b.heading && <h2 className="ub-h2">{b.heading}</h2>}
        <form className="ub-searchform" action={ctx.path} role="search">
          <label className="ub-sr" htmlFor={`${ctx.uid}-q`}>
            Search
          </label>
          <input id={`${ctx.uid}-q`} name={param} defaultValue={q} placeholder="Search" />
          <button type="submit" aria-label="Search">
            <UbIcon name="search" />
          </button>
        </form>
        {q && (
          <p role="status">
            {hits.length} result{hits.length === 1 ? '' : 's'} for “{q}”
          </p>
        )}
        <ul className="ub-results">
          {hits.map((h, i) => (
            <li key={i}>
              <p className="ub-kicker">{h.kind}</p>
              <h3 className="ub-newscard__h">
                <A href={h.url}>{h.title}</A>
              </h3>
              {h.text && <p>{h.text}</p>}
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  )
}

function Columns({ b, ctx }: { b: Any; ctx: UbCtx }) {
  const nav = b.nav || {}
  const navLinks = arr(nav.links).filter((l: Any) => l.url)
  const related = arr(nav.related).filter((l: Any) => l.url)
  const hasNav = Boolean(nav.title || navLinks.length || related.length)
  const aside = arr(b.aside)
  const inner = { ...ctx, inCol: true }
  return (
    <div className={cx('ub-wrap', 'ub-cols', hasNav && 'ub-cols--nav', aside.length > 0 && 'ub-cols--rail', b.layout === 'split' && aside.length > 0 && 'ub-cols--split')}>
      {hasNav && (
        <nav className="ub-sidenav" aria-label={str(nav.title) || 'Section'}>
          {nav.title && <p className="ub-sidenav__title">{nav.url ? <A href={nav.url}>{nav.title}</A> : nav.title}</p>}
          {navLinks.length > 0 && (
            <ul className="ub-sidenav__list">
              {navLinks.map((l: Any, i) => (
                <li key={l.id || i}>
                  <A href={l.url} aria-current={l.url === ctx.path ? 'page' : undefined}>
                    {l.label}
                  </A>
                </li>
              ))}
            </ul>
          )}
          {related.length > 0 && (
            <div className="ub-sidenav__related">
              <p>Related Links</p>
              <ChevList items={related} />
            </div>
          )}
        </nav>
      )}
      <div className="ub-cols__main">
        <UbBlocks blocks={b.main} ctx={{ ...inner, uid: `${ctx.uid}m` }} />
      </div>
      {aside.length > 0 && (
        <aside className="ub-rail">
          <UbBlocks blocks={aside} ctx={{ ...inner, uid: `${ctx.uid}a` }} />
        </aside>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- dispatcher */
const MAP: Record<string, (p: { b: Any; ctx: UbCtx }) => React.ReactNode | Promise<React.ReactNode>> = {
  ubHeroSlider: HeroSlider,
  ubCaptionHero: CaptionHero,
  ubPageHeader: PageHeader,
  ubRichText: RichTextB,
  ubIntro: Intro,
  ubButtonRow: ButtonRow,
  ubSectionBar: SectionBar,
  ubStats: Stats,
  ubIconGrid: IconGrid,
  ubQuotes: Quotes,
  ubCtaBand: CtaBand,
  ubFeatureStack: FeatureStack,
  ubFigure: Figure,
  ubVideo: Video,
  ubNotice: Notice,
  ubFileList: FileList,
  ubTable: Table,
  ubNewsCards: NewsCards,
  ubNewsGrid: NewsGrid,
  ubEvents: Events,
  ubCardRow: CardRow,
  ubPeople: People,
  ubAzList: AzList,
  ubLinkColumns: LinkColumns,
  ubAccordion: Accordion,
  ubTabs: Tabs,
  ubContactForm: ContactForm,
  ubSearchResults: SearchResults,
  ubColumns: Columns,
}

export function UbBlocks({ blocks, ctx }: { blocks: unknown; ctx: UbCtx }) {
  return (
    <>
      {arr(blocks).map((b: Any, i) => {
        const C = MAP[b?.blockType] as Any
        return C ? <C key={b.id || i} b={b} ctx={{ ...ctx, uid: `${ctx.uid}-${i}` }} /> : null
      })}
    </>
  )
}

/** Blocks that sit flush under the header (no breadcrumb row, the logo flag overlaps them). */
export const FLUSH_TOP = new Set(['ubHeroSlider', 'ubCaptionHero'])
export const isFlushTop = (b: Any) => FLUSH_TOP.has(b?.blockType) || b?.blockType === 'ubPageHeader'
