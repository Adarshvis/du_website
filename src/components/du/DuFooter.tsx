/**
 * Template 5 (du) footer: brand + contact block, navigation columns, social row and copyright bar.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { A, arr, Img, str, type Any } from './lib'
import { Icon } from './DuIcons'

const SOCIAL_ICON: Record<string, string> = {
  facebook: 'facebook',
  x: 'x',
  instagram: 'instagram',
  youtube: 'youtube',
  linkedin: 'linkedin',
  globe: 'globe',
}

export function DuFooter({ data }: { data: Any }) {
  const b = data?.branding || {}
  const contacts = arr(b.contacts).filter((c: Any) => str(c?.text))
  const columns = arr(data?.columns).filter((c: Any) => str(c?.heading))
  const social = data?.social || {}
  const socialLinks = arr(social.links).filter((l: Any) => str(l?.url))
  const bar = data?.bottomBar || {}
  const legal = arr(bar.legalLinks).filter((l: Any) => str(l?.label))
  const hindiDomains = arr(bar.hindiDomains).filter((l: Any) => str(l?.label) && str(l?.url))
  const year = new Date().getFullYear()
  const copyright = `© ${bar.showDynamicYear === false ? '' : `${year} `}${str(bar.copyrightText) || 'University of Delhi'}`.trim()

  return (
    <footer className="footer" id="footer">
      <div className="wrap footer__main">
        <div className="footer__brand">
          {b.logo ? <Img media={b.logo} alt={str(b.logoAlt) || 'University of Delhi'} /> : null}
          {contacts.map((c: Any, i: number) => (
            <address key={i}>
              <Icon name={c.icon || 'map-pin'} />
              <span>
                {str(c.title) ? <b>{c.title}</b> : null}
                {str(c.url) ? <A href={c.url}>{c.text}</A> : c.text}
              </span>
            </address>
          ))}
          {str(b.mapLink?.url) ? (
            <A href={b.mapLink.url} className="textlink">
              {str(b.mapLink?.label) || 'DU Map'} <Icon name="arrow-right" size={16} />
            </A>
          ) : null}
        </div>
        {columns.map((col: Any, i: number) => (
          <div key={i} className="footer__col">
            <h2>{col.heading}</h2>
            <ul>
              {arr(col.links)
                .filter((l: Any) => str(l?.label))
                .map((l: Any, j: number) => (
                  <li key={j}>
                    <A href={l.url}>{l.label}</A>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      {data?.osm?.mode === 'openstreetmap' && (
        <div className="wrap footer__osm-wrap">
          <FooterOsmMap osm={data.osm} />
        </div>
      )}

      {socialLinks.length ? (
        <div className="wrap footer__social">
          <h2>{str(social.title) || 'Connect with us'}</h2>
          <ul>
            {socialLinks.map((l: Any, i: number) => (
              <li key={i}>
                <A href={l.url} newTab aria-label={str(l.label) || l.platform}>
                  <Icon name={SOCIAL_ICON[l.platform] || 'globe'} size={22} />
                </A>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="footer__bar">
        <div className="wrap footer__bar-in">
          <p>
            {copyright}
            {str(bar.poweredBy?.label) ? (
              <>
                {' · Powered by '}
                {str(bar.poweredBy?.url) ? <A href={bar.poweredBy.url}>{bar.poweredBy.label}</A> : bar.poweredBy.label}
              </>
            ) : null}
            {str(bar.maintainedBy?.label) ? (
              <>
                {' · Maintained by '}
                {str(bar.maintainedBy?.url) ? <A href={bar.maintainedBy.url}>{bar.maintainedBy.label}</A> : bar.maintainedBy.label}
              </>
            ) : null}
            {str(bar.securityNote) ? ` · ${bar.securityNote}` : null}
            {!hindiDomains.length && legal.length ? (
              <>
                {' · '}
                {legal.map((l: Any, i: number) => (
                  <React.Fragment key={i}>
                    <A href={l.url}>{l.label}</A>
                    {i < legal.length - 1 ? ' · ' : null}
                  </React.Fragment>
                ))}
              </>
            ) : null}
          </p>
          {hindiDomains.length ? (
            <p>
              {hindiDomains.map((l: Any, i: number) => (
                <React.Fragment key={i}>
                  <A href={l.url}>
                    <span lang="hi">{l.label}</span>
                  </A>
                  {i < hindiDomains.length - 1 ? ' · ' : null}
                </React.Fragment>
              ))}
            </p>
          ) : null}
          {str(bar.lastUpdated) ? <p>{bar.lastUpdated}</p> : null}
        </div>
      </div>
    </footer>
  )
}
