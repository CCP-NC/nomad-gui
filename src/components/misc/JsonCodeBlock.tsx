import {ReactNode, useMemo} from 'react'

import CodeBlock, {CodeBlockProps} from './CodeBlock'

// The trailing colon captured by the first alternative is what tells an object
// key apart from a string value.
const jsonToken =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g

// The theme colours as css variables, so that a token can be a plain span. A
// document has thousands of them and styled components are costly at that rate.
const colors = {
  key: 'var(--mui-palette-primary-main)',
  string: 'var(--mui-palette-success-main)',
  number: 'var(--mui-palette-error-main)',
  literal: 'var(--mui-palette-text-secondary)',
}

/** Above this, the spans cost more than the colours are worth. */
const maxHighlightedLength = 5000

function token(key: number, color: string, text: string, italic = false) {
  return (
    <span key={key} style={{color, fontStyle: italic ? 'italic' : undefined}}>
      {text}
    </span>
  )
}

/** Splits a json document into coloured spans. */
export function highlightJson(code: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let index = 0

  for (const match of code.matchAll(jsonToken)) {
    const [text, string, colon, literal, number] = match
    const start = match.index ?? 0
    if (start > last) {
      nodes.push(code.slice(last, start))
    }
    if (string) {
      nodes.push(token(index++, colon ? colors.key : colors.string, string))
      if (colon) {
        nodes.push(colon)
      }
    } else if (literal) {
      nodes.push(token(index++, colors.literal, literal, true))
    } else if (number) {
      nodes.push(token(index++, colors.number, number))
    }
    last = start + text.length
  }
  if (last < code.length) {
    nodes.push(code.slice(last))
  }

  return nodes
}

export type JsonCodeBlockProps = Omit<CodeBlockProps, 'children'>

export default function JsonCodeBlock({code, ...props}: JsonCodeBlockProps) {
  // Undefined leaves the raw code to be rendered as is.
  const highlighted = useMemo(
    () =>
      code.length <= maxHighlightedLength ? highlightJson(code) : undefined,
    [code],
  )
  return (
    <CodeBlock code={code} {...props}>
      {highlighted}
    </CodeBlock>
  )
}
