import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import * as useRouteError from '../routing/useRouteError'
import ErrorMessage from './ErrorMessage'

describe('ErrorMessage', () => {
  it.each([
    ['RouteError', 'Ops, this does not exist!'],
    ['DoesNotExist', 'Data not available'],
    ['else', 'Unexpected error'],
  ])('renders error for %s', (errorName, errorMessage) => {
    vi.spyOn(useRouteError, 'default').mockReturnValue({
      name: errorName,
      message: 'error message',
    })
    render(<ErrorMessage />)
    expect(screen.getByText(errorMessage)).toBeInTheDocument()
  })

  it('renders error with stack', () => {
    vi.spyOn(useRouteError, 'default').mockReturnValue({
      name: 'Exception',
      message: 'error message',
      stack: 'stack',
    })
    render(<ErrorMessage />)
    expect(screen.getByText('stack')).toBeInTheDocument()
  })
})
