import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import Value from '../Value/Value'
import NumberValue from './NumberValue'

describe('NumberValue Components', () => {
  it('default', () => {
    render(
      <Value value={'12345.6789123456'}>
        <NumberValue />
      </Value>,
    )
    const value = screen.getByText('12345.679')
    expect(value).toBeInTheDocument()
  })

  it('scientific', () => {
    render(
      <Value value={'12345.6789123456'}>
        <NumberValue variant={'scientific'} />
      </Value>,
    )
    const value = screen.getByText('1.235e+4')
    expect(value).toBeInTheDocument()
  })

  it('separators', () => {
    render(
      <Value value={'12345.6789123456'}>
        <NumberValue variant={'separators'} />
      </Value>,
    )
    const value = screen.getByText('12,345.679')
    expect(value).toBeInTheDocument()
  })

  it('Decimals Number Value', () => {
    render(
      <Value value={'12345.6789123456'}>
        <NumberValue decimals={5} />
      </Value>,
    )
    const value = screen.getByText('12345.67891')
    expect(value).toBeInTheDocument()
  })

  it('Scientific Decimals Number Value', () => {
    render(
      <Value value={'12345.6789123456'}>
        <NumberValue variant={'scientific'} decimals={5} />
      </Value>,
    )
    const value = screen.getByText('1.23457e+4')
    expect(value).toBeInTheDocument()
  })
})
