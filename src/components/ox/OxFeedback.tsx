import React from 'react'
import { Icon, type Any } from './lib'

/** "Was this page helpful?" band (proto shared/feedback.html), from ox-theme-settings.feedback. */
export function OxFeedback({ settings }: { settings?: Any }) {
  const fb = settings?.feedback
  if (fb?.enabled === false) return null
  return (
    <section className="l-section c-feedback-section" aria-labelledby="feedback-title" data-feedback="">
      <div className="l-container">
        <div className="c-feedback__row">
          <h2 className="c-feedback__title" id="feedback-title">
            {fb?.heading || 'Was this page helpful?'}
          </h2>
          <ul className="c-feedback__actions">
            <li>
              <button className="c-btn c-btn--primary c-btn--block c-btn--split" type="button" data-feedback-answer="yes">
                {fb?.yesLabel || 'Yes, it was'} <Icon name="chevron-right" />
              </button>
            </li>
            <li>
              <button className="c-btn c-btn--primary c-btn--block c-btn--split" type="button" data-feedback-answer="no">
                {fb?.noLabel || "No, it wasn't"} <Icon name="chevron-right" />
              </button>
            </li>
          </ul>
        </div>
        <p className="c-feedback__thanks" tabIndex={-1} hidden>
          {fb?.thanksMessage || 'Thank you — your feedback helps us improve this website.'}
        </p>
      </div>
    </section>
  )
}
