/**
 * Template 4 event detail (proto-ox/layouts/events/event/index.html) from an Events doc + its `ox`
 * group: breadcrumb (Home › Events › title) → stacked page hero (title, description intro, inline
 * meta from ox.meta or date / time / location, tags, ox.image + caption) → watermark →
 * `ox.layout` blocks → feedback. Without `ox.layout` the description + a "Key information"
 * panel (facts, booking button, add-to-calendar) and related events are generated.
 */
import React from 'react'
import { PageRuntime } from './PageRuntime'
import { getUqEvents, getUqPageBySlug, getUqThemeSettings } from '@/lib/unique'
import { withoutMissingMedia } from '@/lib/unique-media'
import { Icon, arr, fmtLongDate, isoDay, fromOxBlocks, lexicalParas, str, type Any } from './lib'
import { Breadcrumb, type SearchParams } from './parts'
import { UqFeedback } from './UqFeedback'
import { UqPageHero } from './blocks/heroes'
import { EventList } from './blocks/lists'
import { UqBlocks } from './UqBlockRenderer'
import { eventTagItems, fromEvent } from './data'

const icsDay = (iso: string) => new Date(iso).toISOString().slice(0, 10).replace(/-/g, '')

function calendarLinks(e: Any) {
  const start = str(e.startDate)
  const end = str(e.endDate) || start
  const endDay = new Date(new Date(end).getTime() + 864e5).toISOString()
  const text = encodeURIComponent(str(e.title))
  const details = encodeURIComponent([e.timeString, e.description].filter(Boolean).join('\n'))
  const loc = encodeURIComponent(str(e.location))
  const esc = (v: string) => v.replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//University Name//Events//EN',
    'BEGIN:VEVENT',
    `UID:event-${e.id}@university-name.example`,
    `DTSTART;VALUE=DATE:${icsDay(start)}`,
    `DTEND;VALUE=DATE:${icsDay(endDay)}`,
    `SUMMARY:${esc(str(e.title))}`,
    e.location ? `LOCATION:${esc(str(e.location))}` : '',
    e.timeString ? `DESCRIPTION:${esc(str(e.timeString))}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')
  return {
    ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${icsDay(start)}/${icsDay(endDay)}&details=${details}&location=${loc}`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?subject=${text}&startdt=${isoDay(start)}&enddt=${isoDay(endDay)}&allday=true&location=${loc}&body=${details}`,
  }
}

export async function UqEventDetail({ event, searchParams = {} }: { event: Any; searchParams?: SearchParams }) {
  const e = withoutMissingMedia(event)
  const [theme, eventsPage] = await Promise.all([getUqThemeSettings(), getUqPageBySlug('events')])
  const ox = e.ox || {}
  const title = str(e.title)
  const path = `/events/${e.slug}`
  const day = fmtLongDate(e.startDate)
  const endDay = e.endDate && isoDay(e.endDate) !== isoDay(e.startDate) ? fmtLongDate(e.endDate) : ''
  const when = endDay ? `${day} – ${endDay}` : day
  const derivedMeta = [
    day && { icon: 'calendar', text: when, datetime: isoDay(e.startDate) },
    e.timeString && { icon: 'clock', text: str(e.timeString) },
    e.location && { icon: 'map-pin', text: str(e.location) },
  ].filter(Boolean)
  const tags = eventTagItems(e).map((t) => ({ label: t.label, url: t.url || '/events' }))
  const hero = {
    blockType: 'uqPageHero',
    variant: 'stacked',
    title,
    intro: e.description ? lexicalParas(str(e.description).split(/\n\s*\n/)[0]) : null,
    image: ox.image && typeof ox.image === 'object' && ox.image.url ? ox.image : null,
    caption: str(ox.caption),
    meta: arr(ox.meta).length ? arr(ox.meta) : derivedMeta,
    tags,
    tagsLabel: str(ox.tagsLabel) || 'Event categories',
    sec: {},
  }
  const layout = arr(fromOxBlocks(ox.layout))

  let body: React.ReactNode
  if (layout.length) {
    body = <UqBlocks blocks={layout} searchParams={searchParams} path={path} pageTitle={title} />
  } else {
    const upcoming = await getUqEvents('upcoming', 12)
    const related = upcoming
      .filter((x: Any) => x.id !== e.id)
      .slice(0, 3)
      .map(fromEvent)
    const paras = str(e.description)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
    const cat = str(e.category)
    const cal = calendarLinks(e)
    body = (
      <>
        <section className="l-section" aria-label="Event details">
          <div className="l-container">
            <div className="l-sidebar l-sidebar--right">
              <div>
                <div className="c-prose">
                  <h2>About this event</h2>
                  {paras.map((p, i) => (
                    <p className={i === 0 ? 'lead' : undefined} key={i}>
                      {p}
                    </p>
                  ))}
                </div>
              </div>
              <aside className="c-info-aside--first" aria-labelledby="event-info-title">
                <div className="c-info-panel c-info-panel--sticky">
                  <h2 className="c-info-panel__title" id="event-info-title">
                    Key information
                  </h2>
                  <dl className="c-info-panel__facts">
                    {day && (
                      <div className="c-info-panel__fact">
                        <Icon name="calendar" />
                        <dt>Date</dt>
                        <dd>
                          <time dateTime={isoDay(e.startDate)}>{when}</time>
                        </dd>
                      </div>
                    )}
                    {e.timeString && (
                      <div className="c-info-panel__fact">
                        <Icon name="clock" />
                        <dt>Time</dt>
                        <dd>{e.timeString}</dd>
                      </div>
                    )}
                    {e.location && (
                      <div className="c-info-panel__fact">
                        <Icon name="map-pin" />
                        <dt>Location</dt>
                        <dd>{e.location}</dd>
                      </div>
                    )}
                    {cat && (
                      <div className="c-info-panel__fact">
                        <Icon name="user" />
                        <dt>Category</dt>
                        <dd>{cat}</dd>
                      </div>
                    )}
                  </dl>
                  {e.link && (
                    <a className="c-btn c-btn--primary c-btn--block c-btn--split" href={e.link}>
                      Book your place <Icon name="chevron-right" />
                    </a>
                  )}
                  {e.startDate && (
                    <div>
                      <h3 className="c-info-panel__heading">Add to calendar</h3>
                      <ul className="c-link-list c-link-list--rules">
                        <li>
                          <a href={cal.ics} download={`${e.slug || 'event'}.ics`}>
                            <span className="u-ul">Download calendar file (.ics)</span>
                            <Icon name="download" />
                          </a>
                        </li>
                        <li>
                          <a href={cal.google} target="_blank" rel="noopener noreferrer">
                            <span className="u-ul">Add to Google Calendar</span>
                            <Icon name="external" />
                          </a>
                        </li>
                        <li>
                          <a href={cal.outlook} target="_blank" rel="noopener noreferrer">
                            <span className="u-ul">Add to Outlook</span>
                            <Icon name="external" />
                          </a>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
        {related.length > 0 && (
          <div className="s-surface">
            <section className="l-section" aria-labelledby="event-related">
              <div className="l-container">
                <div className="c-section-head c-section-head--stretch" data-reveal="">
                  <h2 className="c-section-head__title" id="event-related">
                    Related events
                  </h2>
                  <a className="c-btn c-btn--secondary" href="/events">
                    All events <Icon name="chevron-right" />
                  </a>
                </div>
                <EventList items={related} reveal />
              </div>
            </section>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'Home', url: '/' }, { label: str(eventsPage?.title) || 'Events', url: '/events' }, { label: title }]} />
      <main id="main-content" tabIndex={-1}>
        <UqPageHero block={hero} ctx={{ index: 0, uid: 'event', searchParams, path }} />
        {body}
      </main>
      <UqFeedback settings={theme} />
      <PageRuntime />
    </>
  )
}
