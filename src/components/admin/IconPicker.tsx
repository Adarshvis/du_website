'use client'
/**
 * Admin visual icon picker: displays live SVG previews for both template built-in icons
 * and Lucide icons inside every `select` Icon field across all 5 templates.
 * Underlying DB field stays a standard Payload `select` (non-destructive Postgres enum).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import { LucideIcon } from '../LucideIcon'
import { isLucideIcon } from '@/lib/lucideIcons'
import { DU_ICON_PATHS } from '../du/DuIcons'
import { OX_ICON_NODES } from '../ox/OxIcons'
import { UB_FILLED, UB_STROKE } from '../ub/icons'
import { ctaIcons } from '../blocks/icons'

const ALIAS_LUCIDE: Record<string, string> = {
  auto: 'lucide:sparkles',
  chevron: 'lucide:chevron-right',
  network: 'lucide:network',
  monument: 'lucide:landmark',
  circuit: 'lucide:cpu',
  earth: 'lucide:globe',
  chart: 'lucide:chart-bar',
}

function IconPreview({ name }: { name?: string | null }) {
  if (!name || name === 'none') {
    return (
      <span style={{ fontSize: 11, opacity: 0.45, lineHeight: 1 }} aria-hidden="true">
        —
      </span>
    )
  }
  if (isLucideIcon(name)) {
    return <LucideIcon name={name} size={18} strokeWidth={1.85} />
  }
  if (DU_ICON_PATHS[name]) {
    return (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {DU_ICON_PATHS[name]}
      </svg>
    )
  }
  if (OX_ICON_NODES[name]) {
    return (
      <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true">
        {OX_ICON_NODES[name]}
      </svg>
    )
  }
  if (UB_FILLED[name] || UB_STROKE[name]) {
    const filled = UB_FILLED[name]
    const d = filled || UB_STROKE[name]
    return (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        aria-hidden="true"
        {...(filled
          ? { fill: 'currentColor' }
          : { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' })}
      >
        <path d={d} />
      </svg>
    )
  }
  if (ctaIcons[name]) {
    return (
      <span
        aria-hidden="true"
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18 }}
        className="du-admin-svg-preview"
        dangerouslySetInnerHTML={{
          __html: ctaIcons[name].replace('<svg ', '<svg width="16" height="16" style="display:block;max-width:100%;max-height:100%" '),
        }}
      />
    )
  }
  if (ALIAS_LUCIDE[name]) {
    return <LucideIcon name={ALIAS_LUCIDE[name]} size={18} strokeWidth={1.85} />
  }
  return <LucideIcon name={`lucide:${name}`} size={18} strokeWidth={1.85} />
}

type Opt = { label: string; value: string }

export function IconPicker(props: any) {
  const { path, field, readOnly } = props
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'all' | 'builtin' | 'lucide'>('all')
  const wrapRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const options: Opt[] = useMemo(
    () =>
      (Array.isArray(field?.options) ? field.options : []).map((o: any) =>
        typeof o === 'string'
          ? { label: o, value: o }
          : { label: typeof o?.label === 'string' ? o.label : String(o?.value ?? ''), value: String(o?.value ?? '') },
      ),
    [field?.options],
  )

  const selected = options.find((o) => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return options.filter((o) => {
      const lucide = isLucideIcon(o.value)
      if (tab === 'builtin' && lucide) return false
      if (tab === 'lucide' && !lucide) return false
      if (!q) return true
      return o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    })
  }, [options, query, tab])

  useEffect(() => {
    if (!open) return
    searchRef.current?.focus()
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const label = typeof field?.label === 'string' ? field.label : field?.name

  return (
    <div className="field-type select" style={{ position: 'relative' }} ref={wrapRef}>
      <FieldLabel label={field?.label} path={path} required={field?.required} />
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button
          type="button"
          disabled={readOnly}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen((v) => !v)}
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 40,
            padding: '6px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-elevation-800)',
            font: 'inherit',
            textAlign: 'left',
            cursor: readOnly ? 'default' : 'pointer',
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              flex: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 4,
              background: 'var(--theme-elevation-100)',
              color: 'var(--theme-elevation-900)',
            }}
          >
            <IconPreview name={value} />
          </span>
          <span
            style={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              opacity: selected ? 1 : 0.6,
            }}
          >
            {selected ? selected.label : 'Select an icon…'}
          </span>
          <span style={{ opacity: 0.6, fontSize: 12 }} aria-hidden="true">
            {open ? '▲' : '▼'}
          </span>
        </button>
        {value && !readOnly && (
          <button
            type="button"
            className="btn btn--style-secondary btn--size-small"
            style={{ margin: 0, minHeight: 40 }}
            aria-label={`Clear ${label}`}
            onClick={() => setValue(null)}
          >
            ×
          </button>
        )}
      </div>

      {open && !readOnly && (
        <div
          role="dialog"
          aria-label={`${label} picker`}
          style={{
            position: 'absolute',
            zIndex: 60,
            top: '100%',
            left: 0,
            right: 0,
            minWidth: 320,
            marginTop: 4,
            padding: 10,
            borderRadius: 6,
            background: 'var(--theme-elevation-0)',
            border: '1px solid var(--theme-elevation-200)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, .35)',
          }}
        >
          <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder="Search icons (e.g. graduation, book, lucide)…"
              onChange={(e) => setQuery(e.target.value)}
              style={{
                flex: '1 1 180px',
                minWidth: 0,
                height: 34,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--theme-elevation-150)',
                background: 'var(--theme-input-bg)',
                color: 'var(--theme-elevation-800)',
                font: 'inherit',
                fontSize: 13,
              }}
            />
            <div style={{ display: 'inline-flex', gap: 4 }}>
              {(
                [
                  ['all', 'All'],
                  ['builtin', 'Built-in'],
                  ['lucide', 'Lucide'],
                ] as const
              ).map(([key, text]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  style={{
                    height: 34,
                    padding: '0 10px',
                    borderRadius: 4,
                    border: '1px solid var(--theme-elevation-200)',
                    background: tab === key ? 'var(--theme-elevation-800)' : 'var(--theme-elevation-50)',
                    color: tab === key ? 'var(--theme-elevation-0)' : 'var(--theme-elevation-800)',
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>

          <div
            role="listbox"
            style={{
              maxHeight: 280,
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: 4,
              paddingRight: 2,
            }}
          >
            {filtered.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', padding: '16px 8px', textAlign: 'center', opacity: 0.65, fontSize: 13 }}>
                No matching icons
              </div>
            ) : (
              filtered.map((opt) => {
                const active = opt.value === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setValue(opt.value)
                      setOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 8px',
                      borderRadius: 4,
                      border: active ? '1px solid var(--theme-elevation-600)' : '1px solid transparent',
                      background: active ? 'var(--theme-elevation-150)' : 'transparent',
                      color: 'var(--theme-elevation-850)',
                      fontSize: 13,
                      textAlign: 'left',
                      cursor: 'pointer',
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        flex: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 4,
                        background: 'var(--theme-elevation-100)',
                      }}
                    >
                      <IconPreview name={opt.value} />
                    </span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {opt.label}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}

      {showError && <FieldError message={errorMessage} path={path} showError />}
      <FieldDescription description={field?.admin?.description} path={path} />
    </div>
  )
}
