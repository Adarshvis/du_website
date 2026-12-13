/**
 * Contact Us page (duContact block) and the plain link-list page (duLinkList, used for Website Policies).
 * Contact details and the campus map come from the du-footer global, which the page route passes in as
 * block.footer (so this file never imports the Payload client). Styles: `.ct*` in du-assets/css/du.css.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { A, arr, isExternalUrl, str, type Any } from './lib'
import { Icon } from './DuIcons'
import { ExtIcon } from '@/components/du/ExtIcon'
import { SupportPortalCta } from '../SupportPortalCta'

const ext = (href?: string) => (isExternalUrl(href) ? <span className="sr"> (opens external site)</span> : null)

function LinkRows({ links }: { links: Any[] }) {
  return (
    <ul className="ct-links">
      {links.map((l: Any, i: number) => (
        <li key={i}>
          <A href={l.url}>
            <b>
              {l.label}
              {isExternalUrl(l.url) ? <> <ExtIcon /><span className="sr"> (opens external site)</span></> : null}
            </b>
            {str(l.note) ? <span>{l.note}</span> : null}
            {ext(l.url)}
          </A>
        </li>
      ))}
    </ul>
  )
}

export function DuContactBlock({ block }: { block: Any; uid: string }) {
  const f = block?.footer || {}
  const contacts = arr(f?.branding?.contacts).filter((c: Any) => str(c?.text))
  const addresses = contacts.filter((c: Any) => (c.icon || 'map-pin') === 'map-pin')
  const reach = contacts.filter((c: Any) => (c.icon || 'map-pin') !== 'map-pin')
  const links = arr(block?.links).filter((l: Any) => str(l?.label) && str(l?.url))
  return (
    <div className="wrap ct">
      <h1>{str(block?.title) || 'Contact Us'}</h1>
      {str(block?.intro) ? <p className="ct-intro">{block.intro}</p> : null}
      <div className="ct-grid">
        <section aria-labelledby="ct-where">
          <h2 id="ct-where">Where to find us</h2>
          <ul className="ct-addr">
            {addresses.map((c: Any, i: number) => (
              <li key={i}>
                <Icon name="map-pin" size={20} />
                <address>
                  {str(c.title) ? <b>{c.title}</b> : null}
                  {c.text}
                </address>
              </li>
            ))}
            {reach.map((c: Any, i: number) => {
              const href = str(c.url) || (c.icon === 'phone' ? `tel:${String(c.text).replace(/[^\d+]/g, '')}` : c.icon === 'mail' ? `mailto:${c.text}` : '')
              return (
                <li key={'r' + i}>
                  <Icon name={c.icon} size={20} />
                  <span>
                    {str(c.title) ? <b>{c.title}</b> : null}
                    {href ? <a href={href}>{c.text}</a> : c.text}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
        {links.length ? (
          <section aria-labelledby="ct-who">
            <h2 id="ct-who">Who to contact</h2>
            <LinkRows links={links} />
          </section>
        ) : null}
      </div>
      <SupportPortalCta config={block?.supportPortal} />
      {f?.osm?.mode === 'openstreetmap' ? (
        <div className="ct-map">
          <FooterOsmMap osm={f.osm} />
        </div>
      ) : null}
    </div>
  )
}

export function DuLinkListBlock({ block }: { block: Any; uid: string }) {
  const links = arr(block?.links).filter((l: Any) => str(l?.label) && str(l?.url))
  return (
    <div className="wrap ct">
      <h1>{block?.title}</h1>
      {str(block?.intro) ? <p className="ct-intro">{block.intro}</p> : null}
      <LinkRows links={links} />
    </div>
  )
}
