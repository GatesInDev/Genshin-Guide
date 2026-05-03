import React from 'react'

export const ELEMENT_COLORS: Record<string, string> = {
  Pyro:     '#ef7a40',
  Hydro:    '#31a2f4',
  Anemo:    '#4ec99a',
  Geo:      '#c8a835',
  Electro:  '#a176d1',
  Cryo:     '#7cc9e5',
  Dendro:   '#79c41e',
  Physical: '#aaaacc',
}

// Matches element names (whole-word) and percentage values like 15% or 1.5%
const TOKEN_RE = /\b(Pyro|Hydro|Cryo|Electro|Anemo|Geo|Dendro|Physical)\b|\d+(?:\.\d+)?%/g

export function parseRichText(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let last = 0

  for (const match of text.matchAll(TOKEN_RE)) {
    const start = match.index!
    if (start > last) nodes.push(text.slice(last, start))

    const token = match[0]
    const color = ELEMENT_COLORS[token]

    nodes.push(
      color
        ? <span key={start} style={{ color, fontWeight: 600 }}>{token}</span>
        : <span key={start} style={{ color: 'var(--color-accent)', fontWeight: 700 }}>{token}</span>
    )
    last = start + token.length
  }

  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export function RichText({ text }: { text?: string | null }) {
  if (!text) return null
  return <>{parseRichText(text)}</>
}

function applyRich(children: React.ReactNode): React.ReactNode {
  if (typeof children === 'string') return parseRichText(children)
  if (Array.isArray(children)) {
    return (children as React.ReactNode[]).flatMap((child) =>
      typeof child === 'string' ? parseRichText(child) : [child]
    )
  }
  return children
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const richMdComponents: Record<string, (props: any) => React.ReactElement> = {
  p:      ({ children, ...props }) => <p {...props}>{applyRich(children)}</p>,
  li:     ({ children, ...props }) => <li {...props}>{applyRich(children)}</li>,
  strong: ({ children, ...props }) => <strong {...props}>{applyRich(children)}</strong>,
}
