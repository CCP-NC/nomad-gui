import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import Value from '../../Value/Value'
import DateTime from './DateTime'

describe('DateTime', () => {
  it('renders date', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTime variant={'date'} />
      </Value>,
    )
    const value = screen.getByText('9/6/2019')
    expect(value).toBeInTheDocument()
  })

  it('renders time', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTime variant={'time'} />
      </Value>,
    )
    const value = screen.getByText('4:06:36 PM')
    expect(value).toBeInTheDocument()
  })

  it('renders datetime', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTime variant={'datetime'} />
      </Value>,
    )
    const value = screen.getByText('9/6/2019, 4:06:36 PM')
    expect(value).toBeInTheDocument()
  })
})
