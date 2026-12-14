/**
 * Lexical -> HTML renderer for Template 5 rich-text blocks (paragraphs, headings, lists,
 * links, quotes, images, rules, tables, and inline formatting), hoisting block children
 * out of paragraphs to prevent hydration errors.
 */
import React from 'react'
import { cleanHref } from '@/lib/url'
import { BLOCK_CHILD_TYPES } from '../richtextParagraph'
import { A, str, type Any } from './lib'

function inline(node: Any, key: React.Key): React.ReactNode {
  if (!node) return null
  if (node.type === 'linebreak') return <br key={key} />
  if (node.type === 'link' || node.type === 'autolink') {
    const docSlug = node.fields?.doc?.value?.slug
    const rawUrl = str(node.fields?.url) || str(node.url) || (docSlug ? `/${docSlug}` : '')
    return (
      <A key={key} href={cleanHref(rawUrl)} newTab={Boolean(node.fields?.newTab)}>
        {(node.children || []).map((c: Any, i: number) => inline(c, i))}
      </A>
    )
  }
  const text = str(node.text)
  if (!text && !node.children) return null
  let el: React.ReactNode = text
  const f = Number(node.format) || 0
  if (f & 16) el = <code>{el}</code>
  if (f & 1) el = <strong>{el}</strong>
  if (f & 2) el = <em>{el}</em>
  if (f & 4) el = <s>{el}</s>
  if (f & 8) el = <u>{el}</u>
  return <React.Fragment key={key}>{node.children ? node.children.map((c: Any, i: number) => inline(c, i)) : el}</React.Fragment>
}

function renderListItem(li: Any, i: number): React.ReactNode {
  const kids = Array.isArray(li?.children) ? li.children : []
  const hasBlock = kids.some((c: Any) => c && (c.type === 'list' || c.type === 'paragraph'))
  return (
    <li key={i}>
      {hasBlock ? kids.map((c: Any, j: number) => (c.type === 'paragraph' ? <React.Fragment key={j}>{(c.children || []).map((x: Any, k: number) => inline(x, k))}</React.Fragment> : block(c, j))) : kids.map((c: Any, j: number) => inline(c, j))}
    </li>
  )
}

function block(node: Any, key: React.Key): React.ReactNode {
  if (!node || typeof node !== 'object') return null
  const rawKids = Array.isArray(node.children) ? node.children : []
  const kids = rawKids.map((c: Any, i: number) => inline(c, i))
  switch (node.type) {
    case 'heading': {
      const tag = node.tag === 'h1' ? 'h2' : node.tag === 'h5' || node.tag === 'h6' ? 'h4' : node.tag
      const Tag = (['h2', 'h3', 'h4'].includes(tag) ? tag : 'h3') as 'h2' | 'h3' | 'h4'
      return <Tag key={key}>{kids}</Tag>
    }
    case 'quote':
    case 'blockquote': {
      const hasBlocks = rawKids.some((c: Any) => c?.type === 'paragraph' || c?.type === 'list')
      return <blockquote key={key}>{hasBlocks ? rawKids.map((c: Any, i: number) => block(c, i)) : kids}</blockquote>
    }
    case 'horizontalrule':
      return <hr key={key} className="du-rule" />
    case 'upload': {
      const val = node.value
      const src = str(val?.url) || str(val?.sizes?.card?.url) || str(val?.sizes?.hero?.url)
      if (!src) return null
      const caption = str(node.fields?.caption)
      const alt = caption || str(val?.alt)
      return (
        <figure key={key} className={Number(val?.width) > 0 && (Number(val?.width) <= 520 || Number(val?.height) >= Number(val?.width) * 0.8) ? 'du-figure du-figure--inline' : 'du-figure'}>
          <img src={src} alt={alt} loading="lazy" />
          {caption ? <figcaption>{caption}</figcaption> : null}
        </figure>
      )
    }
    case 'table':
      return (
        <div key={key} style={{ overflowX: 'auto' }}>
          <table>
            <tbody>
              {rawKids.map((row: Any, rIdx: number) => (
                <tr key={rIdx}>
                  {(row?.children || []).map((cell: Any, cIdx: number) => {
                    const Cell = Number(cell?.headerState) > 0 ? 'th' : 'td'
                    return <Cell key={cIdx}>{(cell?.children || []).map((c: Any, k: number) => block(c, k))}</Cell>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'block': {
      const text = str(node.fields?.text)
      return text ? <blockquote key={key}>{text}</blockquote> : null
    }
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul'
      return (
        <Tag key={key} style={{ listStyle: 'revert', paddingLeft: '1.4em' }}>
          {rawKids.map((li: Any, i: number) => renderListItem(li, i))}
        </Tag>
      )
    }
    case 'paragraph': {
      if (rawKids.some((c: Any) => c && typeof c === 'object' && BLOCK_CHILD_TYPES.has(c.type))) {
        const parts: React.ReactNode[] = []
        let run: Any[] = []
        const flush = () => {
          if (!run.length) return
          const rendered = run.map((c, i) => inline(c, i))
          run = []
          if (rendered.length) parts.push(<p key={`p-${parts.length}`}>{rendered}</p>)
        }
        for (const c of rawKids) {
          if (c && typeof c === 'object' && BLOCK_CHILD_TYPES.has(c.type)) {
            flush()
            parts.push(block(c, `b-${parts.length}`))
          } else {
            run.push(c)
          }
        }
        flush()
        return <React.Fragment key={key}>{parts}</React.Fragment>
      }
      return kids.length ? <p key={key}>{kids}</p> : null
    }
    default:
      return kids.length ? <p key={key}>{kids}</p> : null
  }
}

export function DuRichText({ data }: { data: Any }) {
  const root = data?.root || data
  const children: Any[] = Array.isArray(root?.children) ? root.children : []
  if (!children.length) return null

  // Officer / leadership profile pattern: [upload photo, heading (name), opening bio paragraph, ...]
  const isProfileLead =
    children.length >= 3 &&
    children[0]?.type === 'upload' &&
    children[1]?.type === 'heading' &&
    children[2]?.type === 'paragraph'

  const startIdx = isProfileLead ? 3 : 0
  const bodyNodes = children.slice(startIdx)

  // runs of 2+ consecutive images render as a photo grid instead of a stack of figures
  const out: React.ReactNode[] = []
  // images float beside text only; an image with no text around it (e.g. a scanned notice) stays full size
  const imageOnly = bodyNodes.every((c) => c?.type === 'upload')
  for (let i = 0; i < bodyNodes.length; i++) {
    let j = i
    while (bodyNodes[j]?.type === 'upload') j++
    if (j - i >= 2) {
      out.push(
        <div key={`g${i}`} className="du-gallery">
          {bodyNodes.slice(i, j).map((n, k) => block({ ...n, value: { ...n.value, width: 0 } }, k))}
        </div>,
      )
      i = j - 1
    } else out.push(block(imageOnly ? { ...bodyNodes[i], value: { ...bodyNodes[i].value, width: 0 } } : bodyNodes[i], i))
  }

  return (
    <>
      {isProfileLead ? (
        <div className="du-profile">
          <div className="du-profile__media">{block({ ...children[0], value: { ...children[0].value, width: 0 } }, 'p-img')}</div>
          <div className="du-profile__body">
            {block(children[1], 'p-head')}
            {block(children[2], 'p-bio')}
          </div>
        </div>
      ) : null}
      {out.length ? <div className="du-prose">{out}</div> : null}
    </>
  )
}
