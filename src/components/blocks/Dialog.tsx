'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// useLayoutEffect warns during SSR; this component only renders its portal client-side anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex^="-"])'

/**
 * Modal dialog using the prototype's a11y-dialog markup/classes
 * (.dialog > .dialog__overlay + .dialog__container > .dialog-button-close + .dialog__content).
 *
 * Rendered through a portal into document.body so no section stacking context
 * (isolation, z-index, transform on .animate, etc.) can trap it. Do NOT give
 * .dialog an inline `display`: base-utilities.css sets `.dialog { display: flex }`, which
 * makes .dialog__container a flex item so its `z-index: var(--z-modal)` applies and it
 * paints above the (also z-index: --z-modal) .dialog__overlay. With `display: block`
 * the container's z-index is ignored (it is not positioned) and the overlay covers the video.
 */
export const Dialog: React.FC<{
  open: boolean
  onClose: () => void
  /** Accessible name of the dialog (e.g. the video title). */
  label?: string
  closeLabel?: string
  /** Fallback element to return focus to on close, used when nothing (other than body) had focus when the dialog opened. */
  getReturnFocus?: () => HTMLElement | null | undefined
  children: React.ReactNode
}> = ({ open, onClose, label, closeLabel, getReturnFocus, children }) => {
  const [mounted, setMounted] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const returnFocusRef = useRef(getReturnFocus)
  returnFocusRef.current = getReturnFocus

  useEffect(() => setMounted(true), [])

  // Remember the opener before focus moves into the dialog.
  const openerRef = useRef<HTMLElement | null>(null)
  useIsoLayoutEffect(() => {
    if (!open) return
    const active = document.activeElement as HTMLElement | null
    openerRef.current = active && active !== document.body ? active : null
  }, [open])

  useEffect(() => {
    if (!open || !mounted) return
    const body = document.body
    const hadScrollLock = body.classList.contains('remove-scroll')
    body.classList.add('remove-scroll') // .remove-scroll { overflow: hidden } (base-utilities.css)

    closeRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetWidth || el.offsetHeight || el.getClientRects().length,
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    // Keep focus inside the dialog (e.g. tabbing out of the cross-origin iframe).
    const onFocusIn = (e: FocusEvent) => {
      if (dialogRef.current && e.target instanceof Node && !dialogRef.current.contains(e.target)) {
        closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      if (!hadScrollLock) body.classList.remove('remove-scroll')
      const opener = openerRef.current
      const target = opener && opener.isConnected ? opener : returnFocusRef.current?.()
      if (target && target.isConnected) target.focus({ preventScroll: true })
    }
  }, [open, mounted])

  if (!open || !mounted) return null

  return createPortal(
    <div ref={dialogRef} className="dialog" role="dialog" aria-modal="true" aria-label={label}>
      <div className="dialog__overlay" onClick={onClose} />
      <div className="dialog__container" role="document">
        <button ref={closeRef} type="button" className="dialog-button-close" onClick={onClose} aria-label={closeLabel || 'Close'}>
          <span className="dialog-button-close-icon u-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
              <path
                fill="currentColor"
                d="M183.1 137.4C170.6 124.9 150.3 124.9 137.8 137.4C125.3 149.9 125.3 170.2 137.8 182.7L275.2 320L137.9 457.4C125.4 469.9 125.4 490.2 137.9 502.7C150.4 515.2 170.7 515.2 183.2 502.7L320.5 365.3L457.9 502.6C470.4 515.1 490.7 515.1 503.2 502.6C515.7 490.1 515.7 469.8 503.2 457.3L365.8 320L503.1 182.6C515.6 170.1 515.6 149.8 503.1 137.3C490.6 124.8 470.3 124.8 457.8 137.3L320.5 274.7L183.1 137.4z"
              />
            </svg>
          </span>
        </button>
        <div className="dialog__content">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
