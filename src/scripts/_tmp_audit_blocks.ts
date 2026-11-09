/* TEMP audit script — enumerate every leaf field of every ox block. Delete when done. */
process.env.PAYLOAD_PUSH = 'false'
import fs from 'fs'
import { getPayload } from 'payload'
const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })

type F = any
export type Leaf = { path: string; type: string; name: string; options?: string[]; conds: number; hasMany?: boolean; relationTo?: any; dflt?: any; required?: boolean }

function walk(fields: F[], prefix: string, out: Leaf[], conds: number) {
  for (const f of fields) {
    const c = conds + (f.admin?.condition ? 1 : 0)
    if (f.type === 'tabs') {
      for (const t of f.tabs) {
        if (t.name) walk(t.fields, `${prefix}${t.name}.`, out, c)
        else walk(t.fields, prefix, out, c)
      }
      continue
    }
    if (f.type === 'row' || f.type === 'collapsible') { walk(f.fields, prefix, out, c); continue }
    if (f.type === 'ui') continue
    if (f.type === 'group') { if (f.name) walk(f.fields, `${prefix}${f.name}.`, out, c); else walk(f.fields, prefix, out, c); continue }
    const path = `${prefix}${f.name}`
    if (f.type === 'array') {
      out.push({ path, type: 'array', name: f.name, conds: c })
      walk(f.fields, `${path}[].`, out, c)
      continue
    }
    if (f.type === 'blocks') {
      out.push({ path, type: 'blocks', name: f.name, conds: c, options: (f.blocks || []).map((b: F) => b.slug) })
      continue
    }
    out.push({
      path,
      type: f.type,
      name: f.name,
      conds: c,
      options: f.options?.map((o: F) => (typeof o === 'string' ? o : o.value)),
      hasMany: f.hasMany,
      relationTo: f.relationTo,
      dflt: typeof f.defaultValue === 'function' ? '(fn)' : f.defaultValue,
      required: f.required,
    })
  }
}

const coll = payload.config.collections.find((c) => c.slug === 'ox-pages')!
const layout = coll.flattenedFields.find((f: F) => f.name === 'layout') as F
const blocks: F[] = layout.blocks
const result: Record<string, Leaf[]> = {}
let total = 0
for (const b of blocks) {
  const out: Leaf[] = []
  walk(b.fields, '', out, 0)
  result[b.slug] = out
  total += out.length
}
fs.writeFileSync(process.argv[2] || 'audit-fields.json', JSON.stringify(result, null, 1))
console.log('blocks', blocks.length, 'leaves', total)
for (const [k, v] of Object.entries(result)) console.log(k, v.length)
process.exit(0)
