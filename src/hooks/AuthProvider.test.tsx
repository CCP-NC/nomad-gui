import {render, screen, waitFor} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {AuthProvider} from './AuthProvider'
import useAuth from './useAuth'

const {mockHasAuthParams, mockUseOIDCAuth} = vi.hoisted(() => ({
  mockHasAuthParams: vi.fn(),
  mockUseOIDCAuth: vi.fn(),
}))

vi.mock('react-oidc-context', () => ({
  AuthProvider: ({children}: {children: ReactNode}) => children,
  hasAuthParams: mockHasAuthParams,
  useAuth: mockUseOIDCAuth,
}))

function AuthState() {
  const auth = useAuth()
  return (
    <div>
      {auth.isLoading ? 'Loading' : 'Ready'}
      {auth.error && <span>{auth.error.message}</span>}
    </div>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockHasAuthParams.mockReturnValue(false)
  })

  it('propagates an error from a failed OIDC sign-in', async () => {
    const signinSilent = vi.fn().mockResolvedValue(null)
    const initialAuth = {
      isLoading: false,
      isAuthenticated: false,
      activeNavigator: undefined,
      error: undefined,
      user: null,
      signinSilent,
    }
    mockUseOIDCAuth.mockReturnValue(initialAuth)

    const {rerender} = render(
      <AuthProvider>
        <AuthState />
      </AuthProvider>,
    )

    await waitFor(() => expect(signinSilent).toHaveBeenCalledOnce())
    expect(screen.getByText('Loading')).toBeInTheDocument()

    mockUseOIDCAuth.mockReturnValue({
      ...initialAuth,
      error: new Error('Sign-in failed because Web Crypto is unavailable.'),
    })
    rerender(
      <AuthProvider>
        <AuthState />
      </AuthProvider>,
    )

    expect(
      await screen.findByText(
        'Sign-in failed because Web Crypto is unavailable.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Ready', {exact: false})).toBeInTheDocument()
  })

  it('clears failed callback parameters so sign-in can be retried', async () => {
    const originalUrl = window.location.href
    const signinSilent = vi.fn()
    window.history.replaceState(
      {},
      '',
      '/projects?view=grid&error=access_denied&error_description=Denied&state=oidc-state',
    )
    mockHasAuthParams.mockImplementation(() =>
      new URL(window.location.href).searchParams.has('state'),
    )
    mockUseOIDCAuth.mockReturnValue({
      isLoading: false,
      isAuthenticated: false,
      activeNavigator: undefined,
      error: Object.assign(new Error('Access denied'), {
        source: 'signinCallback',
      }),
      user: null,
      signinSilent,
    })

    try {
      render(
        <AuthProvider>
          <AuthState />
        </AuthProvider>,
      )

      expect(await screen.findByText('Access denied')).toBeInTheDocument()
      expect(window.location.search).toBe('?view=grid')
      expect(mockHasAuthParams()).toBe(false)
      expect(signinSilent).not.toHaveBeenCalled()
    } finally {
      window.history.replaceState({}, '', originalUrl)
    }
  })
})
