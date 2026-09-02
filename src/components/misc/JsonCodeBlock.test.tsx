import {screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {render} from '../../utils/test.helper'
import JsonCodeBlock, {highlightJson} from './JsonCodeBlock'

function text(nodes: ReturnType<typeof highlightJson>): string {
  return nodes
    .map((node) =>
      typeof node === 'string'
        ? node
        : ((node as {props: {children: string}}).props.children ?? ''),
    )
    .join('')
}

describe('highlightJson', () => {
  it('should keep the document intact', () => {
    const code = JSON.stringify(
      {owner: 'visible', query: {n: 1.5e3, ok: false, missing: null}},
      null,
      2,
    )

    expect(text(highlightJson(code))).toBe(code)
  })

  it.each([
    ['a key', '{"a": 1}', '"a"'],
    ['a string value', '{"a": "b"}', '"b"'],
    ['a number', '{"a": -1.5}', '-1.5'],
    ['a literal', '{"a": null}', 'null'],
  ])('should give %s its own colour', (_name, code, token) => {
    const colored = highlightJson(code).filter(
      (node) => typeof node !== 'string',
    )

    expect(
      colored.some(
        (node) =>
          (node as {props: {children: string}}).props.children === token,
      ),
    ).toBe(true)
  })

  it('should not treat the content of a string as tokens', () => {
    const colored = highlightJson('{"a": "1 : true"}').filter(
      (node) => typeof node !== 'string',
    )

    expect(colored).toHaveLength(2)
  })
})

describe('JsonCodeBlock', () => {
  it('should render the json', () => {
    render(<JsonCodeBlock code={'{\n  "a": 1\n}'} />)

    expect(screen.getByText('"a"')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
  })
})
