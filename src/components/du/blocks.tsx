/**
 * Template 5 (du) block renderers. Each component emits the markup that /public/du-assets/css/du.css
 * styles and that /public/du-assets/js/du.js enhances (carousel, tabs, notices show-more, college
 * filter). One component per block in src/blocks/du/home.ts.
 */
import React from 'react'
import { A, arr, cx, Head, Img, Section, str, type Any } from './lib'
import { Icon, PausePlay } from './DuIcons'
import { DuRichText } from './DuRichText'

type P = { block: Any; uid: string }

/* ---- 1. Hero carousel + quick access ------------------------------------------------------ */
export function DuHeroBlock({ block, uid }: P) {
  const slides = arr(block?.slides).filter((s: Any) => str(s?.title))
  const tasks = arr(block?.tasks).filter((t: Any) => str(t?.title))
  return (
    <>
      <section className="hero" aria-roledescription="carousel" aria-label="Highlights from the University">
        <div className="hero__slides" aria-live="off">
          {slides.map((s: Any, i: number) => (
            <div key={i} className={cx('slide', i === 0 && 'is-active')} aria-hidden={i !== 0} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
              <div className="wrap">
                <div className="slide__grid">
                  <div className="slide__body">
                    {str(s.chip) ? <span className="chip chip--ghost">{s.chip}</span> : null}
                    <h1 className={cx('hero__title', str(s.title).length > 48 && 'hero__title--long')}>{s.title}</h1>
                    {str(s.summary) ? <p className="hero__sum">{s.summary}</p> : null}
                    {str(s.button?.label) && str(s.button?.url) ? (
                      <A href={s.button.url} newTab={s.button.newTab} className="btn btn--accent">
                        {s.button.label}
                        <Icon name="arrow-right" />
                      </A>
                    ) : null}
                  </div>
                  <div className="slide__media">
                    <Img media={s.image} className="slide__img" loading={i === 0 ? 'eager' : 'lazy'} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="wrap">
          <div className="hero__controls">
            <button type="button" className="hero__pause" aria-pressed="false" aria-label="Pause automatic slide show">
              <PausePlay />
            </button>
            <button type="button" className="hero__arrow" data-dir="-1" aria-label="Previous slide">
              <Icon name="arrow-right" />
            </button>
            <div className="hero__dots" role="tablist" aria-label="Choose slide">
              {slides.map((_: Any, i: number) => (
                <button key={i} type="button" {...(i === 0 ? { 'aria-current': 'true' } : {})} aria-label={`Slide ${i + 1}`}>
                  <span />
                </button>
              ))}
            </div>
            <button type="button" className="hero__arrow" data-dir="1" aria-label="Next slide">
              <Icon name="arrow-right" />
            </button>
            <p className="hero__count" aria-hidden="true">
              <b>1</b> / {slides.length}
            </p>
          </div>
        </div>
      </section>
      {tasks.length ? (
        <div className="qa">
          <div className="wrap">
            <ul className="qa__list">
              {tasks.map((t: Any, i: number) => (
                <li key={i}>
                  <A href={t.url} className="qa__link">
                    <span className="qa__ico">
                      <Icon name={t.icon || 'arrow-right'} />
                    </span>
                    <b>{t.title}</b>
                    {str(t.sub) ? <span className="qa__sub">{t.sub}</span> : null}
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  )
}

/* ---- 2. Find card ------------------------------------------------------------------------- */
export function DuFindBlock({ block }: P) {
  const chips = arr(block?.chips).filter((c: Any) => str(c?.label))
  const side = arr(block?.sideLinks).filter((s: Any) => str(s?.title))
  return (
    <section className="find">
      <div className="wrap">
        <div className="find__card">
          <div className="find__main">
            {str(block?.kicker) ? <p className="find__kicker">{block.kicker}</p> : null}
            <h2>{str(block?.heading) || 'What can we help you find?'}</h2>
            <form className="find__form" action={str(block?.action) || '/search'} role="search">
              <div className="find__field">
                <Icon name="search" />
                <input type="search" name="q" aria-label="Search" placeholder={str(block?.placeholder) || 'Search…'} />
              </div>
              <div className="find__btns">
                <button type="submit" className="btn btn--primary">
                  {str(block?.coursesLabel) || 'Search courses'}
                </button>
                <button type="submit" name="scope" value="site" className="btn btn--line">
                  {str(block?.websiteLabel) || 'Search the website'}
                </button>
              </div>
            </form>
            {chips.length ? (
              <div className="journey__browse">
                <span className="journey__label">{str(block?.popularLabel) || 'Popular'}</span>
                <ul className="chips">
                  {chips.map((c: Any, i: number) => (
                    <li key={i}>
                      <A href={c.url} newTab={c.newTab}>
                        {c.label}
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {side.length ? (
            <div className="find__side">
              <div className="find__links">
                {side.map((s: Any, i: number) => (
                  <A key={i} href={s.url}>
                    <Icon name={s.icon || 'arrow-right'} />
                    <b>{s.title}</b>
                    {str(s.sub) ? <small>{s.sub}</small> : null}
                  </A>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/* ---- 3. Notices + events ------------------------------------------------------------------ */
export function DuNoticesBlock({ block, uid }: P) {
  const tabs = arr(block?.tabs).filter((t: Any) => str(t?.label))
  const events = arr(block?.events).filter((e: Any) => str(e?.title))
  return (
    <Section sec={block?.sec} className="section--tint">
      <Head head={block?.head} />
      <div className="ne">
        <div className="ne__main">
          <div className="tabs">
            <div className="tabs__list" role="tablist" aria-label="Notice categories">
              {tabs.map((t: Any, i: number) => (
                <button key={i} type="button" role="tab" id={`${uid}-t${i}`} aria-controls={`${uid}-p${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1}>
                  {t.label}
                </button>
              ))}
            </div>
            {tabs.map((t: Any, i: number) => {
              const notices = arr(t.notices).filter((n: Any) => str(n?.title))
              return (
                <div key={i} id={`${uid}-p${i}`} role="tabpanel" aria-labelledby={`${uid}-t${i}`} hidden={i !== 0}>
                  <ol className="notices">
                    {notices.map((n: Any, j: number) => (
                      <li key={j} className="notice">
                        <span className="date">
                          <b>{str(n.day)}</b>
                          {str(n.month)}
                        </span>
                        <div className="notice__text">
                          <A href={n.url}>{n.title}</A>
                          {str(n.tag) || n.isNew ? (
                            <div className="notice__meta">
                              {n.isNew ? <span className="tag tag--new">New</span> : null}
                              {str(n.tag) ? <span className="tag">{n.tag}</span> : null}
                            </div>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="notices__foot">
                    <button type="button" className="more" hidden>
                      Show more
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        {events.length ? (
          <div className="ne__side">
            <div className="section__head">
              <h2>{str(block?.eventsTitle) || 'Latest events'}</h2>
            </div>
            <ol className="events">
              {events.map((e: Any, i: number) => (
                <li key={i}>
                  <A href={e.url} className="ev">
                    <span className="ev__date">
                      <span>{str(e.month)}</span>
                      <b>{str(e.day)}</b>
                    </span>
                    <span className="ev__title">{e.title}</span>
                    <Icon name="chevron-right" />
                  </A>
                </li>
              ))}
            </ol>
            {str(block?.eventsMore?.label) && str(block?.eventsMore?.url) ? (
              <div className="events__foot">
                <A href={block.eventsMore.url} className="textlink">
                  {block.eventsMore.label}
                  <Icon name="arrow-right" />
                </A>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Section>
  )
}

/* ---- 4. DU in Focus ----------------------------------------------------------------------- */
export function DuFocusBlock({ block, uid }: P) {
  const tabs = arr(block?.tabs).filter((t: Any) => str(t?.label))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="tabs">
        <div className="tabs__list" role="tablist" aria-label="DU in Focus">
          {tabs.map((t: Any, i: number) => (
            <button key={i} type="button" role="tab" id={`${uid}-t${i}`} aria-controls={`${uid}-p${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1}>
              {t.label}
            </button>
          ))}
        </div>
        {tabs.map((t: Any, i: number) => {
          const f = t.feature || {}
          const items = arr(t.items).filter((it: Any) => str(it?.title))
          return (
            <div key={i} id={`${uid}-p${i}`} role="tabpanel" aria-labelledby={`${uid}-t${i}`} hidden={i !== 0}>
              <div className="focus">
                <A href={f.url} className="focus__feature">
                  <span className="focus__img">
                    <Img media={f.image} />
                  </span>
                  <div className="focus__body">
                    {str(f.tag) ? <span className="focus__tag">{f.tag}</span> : null}
                    {str(f.date) ? <span className="focus__date">{f.date}</span> : null}
                    <h3 className="focus__title">{f.title}</h3>
                    <span className="focus__go">
                      <Icon name="arrow-right" />
                    </span>
                  </div>
                </A>
                <div className="focus__list">
                  {items.map((it: Any, j: number) => (
                    <A key={j} href={it.url} className="focus__item">
                      <span className="focus__thumb">
                        <Img media={it.image} />
                      </span>
                      <div className="focus__text">
                        {str(it.meta) ? <span className="story__meta">{it.meta}</span> : null}
                        <span className="focus__ttl">{it.title}</span>
                      </div>
                    </A>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---- 5. Stats ----------------------------------------------------------------------------- */
export function DuStatsBlock({ block }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.value))
  const anchor = str(block?.sec?.anchor)
  return (
    <section className="stats" id={anchor || undefined}>
      <div className="wrap">
        {str(block?.kicker) ? <p className="stats__title">{block.kicker}</p> : null}
        <ul className="stats__list">
          {items.map((i: Any, k: number) => {
            const inner = (
              <>
                <Icon name={i.icon || 'star'} className="stats__ico" />
                <b>{i.value}</b>
                <span>{i.label}</span>
              </>
            )
            return <li key={k}>{str(i.url) ? <A href={i.url}>{inner}</A> : inner}</li>
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---- 6. Spotlight ------------------------------------------------------------------------- */
export function DuSpotlightBlock({ block }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.heading))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="spot">
        {items.map((i: Any, k: number) => (
          <div key={k} className={cx('spot__item', k % 2 === 1 && 'spot__item--rev')}>
            <div className="spot__media">
              <Img media={i.image} />
            </div>
            <div className={cx('spot__panel', i.tone === 'gold' ? 'spot__panel--gold' : 'spot__panel--purple')}>
              <h3>
                <A href={i.url}>
                  {i.heading}
                  <Icon name="arrow-right" />
                </A>
              </h3>
              {str(i.text) ? <p>{i.text}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

/* ---- 7. Find a college -------------------------------------------------------------------- */
export function DuFindCollegeBlock({ block }: P) {
  const colleges = arr(block?.colleges).filter((c: Any) => str(c?.name) && str(c?.url)).map((c: Any) => ({ n: str(c.name), h: str(c.url) }))
  return (
    <section className="fcol">
      <Img media={block?.image} className="fcol__img" />
      <div className="wrap">
        <div className="fc">
          <h2>{str(block?.heading) || 'Find a college or institution'}</h2>
          <form>
            <div className="fc__row">
              <div className="find__field">
                <Icon name="search" />
                <input id="fq" type="search" autoComplete="off" aria-label="Search colleges" placeholder={str(block?.placeholder) || 'Type a college name…'} />
              </div>
              <button type="submit" className="btn btn--primary">
                Search
              </button>
            </div>
          </form>
          <p className="fc__status" role="status" aria-live="polite" />
          <ul className="fc__results" />
          {str(block?.browseAll?.label) && str(block?.browseAll?.url) ? (
            <p className="fc__all">
              <A href={block.browseAll.url} className="textlink">
                {block.browseAll.label}
                <Icon name="arrow-right" />
              </A>
            </p>
          ) : null}
        </div>
      </div>
      {str(block?.caption) ? <p className="fcol__cap">{block.caption}</p> : null}
      <script type="application/json" id="colleges-data" dangerouslySetInnerHTML={{ __html: JSON.stringify(colleges) }} />
    </section>
  )
}

/* ---- 8. Explore --------------------------------------------------------------------------- */
export function DuExploreBlock({ block }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.title))
  const word = block?.word
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="explore">
        {items.map((i: Any, k: number) => (
          <A key={k} href={i.url} className="story__link">
            <span className="story__img">
              <Img media={i.image} />
            </span>
            {str(i.meta) ? <span className="story__meta">{i.meta}</span> : null}
            <span className="story__title">{i.title}</span>
            {str(i.text) ? <span className="story__text">{i.text}</span> : null}
          </A>
        ))}
        {word?.enabled ? (
          <div className="word">
            {str(word.label?.label) ? (
              <p className="word__label">
                <A href={word.label?.url || '#'}>{word.label.label}</A>
              </p>
            ) : null}
            {str(word.hindi) ? <b lang="hi">{word.hindi}</b> : null}
            {str(word.english) ? <span className="word__en">{word.english}</span> : null}
            {str(word.kicker) ? <span className="word__kicker">{word.kicker}</span> : null}
          </div>
        ) : null}
      </div>
    </Section>
  )
}

/* ---- 9. Admissions CTA -------------------------------------------------------------------- */
export function DuCtaBlock({ block }: P) {
  return (
    <Section sec={block?.sec}>
      <div className="cta">
        <div className="cta__in">
          {str(block?.kicker) ? <p className="cta__kicker">{block.kicker}</p> : null}
          <h2>{block?.heading}</h2>
          {str(block?.text) ? <p>{block.text}</p> : null}
          {str(block?.button?.label) && str(block?.button?.url) ? (
            <A href={block.button.url} newTab={block.button.newTab} className="btn btn--accent">
              {block.button.label}
              <Icon name="arrow-right" />
            </A>
          ) : null}
        </div>
        <div className="cta__media">
          <Img media={block?.image} className="cta__img" />
        </div>
      </div>
    </Section>
  )
}

/* ---- 10. Information for ------------------------------------------------------------------- */
export function DuAudienceBlock({ block }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.title))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="aud">
        {items.map((i: Any, k: number) => (
          <A key={k} href={i.url} className="aud__link">
            <span className="aud__img">
              <Img media={i.image} />
            </span>
            <div className={cx('aud__bar', `aud__bar--${i.tone || 't1'}`)}>
              <div>
                <b>{i.title}</b>
                {str(i.sub) ? <small>{i.sub}</small> : null}
              </div>
              <span className="aud__go">
                <Icon name="arrow-right" />
              </span>
            </div>
          </A>
        ))}
      </div>
    </Section>
  )
}

/* ---- 11. Pictures & film mosaic ----------------------------------------------------------- */
export function DuMosaicBlock({ block }: P) {
  const f = block?.feature || {}
  const tiles = arr(block?.tiles).filter((t: Any) => str(t?.title))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="mosaic">
        <A href={f.url} className="mosaic__tile mosaic__tile--big">
          <Img media={f.image} />
          {f.isVideo ? (
            <span className="mosaic__play">
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </span>
          ) : null}
          <div className="mosaic__body">
            <b>{f.title}</b>
            {str(f.sub) ? <span>{f.sub}</span> : null}
          </div>
        </A>
        {tiles.map((t: Any, k: number) => (
          <A key={k} href={t.url} className="mosaic__tile">
            <Img media={t.image} />
            <div className="mosaic__body">
              <b>{t.title}</b>
              {str(t.sub) ? <span>{t.sub}</span> : null}
            </div>
          </A>
        ))}
      </div>
      {str(block?.more?.label) && str(block?.more?.url) ? (
        <div className="mosaic__more">
          <A href={block.more.url} className="textlink">
            {block.more.label}
            <Icon name="arrow-right" />
          </A>
        </div>
      ) : null}
    </Section>
  )
}

/* ---- 12. Points of pride ------------------------------------------------------------------ */
export function DuPrideBlock({ block }: P) {
  const photos = arr(block?.photos)
  const tiles = arr(block?.tiles).filter((t: Any) => str(t?.text))
  const anchor = str(block?.sec?.anchor)
  return (
    <section className="pride" id={anchor || undefined}>
      {photos.length ? (
        <div className="pride__photos">
          {photos.map((p: Any, i: number) => (
            <Img key={i} media={p.image} />
          ))}
        </div>
      ) : null}
      <div className="wrap">
        <div className="pride__card">
          <h2>{str(block?.heading) || 'Points of pride'}</h2>
          <div className="pride__list">
            {tiles.map((t: Any, k: number) => (
              <div key={k} className={cx('pride__tile', `pride__tile--${t.tone || 'p1'}`)}>
                <span className="pride__ico">
                  <Icon name={t.icon || 'award'} />
                </span>
                <p>{t.text}</p>
                {str(t.button?.label) && str(t.button?.url) ? (
                  <A href={t.button.url} newTab={t.button.newTab} className="btn btn--sm pride__btn">
                    {t.button.label}
                    <Icon name="arrow-right" />
                  </A>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---- 13. Services ------------------------------------------------------------------------- */
export function DuServicesBlock({ block }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.title))
  return (
    <Section sec={block?.sec} className="section--tint">
      <Head head={block?.head} />
      <div className="grid4">
        {items.map((i: Any, k: number) => (
          <A key={k} href={i.url} className="svc svc__link">
            <span className="svc__img">
              <Img media={i.image} />
            </span>
            <div className="svc__body">
              <span className="svc__title">{i.title}</span>
              <Icon name="arrow-right" />
            </div>
          </A>
        ))}
      </div>
    </Section>
  )
}

/* ---- 14. Social --------------------------------------------------------------------------- */
export function DuSocialBlock({ block }: P) {
  const cols = arr(block?.cols).filter((c: Any) => str(c?.title))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      <div className="social">
        {cols.map((c: Any, k: number) => {
          const links = arr(c.links).filter((l: Any) => str(l?.label))
          return (
            <div key={k} className="social__col">
              <div className="social__head">
                <span className="social__ico">
                  <Icon name={c.icon || 'globe'} />
                </span>
                <h3>{c.title}</h3>
              </div>
              {str(c.desc) ? <p>{c.desc}</p> : null}
              <ul>
                {links.map((l: Any, j: number) => (
                  <li key={j}>
                    <A href={l.url} newTab>
                      {l.label}
                    </A>
                  </li>
                ))}
              </ul>
              {str(c.foot?.label) && str(c.foot?.url) ? (
                <div className="social__foot">
                  <A href={c.foot.url} newTab className="textlink">
                    {c.foot.label}
                    <Icon name="arrow-right" />
                  </A>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---- 15 / 16. Generic content ------------------------------------------------------------- */
export function DuRichBlock({ block }: P) {
  const title = str(block?.head?.title)
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      {!title ? null : null}
      <DuRichText data={block?.body} />
    </Section>
  )
}

export function DuHeadingBlock({ block }: P) {
  const Tag = block?.level === 'h3' ? 'h3' : 'h2'
  const anchor = str(block?.anchor)
  return (
    <section className="section" style={{ paddingBottom: 0 }}>
      <div className="wrap">
        <Tag id={anchor || undefined}>{block?.text}</Tag>
      </div>
    </section>
  )
}
