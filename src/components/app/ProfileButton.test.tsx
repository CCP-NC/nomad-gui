import {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {AuthContext, AuthType} from '../../hooks/AuthContext'
import {act, fireEvent, renderWithRouter, screen} from '../../utils/test.helper'
import {ProfileButton} from './ProfileButton'

/**
 * Overrides the signed in mock auth of the test helper. The inner provider
 * wins, so the button sees exactly the given state.
 */
function withAuth(auth: Partial<AuthType>, children: ReactNode) {
  return (
    <AuthContext.Provider value={auth as AuthType}>
      {children}
    </AuthContext.Provider>
  )
}

describe('ProfileButton', () => {
  it('should show the initial of the user and open the profile menu', async () => {
    await renderWithRouter(<ProfileButton />)

    const button = screen.getByRole('button', {name: 'Profile'})
    expect(button).toHaveTextContent('T')

    act(() => fireEvent.click(button))

    // The handle is emphasized, so the line is spread over several elements
    expect(
      screen.getByRole('menuitem', {name: 'You are logged in as testuser'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Profile'})).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Settings'})).toBeInTheDocument()
    expect(screen.getByRole('menuitem', {name: 'Logout'})).toBeInTheDocument()
  })

  it('should sign in when not authenticated', async () => {
    const signinRedirect = vi.fn()
    await renderWithRouter(
      withAuth(
        {isAuthenticated: false, isLoading: false, signinRedirect},
        <ProfileButton />,
      ),
    )

    expect(
      screen.queryByRole('button', {name: 'Profile'}),
    ).not.toBeInTheDocument()

    act(() => fireEvent.click(screen.getByRole('button', {name: 'Login'})))

    expect(signinRedirect).toHaveBeenCalledOnce()
  })

  it('should fall back to the profile icon without a name', async () => {
    await renderWithRouter(
      withAuth(
        {
          isAuthenticated: true,
          isLoading: false,
          user: {profile: {sub: 'no-name'}},
        } as Partial<AuthType>,
        <ProfileButton />,
      ),
    )

    const button = screen.getByRole('button', {name: 'Profile'})
    expect(button).toHaveTextContent('')
    expect(button.querySelector('svg')).toBeInTheDocument()
  })
})
