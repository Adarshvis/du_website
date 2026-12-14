'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'

type ScopeKind =
  | 'organizationUnits'
  | 'categoryGroups'
  | 'categories'
  | 'colleges'
  | 'memberTypes'
  | 'studentLevels'

interface ScopeOption {
  value: string
  label: string
  meta?: string
}

let cachedSettingsPromise: Promise<Record<string, any> | null> | null = null

function fetchGrievanceOptionsOnce(): Promise<Record<string, any> | null> {
  if (!cachedSettingsPromise) {
    cachedSettingsPromise = fetch('/api/globals/du-grievance-settings?depth=0', {
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  }
  return cachedSettingsPromise
}

export function GrievanceScopePicker(props: any) {
  const { path, field } = props
  const scopeKind: ScopeKind = field?.admin?.custom?.scopeKind || 'organizationUnits'
  const { value, setValue, showError } = useField<string[] | null>({ path })
  const [rawSettings, setRawSettings] = useState<Record<string, any> | null>(null)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let active = true
    fetchGrievanceOptionsOnce().then((doc) => {
      if (active) setRawSettings(doc)
    })
    return () => {
      active = false
    }
  }, [])

  const selected = useMemo<string[]>(() => {
    if (!Array.isArray(value)) return []
    return value.map((v) => String(v)).filter(Boolean)
  }, [value])

  const options = useMemo<ScopeOption[]>(() => {
    if (!rawSettings) return []
    switch (scopeKind) {
      case 'organizationUnits':
        return (rawSettings.organizationUnits || []).map((u: any) => ({
          value: String(u.code || ''),
          label: String(u.label || ''),
          meta: u.studentLevels ? `Levels: ${u.studentLevels}` : undefined,
        }))
      case 'categoryGroups':
        return (rawSettings.categoryGroups || []).map((g: any) => ({
          value: String(g.value || ''),
          label: String(g.label || ''),
          meta: g.memberTypes ? `Member codes: ${g.memberTypes}` : undefined,
        }))
      case 'categories':
        return (rawSettings.categories || []).map((c: any) => ({
          value: String(c.value || ''),
          label: String(c.label || ''),
          meta: c.groupValue ? `Group ${c.groupValue}` : undefined,
        }))
      case 'colleges':
        return (rawSettings.colleges || []).map((c: any) => ({
          value: String(c.value || c.label || ''),
          label: String(c.label || ''),
        }))
      case 'memberTypes':
        return (rawSettings.memberTypes || []).map((m: any) => ({
          value: String(m.value || ''),
          label: String(m.label || ''),
        }))
      case 'studentLevels':
        return (rawSettings.studentLevels || []).map((l: any) => ({
          value: String(l.value || ''),
          label: String(l.label || ''),
        }))
      default:
        return []
    }
  }, [rawSettings, scopeKind])

  const labelByValue = useMemo(() => {
    const map = new Map<string, string>()
    for (const opt of options) {
      map.set(opt.value, opt.label)
    }
    return map
  }, [options])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q),
    )
  }, [options, search])

  const toggle = (val: string) => {
    const next = selected.includes(val) ? selected.filter((x) => x !== val) : [...selected, val]
    setValue(next)
  }

  return (
    <div style={{ marginBottom: 18 }}>
      <FieldLabel label={field?.label} path={path} required={field?.required} />

      <div
        style={{
          marginTop: 6,
          padding: '10px 12px',
          borderRadius: 6,
          border: '1px solid var(--theme-elevation-200)',
          background: 'var(--theme-elevation-50)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--theme-elevation-700)', fontWeight: 600 }}>
            {selected.length === 0 ? 'None selected (unrestricted for this filter)' : `${selected.length} selected`}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            {selected.length > 0 ? (
              <button
                type="button"
                onClick={() => setValue([])}
                style={{
                  fontSize: '0.75rem',
                  padding: '3px 8px',
                  borderRadius: 4,
                  border: '1px solid var(--theme-elevation-250)',
                  background: 'transparent',
                  color: 'var(--theme-text)',
                  cursor: 'pointer',
                }}
              >
                Clear ({selected.length})
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 4,
                border: '1px solid var(--theme-elevation-300)',
                background: 'var(--theme-elevation-100)',
                color: 'var(--theme-text)',
                cursor: 'pointer',
              }}
            >
              {expanded ? 'Collapse List' : `Select Items (${options.length})`}
            </button>
          </div>
        </div>

        {selected.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {selected.map((val) => (
              <span
                key={val}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 8px',
                  borderRadius: 999,
                  fontSize: '0.75rem',
                  background: 'var(--theme-elevation-150)',
                  color: 'var(--theme-text)',
                }}
              >
                <span>{labelByValue.get(val) || val}</span>
                <button
                  type="button"
                  onClick={() => toggle(val)}
                  aria-label={`Remove ${labelByValue.get(val) || val}`}
                  style={{
                    border: 0,
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'inherit',
                    padding: 0,
                    fontWeight: 700,
                  }}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        ) : null}

        {expanded ? (
          <div style={{ marginTop: 10 }}>
            <input
              type="search"
              placeholder={`Search ${options.length} options...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                marginBottom: 8,
                fontSize: '0.8125rem',
                borderRadius: 4,
                border: '1px solid var(--theme-elevation-250)',
                background: 'var(--theme-input-bg, var(--theme-bg))',
                color: 'var(--theme-text)',
                boxSizing: 'border-box',
              }}
            />
            <div
              style={{
                maxHeight: 220,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                paddingRight: 4,
              }}
            >
              {filtered.length === 0 ? (
                <div style={{ fontSize: '0.8125rem', color: 'var(--theme-elevation-500)', padding: 6 }}>
                  {options.length === 0
                    ? 'No options found in Template 5: Grievance Portal yet.'
                    : 'No matching items.'}
                </div>
              ) : (
                filtered.slice(0, 200).map((opt, idx) => {
                  const checked = selected.includes(opt.value)
                  return (
                    <label
                      key={`${opt.value}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '4px 6px',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: '0.8125rem',
                        background: checked ? 'var(--theme-elevation-100)' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(opt.value)}
                      />
                      <span style={{ flex: 1 }}>
                        {opt.label}{' '}
                        <span style={{ color: 'var(--theme-elevation-500)', fontSize: '0.75rem' }}>
                          ({opt.value}{opt.meta ? ` · ${opt.meta}` : ''})
                        </span>
                      </span>
                    </label>
                  )
                })
              )}
              {filtered.length > 200 ? (
                <div style={{ fontSize: '0.75rem', color: 'var(--theme-elevation-500)', padding: '4px 6px' }}>
                  Showing first 200 matches. Refine your search query above.
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <FieldDescription description={field?.admin?.description} path={path} />
      <FieldError path={path} showError={showError} />
    </div>
  )
}
