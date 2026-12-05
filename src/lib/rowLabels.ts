/**
 * Gives every array field in the CMS a readable row label (src/components/admin/RowLabel.tsx), so long
 * lists such as DU Header → Primary navigation show "02 · About DU" instead of "Nav 02".
 * Arrays that already set their own RowLabel are left alone. Admin-only: no database change.
 */
import type { Block, CollectionConfig, Field, GlobalConfig } from 'payload'

const ROW_LABEL = '/components/admin/RowLabel#SmartRowLabel'

function walk(fields: Field[] | undefined): void {
  if (!fields) return
  for (const f of fields as any[]) {
    if (f.type === 'array') {
      f.admin = f.admin || {}
      f.admin.components = f.admin.components || {}
      if (!f.admin.components.RowLabel) f.admin.components.RowLabel = ROW_LABEL
    }
    if (Array.isArray(f.fields)) walk(f.fields)
    if (f.type === 'tabs') for (const t of f.tabs || []) walk(t.fields)
    if (f.type === 'blocks') for (const b of (f.blocks || []) as Block[]) walk(b.fields)
  }
}

export function withRowLabels<T extends CollectionConfig | GlobalConfig>(configs: T[]): T[] {
  for (const c of configs) walk(c.fields)
  return configs
}
