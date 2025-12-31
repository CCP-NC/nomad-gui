import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../hooks/ApiProvider'
import RouterError from './RouterError'

const mockSigninRedirect = vi.fn()

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({
    signinRedirect: mockSigninRedirect,
  }),
}))

describe('RouterError', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it.each([
    {
      description: '401 Authentication error',
      error: new ApiError('Unauthorized', 401),
      expectedTitle: 'Authentication required',
      expectedMessage: 'You need to sign in to access this resource.',
    },
    {
      description: '404 Not found error',
      error: new ApiError('Not Found', 404),
      expectedTitle: 'Resource not found',
      expectedMessage: 'Could not find the requested resource.',
    },
    {
      description: '403 Authorization error',
      error: new ApiError('Forbidden', 403),
      expectedTitle: 'Unauthorized',
      expectedMessage: 'You do not have the permissions to view the resource.',
    },
    {
      description: '500 Internal server error',
      error: new ApiError('Internal Server Error', 500),
      expectedTitle: 'Unexpected error',
      expectedMessage: 'Internal Server Error',
    },
    {
      description: 'Generic Error',
      error: new Error('Something went wrong'),
      expectedTitle: 'Unexpected error',
      expectedMessage: 'Something went wrong',
    },
    {
      description: 'RouteError',
      error: Object.assign(new Error('Route does not exist'), {
        name: 'RouteError',
      }),
      expectedTitle: 'Oops, this does not exist!',
      expectedMessage: 'Route does not exist',
    },
    {
      description: 'DoesNotExist error',
      error: Object.assign(new Error('Not available'), {name: 'DoesNotExist'}),
      expectedTitle: 'Data not available',
      expectedMessage:
        'The requested object does not exist or is not visible to you.',
    },
  ])('$description', ({error, expectedTitle, expectedMessage}) => {
    render(<RouterError error={error} />)

    expect(screen.getByText(expectedTitle)).toBeInTheDocument()
    expect(screen.getByText(expectedMessage)).toBeInTheDocument()
  })

  it('calls signinRedirect with current URL when sign in button is clicked', async () => {
    const error = new ApiError('Unauthorized', 401)
    const user = userEvent.setup()

    render(<RouterError error={error} />)

    const signInButton = screen.getByTestId('login-button')
    await user.click(signInButton)

    expect(mockSigninRedirect).toHaveBeenCalledWith({
      redirect_uri: window.location.href,
    })
  })
})
