import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import NumberValue from './NumberValue'
import ValueControl from './ValueControl'

describe('NumberValue Components', () => {
  it('default', () => {
    render(
      <ValueControl value={'12345.6789123456'}>
        <NumberValue />
      </ValueControl>,
    )
    const value = screen.getByText('12345.679')
    expect(value).toBeInTheDocument()
  })

  it('scientific', () => {
    render(
      <ValueControl value={'12345.6789123456'}>
        <NumberValue variant={'scientific'} />
      </ValueControl>,
    )
    const value = screen.getByText('1.235e+4')
    expect(value).toBeInTheDocument()
  })

  it('separators', () => {
    render(
      <ValueControl value={'12345.6789123456'}>
        <NumberValue variant={'separators'} />
      </ValueControl>,
    )
    const value = screen.getByText('12,345.679')
    expect(value).toBeInTheDocument()
  })

  it('Decimals Number Value', () => {
    render(
      <ValueControl value={'12345.6789123456'}>
        <NumberValue decimals={5} />
      </ValueControl>,
    )
    const value = screen.getByText('12345.67891')
    expect(value).toBeInTheDocument()
  })

  it('Scientific Decimals Number Value', () => {
    render(
      <ValueControl value={'12345.6789123456'}>
        <NumberValue variant={'scientific'} decimals={5} />
      </ValueControl>,
    )
    const value = screen.getByText('1.23457e+4')
    expect(value).toBeInTheDocument()
  })
})
