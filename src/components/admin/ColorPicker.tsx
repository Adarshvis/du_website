'use client'
/**
 * Admin colour field: a hue/saturation wheel + brightness slider + hex box (paste exact values) + Clear.
 * Stores the same `#rrggbb` string the old hex text fields stored, so existing data and validation are
 * unchanged. Attached to every hex colour field via COLOR_PICKER (src/globals/fields.ts).
 */
import React, { useEffect, useRef, useState } from 'react'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
type HSV = { h: number; s: number; v: number }

function hexToHsv(hex: string): HSV {
  let x = hex.slice(1)
  if (x.length === 3) x = x.replace(/./g, (c) => c + c)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max }
}

function hsvToHex({ h, s, v }: HSV) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return '#' + [f(5), f(3), f(1)].map((n) => n.toString(16).padStart(2, '0')).join('')
}

const SIZE = 168

export function ColorPicker(props: any) {
  const { path, field, readOnly } = props
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  const valid = typeof value === 'string' && HEX.test(value)
  const [hsv, setHsv] = useState<HSV>(() => (valid ? hexToHsv(value!) : { h: 0, s: 0, v: 1 }))
  const [text, setText] = useState(value || '')
  const [open, setOpen] = useState(false)
  const wheel = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)

  // follow outside changes (form reset, another tab)
  useEffect(() => {
    setText(value || '')
    if (typeof value === 'string' && HEX.test(value) && hsvToHex(hsv) !== value.toLowerCase()) setHsv(hexToHsv(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const commit = (next: HSV) => {
    setHsv(next)
    const hex = hsvToHex(next)
    setText(hex)
    setValue(hex)
  }

  const pick = (e: React.PointerEvent) => {
    const r = wheel.current!.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2
    const y = e.clientY - r.top - r.height / 2
    const h = ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360
    const s = Math.min(1, Math.hypot(x, y) / (r.width / 2))
    commit({ h, s, v: hsv.v || 1 })
  }

  const angle = ((hsv.h - 90) * Math.PI) / 180
  const dot = { left: SIZE / 2 + Math.cos(angle) * hsv.s * (SIZE / 2), top: SIZE / 2 + Math.sin(angle) * hsv.s * (SIZE / 2) }
  const label = typeof field?.label === 'string' ? field.label : field?.name

  return (
    <div className="field-type text" style={{ position: 'relative' }} ref={box}>
      <FieldLabel label={field?.label} path={path} required={field?.required} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          disabled={readOnly}
          aria-label={`Choose ${label}`}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          style={{
            width: 40,
            height: 40,
            flex: 'none',
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-250)',
            cursor: readOnly ? 'default' : 'pointer',
            background: valid
              ? value!
              : 'repeating-conic-gradient(var(--theme-elevation-150) 0 25%, var(--theme-elevation-50) 0 50%) 0 0 / 12px 12px',
          }}
        />
        <input
          type="text"
          value={text}
          disabled={readOnly}
          placeholder="Default (empty)"
          aria-label={`${label} hex value`}
          onChange={(e) => {
            const t = e.target.value.trim()
            setText(t)
            setValue(t || null)
            if (HEX.test(t)) setHsv(hexToHsv(t))
          }}
          style={{ flex: 1, minWidth: 0, height: 40, padding: '0 12px', borderRadius: 4, border: '1px solid var(--theme-elevation-150)', background: 'var(--theme-input-bg)', color: 'var(--theme-elevation-800)', font: 'inherit' }}
        />
        {value && !readOnly && (
          <button type="button" className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }} onClick={() => { setValue(null); setText('') }}>
            Clear
          </button>
        )}
      </div>
      {open && !readOnly && (
        <div
          role="dialog"
          aria-label={`${label} colour wheel`}
          style={{ position: 'absolute', zIndex: 50, top: '100%', left: 0, marginTop: 6, padding: 14, borderRadius: 8, background: 'var(--theme-elevation-0)', border: '1px solid var(--theme-elevation-150)', boxShadow: '0 8px 24px rgba(0,0,0,.25)' }}
        >
          <div
            ref={wheel}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              pick(e)
            }}
            onPointerMove={(e) => e.buttons === 1 && pick(e)}
            style={{
              position: 'relative',
              width: SIZE,
              height: SIZE,
              borderRadius: '50%',
              cursor: 'crosshair',
              touchAction: 'none',
              background: 'radial-gradient(circle closest-side, #fff, transparent), conic-gradient(red, yellow, lime, cyan, blue, magenta, red)',
              filter: `brightness(${Math.max(hsv.v, 0.05)})`,
            }}
          >
            <span style={{ position: 'absolute', ...dot, width: 14, height: 14, margin: '-7px 0 0 -7px', borderRadius: '50%', border: '2px solid #fff', boxShadow: '0 0 0 1px #000', pointerEvents: 'none' }} />
          </div>
          <label style={{ display: 'block', marginTop: 12, fontSize: 12 }}>
            Brightness
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(hsv.v * 100)}
              onChange={(e) => commit({ ...hsv, v: Number(e.target.value) / 100 })}
              // reset Payload's text-input styling, then a black → full-colour track
              style={{
                display: 'block',
                width: SIZE,
                height: 14,
                margin: '6px 0 0',
                padding: 0,
                border: 0,
                borderRadius: 7,
                boxShadow: 'none',
                appearance: 'auto',
                accentColor: hsvToHex({ ...hsv, v: 1 }),
                background: `linear-gradient(to right, #000, ${hsvToHex({ ...hsv, v: 1 })})`,
              }}
            />
          </label>
        </div>
      )}
      {showError && <FieldError message={errorMessage} path={path} showError />}
      <FieldDescription description={field?.admin?.description} path={path} />
    </div>
  )
}
