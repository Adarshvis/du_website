/**
 * Lexical → proto-ox `.c-prose` markup (no HTML strings: every node becomes React elements).
 *   paragraph → <p>, headings → <h2 id> … (ids from text so .c-toc anchors work),
 *   lists → plain <ul>/<ol> with nested lists inside the parent <li>,
 *   quote → <blockquote><p>, upload → <figure><img><figcaption> or <img class="align-left|right">,
 *   oxLead → <p class="lead">, oxBreakout → <p class="breakout">, links → <a> (internal docs resolved).
 */
import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { JSXConverters } from '@payloadcms/richtext-lexical/react'
import { A, Img, arr, cx, lexicalText, mediaDoc, slugify, type Any } from './lib'

const COLLECTION_PATH: Record<string, string> = { news: '/news/', events: '/events/', pages: '/', 'ox-pages': '/' }

export function docHref(relationTo: string, value: Any) {
  const slug = value && typeof value === 'object' ? value.slug : null
  if (!slug) return '#'
  if (slug === 'home') return '/'
  return `${COLLECTION_PATH[relationTo] ?? '/'}${slug}`
}

type Opts = {
  /** class on every <p> (e.g. c-page-hero__intro) */
  pClass?: string
  /** class on every <a> (e.g. "u-ul u-ul--on" in the hero intro) */
  linkClass?: string
  /** id for the first h2 (prose chunks carry their proto h2[id] in sec.anchor) */
  firstH2Id?: string
}

function makeConverters(opts: Opts): (args: { defaultConverters: Any }) => Any {
  return ({ defaultConverters }) => {
    let firstH2 = opts.firstH2Id
    const linkHref = (node: Any) =>
      node.fields?.linkType === 'internal' ? docHref(node.fields?.doc?.relationTo, node.fields?.doc?.value) : node.fields?.url || '#'
    const link = ({ node, nodesToJSX }: Any) => (
      <A href={linkHref(node)} newTab={node.fields?.newTab} className={opts.linkClass}>
        {nodesToJSX({ nodes: node.children })}
      </A>
    )
    const conv: Any = {
      ...defaultConverters,
      paragraph: ({ node, nodesToJSX }: Any) => {
        const children = nodesToJSX({ nodes: node.children })
        if (!children?.length) return null
        return <p className={opts.pClass}>{children}</p>
      },
      heading: ({ node, nodesToJSX }: Any) => {
        const Tag = (['h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag) ? node.tag : 'h2') as 'h2'
        let id = Tag === 'h2' || Tag === 'h3' ? slugify(lexicalText(node)) || undefined : undefined
        if (Tag === 'h2' && firstH2) {
          id = firstH2
          firstH2 = undefined
        }
        return <Tag id={id}>{nodesToJSX({ nodes: node.children })}</Tag>
      },
      quote: ({ node, nodesToJSX }: Any) => (
        <blockquote>
          <p>{nodesToJSX({ nodes: node.children })}</p>
        </blockquote>
      ),
      list: ({ node, nodesToJSX }: Any) => {
        const Tag = (node.tag === 'ol' ? 'ol' : 'ul') as 'ul'
        // Lexical stores a nested list as its own <li> (only child = list); proto nests it in the previous <li>.
        const items: { node: Any; nested: Any[] }[] = []
        for (const child of arr(node.children)) {
          const onlyLists = arr(child.children).length > 0 && arr(child.children).every((c: Any) => c.type === 'list')
          if (onlyLists && items.length) items[items.length - 1].nested.push(...arr(child.children))
          else items.push({ node: child, nested: onlyLists ? arr(child.children) : [] })
        }
        return (
          <Tag>
            {items.map((it, i) => (
              <li key={i}>
                {nodesToJSX({ nodes: arr(it.node.children).filter((c: Any) => c.type !== 'list' || !it.nested.includes(c)) })}
                {it.nested.length > 0 && nodesToJSX({ nodes: it.nested })}
              </li>
            ))}
          </Tag>
        )
      },
      link,
      autolink: link,
      upload: ({ node }: Any) => {
        const doc = mediaDoc(node.value)
        if (!doc?.url) return null
        const align = node.fields?.align
        if (!String(doc.mimeType || 'image').startsWith('image')) {
          return (
            <p>
              <a href={doc.url}>{doc.filename || doc.alt || doc.url}</a>
            </p>
          )
        }
        if (align === 'left' || align === 'right') {
          return <Img media={doc} className={`align-${align}`} />
        }
        const caption = node.fields?.caption || doc.caption
        return (
          <figure>
            <Img media={doc} size="card" />
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        )
      },
      blocks: {
        ...(defaultConverters.blocks || {}),
        oxLead: ({ node }: Any) => <p className="lead">{node.fields?.text}</p>,
        oxBreakout: ({ node }: Any) => <p className="breakout">{node.fields?.text}</p>,
      },
    }
    return conv as JSXConverters
  }
}

/** True when the editor state has any visible content (text, uploads, lead/breakout blocks, rules…). */
export const hasRich = (data: Any): boolean =>
  Boolean(data?.root) &&
  (Array.isArray(data.root.children) ? data.root.children : []).some(
    (n: Any) => n && (n.type !== 'paragraph' || lexicalText(n).trim() !== '' || (Array.isArray(n.children) && n.children.some((c: Any) => c.type !== 'text' && c.type !== 'linebreak'))),
  )

/**
 * Renders Lexical rich text. `className` → wrapping div (e.g. "c-prose"); `bare` → no wrapper.
 */
export function OxRich({
  data,
  className,
  bare,
  pClass,
  linkClass,
  firstH2Id,
}: {
  data: Any
  className?: string
  bare?: boolean
} & Opts) {
  if (!data || !data.root || !hasRich(data)) return null
  return (
    <RichText
      data={data}
      converters={makeConverters({ pClass, linkClass, firstH2Id }) as Any}
      disableContainer={bare}
      className={bare ? undefined : cx(className) || undefined}
      disableIndent
      disableTextAlign
    />
  )
}
