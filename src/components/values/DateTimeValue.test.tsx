import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import DateTimeValue from './DateTimeValue'
import ValueControl from './ValueControl'

describe('DateTimeValue Components', () => {
  it('date', () => {
    render(
      <ValueControl value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'date'} />
      </ValueControl>,
    )
    const value = screen.getByText('9/6/2019')
    expect(value).toBeInTheDocument()
  })

  it('time', () => {
    render(
      <ValueControl value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'time'} />
      </ValueControl>,
    )
    const value = screen.getByText('4:06:36 PM')
    expect(value).toBeInTheDocument()
  })

  it('datetime', () => {
    render(
      <ValueControl value={'2019-09-06T16:06:36'}>
        <DateTimeValue variant={'datetime'} />
      </ValueControl>,
    )
    const value = screen.getByText('9/6/2019, 4:06:36 PM')
    expect(value).toBeInTheDocument()
  })
})
