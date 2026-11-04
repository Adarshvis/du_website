'use client'

import React, { useState } from 'react'

export type GatewayOption = {
  label: string
  url: string
}

export type AudienceGatewayProps = {
  title?: string
  options?: GatewayOption[]
  buttonLabelPrefix?: string
}

export const AudienceGateway: React.FC<AudienceGatewayProps> = ({
  title = 'Start your journey:',
  options = [
    { label: 'Undergraduate Majors', url: 'https://www.usf.edu/undergrad-catalog-programs-a-z' },
    { label: 'Cost Calculator', url: 'https://tup-ofa.forest.usf.edu/cost_calculator' },
    { label: 'Financial Aid', url: '/financial-aid/getstarted.html' },
    { label: 'Check Application Status', url: 'https://discover.usf.edu/apply/status' },
    { label: 'Graduate Programs', url: 'https://www.usf.edu/gradprograms' },
    { label: 'Future Freshman Students', url: '/admissions/freshmen' },
    { label: 'Future Transfer Students', url: '/admissions/transfer' },
    { label: 'Future International Students', url: '/admissions/international' },
    { label: 'Future Medical Students', url: 'https://health.usf.edu/education' },
  ],
}) => {
  const [selectedUrl, setSelectedUrl] = useState(options[0]?.url || '#')
  const [selectedLabel, setSelectedLabel] = useState(options[0]?.label || '')

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    setSelectedUrl(val)
    const matched = options.find((o) => o.url === val)
    if (matched) setSelectedLabel(matched.label)
  }

  return (
    <div className="audience-gateway">
      <div className="audience-gateway--js">
        <div className="audience-gateway__inner">
          <div className="audience-gateway__label">
            <label htmlFor="audience-select">{title}</label>
          </div>
          <div className="audience-gateway__select">
            <select
              name="audience"
              id="audience-select"
              value={selectedUrl}
              onChange={handleChange}
            >
              {options.map((opt, idx) => (
                <option key={idx} value={opt.url}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <a
              href={selectedUrl}
              id="audience-gateway-button"
              className="audience-gateway__button button"
              aria-live="polite"
            >
              <span className="button__content">
                <span>
                  Get Info<span className="u-hidden"> for </span>
                  <span id="audience-gateway-button-choice" className="u-hidden">
                    {selectedLabel}
                  </span>
                </span>
                <span className="chevron-right u-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                    <path fill="currentColor" d="M471.1 297.4C483.6 309.9 483.6 330.2 471.1 342.7L279.1 534.7C266.6 547.2 246.3 547.2 233.8 534.7C221.3 522.2 221.3 501.9 233.8 489.4L403.2 320L233.9 150.6C221.4 138.1 221.4 117.8 233.9 105.3C246.4 92.8 266.7 92.8 279.2 105.3L471.2 297.3z" />
                  </svg>
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

