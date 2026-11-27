/**
 * Minimal Lexical → HTML renderer for Template 5 rich-text blocks (paragraphs, headings, lists,
 * links, quotes and inline bold/italic/underline). Enough for interior / bridged content.
 */
import React from 'react'
import { A, str, type Any } from './lib'

function inline(node: Any, key: React.Key): React.ReactNode {
  if (!node) return null
  if (node.type === 'linebreak') return <br key={key} />
  if (node.type === 'link' || node.type === 'autolink') {
    const url = str(node.fields?.url) || str(node.url)
    return (
      <A key={key} href={url} newTab={node.fields?.newTab}>
        {(node.children || []).map((c: Any, i: number) => inline(c, i))}
      </A>
    )
  }
  const text = str(node.text)
  if (!text && !node.children) return null
  let el: React.ReactNode = text
  const f = Number(node.format) || 0
  if (f & 1) el = <strong>{el}</strong>
  if (f & 2) el = <em>{el}</em>
  if (f & 8) el = <u>{el}</u>
  return <React.Fragment key={key}>{node.children ? node.children.map((c: Any, i: number) => inline(c, i)) : el}</React.Fragment>
}

function block(node: Any, key: React.Key): React.ReactNode {
  if (!node) return null
  const kids = (node.children || []).map((c: Any, i: number) => inline(c, i))
  switch (node.type) {
    case 'heading': {
      const Tag = (['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h3') as 'h2' | 'h3' | 'h4'
      return <Tag key={key}>{kids}</Tag>
    }
    case 'quote':
      return <blockquote key={key}>{kids}</blockquote>
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul'
      return (
        <Tag key={key} style={{ listStyle: 'revert', paddingLeft: '1.4em' }}>
          {(node.children || []).map((li: Any, i: number) => (
            <li key={i}>{(li.children || []).map((c: Any, j: number) => inline(c, j))}</li>
          ))}
        </Tag>
      )
    }
    case 'paragraph':
      return kids.length ? <p key={key}>{kids}</p> : null
    default:
      return kids.length ? <p key={key}>{kids}</p> : null
  }
}

export function DuRichText({ data }: { data: Any }) {
  const root = data?.root || data
  const children: Any[] = Array.isArray(root?.children) ? root.children : []
  if (!children.length) return null
  return <div className="du-prose">{children.map((n, i) => block(n, i))}</div>
}
