import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import Value from '../../Value/Value'
import Numeral from './Numeral'

describe('Number', () => {
  it('default', () => {
    render(
      <Value value={'12345.6789123456'}>
        <Numeral />
      </Value>,
    )
    const value = screen.getByText('12345.679')
    expect(value).toBeInTheDocument()
  })

  it('scientific', () => {
    render(
      <Value value={'12345.6789123456'}>
        <Numeral variant={'scientific'} />
      </Value>,
    )
    const value = screen.getByText('1.235e+4')
    expect(value).toBeInTheDocument()
  })

  it('separators', () => {
    render(
      <Value value={'12345.6789123456'}>
        <Numeral variant={'separators'} />
      </Value>,
    )
    const value = screen.getByText('12,345.679')
    expect(value).toBeInTheDocument()
  })

  it('Decimals Numeral Value', () => {
    render(
      <Value value={'12345.6789123456'}>
        <Numeral decimals={5} />
      </Value>,
    )
    const value = screen.getByText('12345.67891')
    expect(value).toBeInTheDocument()
  })

  it('Scientific Decimals Numeral Value', () => {
    render(
      <Value value={'12345.6789123456'}>
        <Numeral variant={'scientific'} decimals={5} />
      </Value>,
    )
    const value = screen.getByText('1.23457e+4')
    expect(value).toBeInTheDocument()
  })
})
