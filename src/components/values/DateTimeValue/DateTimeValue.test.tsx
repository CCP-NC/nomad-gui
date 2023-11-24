import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import DateTimeValue from '../DateTimeValue/DateTimeValue'
import Value from '../Value/Value'

describe('DateTimeValue Components', () => {
  it('date', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'date'} />
      </Value>,
    )
    const value = screen.getByText('9/6/2019')
    expect(value).toBeInTheDocument()
  })

  it('time', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'time'} />
      </Value>,
    )
    const value = screen.getByText('4:06:36 PM')
    expect(value).toBeInTheDocument()
  })

  it('datetime', () => {
    render(
      <Value value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'datetime'} />
      </Value>,
    )
    const value = screen.getByText('9/6/2019, 4:06:36 PM')
    expect(value).toBeInTheDocument()
  })
})
