import React from 'react'

export const BLOCK_CHILD_TYPES = new Set([
  'horizontalrule',
  'upload',
  'heading',
  'list',
  'quote',
  'blockquote',
  'block',
  'table',
])

type ParagraphRenderArgs = {
  node: any
  nodesToJSX: (args: { nodes: any[] }) => React.ReactNode[]
  className?: string
  emptyFallback?: React.ReactNode
}

/**
 * Renders a Lexical `paragraph` node without ever nesting block-level children (e.g. `horizontalrule` -> `<hr>`)
 * inside `<p>`, preventing React/HTML hydration errors while preserving surrounding inline runs as `<p>`.
 */
export function renderLexicalParagraph({
  node,
  nodesToJSX,
  className,
  emptyFallback = null,
}: ParagraphRenderArgs): React.ReactNode {
  const children: any[] = Array.isArray(node?.children) ? node.children : []
  const hasBlockChild = children.some((c) => c && typeof c === 'object' && BLOCK_CHILD_TYPES.has(c.type))

  if (!hasBlockChild) {
    const rendered = nodesToJSX({ nodes: children })
    if (!rendered?.length) return emptyFallback
    return <p className={className}>{rendered}</p>
  }

  const parts: React.ReactNode[] = []
  let inlineRun: any[] = []

  const flushInline = () => {
    if (!inlineRun.length) return
    const rendered = nodesToJSX({ nodes: inlineRun })
    inlineRun = []
    if (rendered?.length) {
      parts.push(
        <p key={`p-${parts.length}`} className={className}>
          {rendered}
        </p>,
      )
    }
  }

  for (const child of children) {
    if (child && typeof child === 'object' && BLOCK_CHILD_TYPES.has(child.type)) {
      flushInline()
      const renderedBlock = nodesToJSX({ nodes: [child] })
      if (renderedBlock?.length) {
        if (renderedBlock.length === 1 && React.isValidElement(renderedBlock[0])) {
          parts.push(React.cloneElement(renderedBlock[0], { key: `b-${parts.length}` }))
        } else {
          parts.push(<React.Fragment key={`b-${parts.length}`}>{renderedBlock}</React.Fragment>)
        }
      }
    } else {
      inlineRun.push(child)
    }
  }
  flushInline()

  if (!parts.length) return emptyFallback
  if (parts.length === 1) return parts[0]
  return parts
}
