'use client'

import React from 'react'
import type { Alert } from '@/payload-types'

export type AlertBannerProps = {
  alertData?: Alert | Partial<Alert> | null
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ alertData }) => {
  const showEmergency = Boolean(alertData?.emergencyActive)
  const showSecondary = Boolean(alertData?.secondaryActive)

  return (
    <>
      {showEmergency && (
        <div id="emergency-homepage" className="emergency" style={{ display: 'block' }}>
          <div className="u-wrapper">
            <div className="emergency-alert">
              <h2 className="emergency-heading">
                <span>Emergency</span> - <span className="emergency-type">{alertData?.emergencyType || 'Advisory'}</span>
              </h2>
            </div>
            <div className="emergency-details">
              {alertData?.emergencyDate && (
                <p className="emergency-meta">
                  <span className="emergency-date">{alertData.emergencyDate}</span>
                </p>
              )}
              {alertData?.emergencyText && (
                <p className="emergency-text">{alertData.emergencyText}</p>
              )}
            </div>
            <a
              className="emergency-link"
              href={alertData?.emergencyLink || 'https://www.usf.edu/usfalerts'}
              target="_blank"
              rel="noopener noreferrer"
            >
              {alertData?.emergencyLinkLabel || 'usf.edu/usfalerts'}
            </a>
          </div>
        </div>
      )}

      {showSecondary && (
        <div id="secondary-homepage" className="secondary-alert" style={{ marginTop: 0 }}>
          <div className="u-wrapper">
            {typeof alertData?.secondaryContent === 'string' ? (
              <p>{alertData.secondaryContent}</p>
            ) : null}
          </div>
        </div>
      )}
    </>
  )
}

