import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import RouterError from './RouterError'

const {mockSigninRedirect, mockUseAuth} = vi.hoisted(() => ({
  mockSigninRedirect: vi.fn(),
  mockUseAuth: vi.fn(),
}))

vi.mock('../../hooks/useAuth', () => ({
  default: mockUseAuth,
}))

describe('RouterError', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      signinRedirect: mockSigninRedirect,
      user: null,
    })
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

  it('shows an authentication error reported by the OIDC provider', () => {
    mockUseAuth.mockReturnValue({
      signinRedirect: mockSigninRedirect,
      error: new Error('Web Crypto is unavailable in this context.'),
    })

    render(<RouterError error={new ApiError('Unauthorized', 401)} />)

    expect(
      screen.getByText('Web Crypto is unavailable in this context.'),
    ).toBeInTheDocument()
  })

  it.each(['signinSilent', 'renewSilent'])(
    'does not replace the login prompt with a %s error',
    (source) => {
      mockUseAuth.mockReturnValue({
        signinRedirect: mockSigninRedirect,
        user: null,
        error: Object.assign(new Error('login_required'), {source}),
      })

      render(<RouterError error={new ApiError('Unauthorized', 401)} />)

      expect(
        screen.getByText('You need to sign in to access this resource.'),
      ).toBeInTheDocument()
    },
  )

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

  it('shows an unauthorized message for a 401 error when signed in', () => {
    mockUseAuth.mockReturnValue({
      signinRedirect: mockSigninRedirect,
      user: {profile: {}},
    })
    const error = new ApiError('Unauthorized', 401)

    render(<RouterError error={error} />)

    expect(screen.getByText('Unauthorized')).toBeInTheDocument()
    expect(
      screen.getByText(
        'You do not have the permissions to view this resource.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('login-button')).not.toBeInTheDocument()
  })
})
