'use client'

import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Alert } from '@/payload-types'
import { HEX_RE } from '@/globals/fields'

export type AlertBannerProps = {
  alertData?: Alert | Partial<Alert> | null
}

const colors = (bg?: string | null, fg?: string | null): React.CSSProperties => ({
  ...(bg && HEX_RE.test(bg) ? { backgroundColor: bg } : {}),
  ...(fg && HEX_RE.test(fg) ? { color: fg } : {}),
})

export const AlertBanner: React.FC<AlertBannerProps> = ({ alertData: a }) => {
  return (
    <>
      {a?.emergencyActive && (
        <div
          id="emergency-homepage"
          className="emergency"
          style={{ display: 'block', ...colors(a.emergencyBackground, a.emergencyTextColor) }}
        >
          <div className="u-wrapper">
            <div className="emergency-alert">
              <h2 className="emergency-heading">
                {a.emergencyLabel && <span>{a.emergencyLabel}</span>}
                {a.emergencyLabel && a.emergencyType && ' - '}
                {a.emergencyType && <span className="emergency-type">{a.emergencyType}</span>}
              </h2>
            </div>
            <div className="emergency-details">
              {a.emergencyDate && (
                <p className="emergency-meta">
                  <span className="emergency-date">{a.emergencyDate}</span>
                </p>
              )}
              {a.emergencyText && <p className="emergency-text">{a.emergencyText}</p>}
            </div>
            {a.emergencyLink && (
              <a className="emergency-link" href={a.emergencyLink} target="_blank" rel="noopener noreferrer">
                {a.emergencyLinkLabel || a.emergencyLink}
              </a>
            )}
          </div>
        </div>
      )}

      {a?.secondaryActive && a.secondaryContent && (
        <div
          id="secondary-homepage"
          className="secondary-alert"
          style={{ marginTop: 0, ...colors(a.secondaryBackground, a.secondaryTextColor) }}
        >
          <div className="u-wrapper">
            <RichText data={a.secondaryContent} />
          </div>
        </div>
      )}
    </>
  )
}
