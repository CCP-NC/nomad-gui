import {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {AuthContext, AuthType} from '../../hooks/AuthContext'
import {
  act,
  fireEvent,
  renderWithRouter,
  screen,
  waitFor,
} from '../../utils/test.helper'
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

function withProfile(profile: Record<string, string>) {
  return withAuth(
    {
      isAuthenticated: true,
      isLoading: false,
      user: {profile: {sub: 'user-id', ...profile}},
    } as unknown as Partial<AuthType>,
    <ProfileButton />,
  )
}

describe('ProfileButton', () => {
  describe('when signed in', () => {
    it('should show the initial of the user and open the profile menu', async () => {
      await renderWithRouter(<ProfileButton />)

      const button = screen.getByRole('button', {name: 'Profile'})
      expect(button).toHaveTextContent(/^T$/)
      expect(
        screen.queryByRole('button', {name: 'Login'}),
      ).not.toBeInTheDocument()

      act(() => fireEvent.click(button))

      // The handle is emphasized, so the line is spread over several elements
      expect(
        screen.getByRole('menuitem', {name: 'You are logged in as testuser'}),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('menuitem', {name: 'Profile'}),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('menuitem', {name: 'Settings'}),
      ).toBeInTheDocument()
      expect(screen.getByRole('menuitem', {name: 'Logout'})).toBeInTheDocument()
    })

    it('should close the profile menu when clicked again', async () => {
      await renderWithRouter(<ProfileButton />)

      const button = screen.getByRole('button', {name: 'Profile'})
      act(() => fireEvent.click(button))
      expect(screen.getByRole('menu')).toBeInTheDocument()

      act(() => fireEvent.click(button))
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      )
    })

    it('should close the profile menu when clicking elsewhere', async () => {
      await renderWithRouter(<ProfileButton />)

      act(() => fireEvent.click(screen.getByRole('button', {name: 'Profile'})))
      expect(screen.getByRole('menu')).toBeInTheDocument()

      // The click away listener only activates after a tick, so that the click
      // that opened the menu does not close it right away
      await act(() => new Promise((resolve) => setTimeout(resolve)))
      act(() => fireEvent.click(document.body))
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      )
    })

    it.each([
      ['the given name', {given_name: 'alice', name: 'Bob'}, 'A'],
      ['the full name', {name: 'Bob Smith', preferred_username: 'x'}, 'B'],
      ['the username', {preferred_username: 'carol'}, 'C'],
      ['a trimmed name', {given_name: '  dave'}, 'D'],
    ])('should use the initial of %s', async (_, profile, initial) => {
      await renderWithRouter(withProfile(profile))

      const button = screen.getByRole('button', {name: 'Profile'})
      expect(button).toHaveTextContent(new RegExp(`^${initial}$`))
      expect(button.querySelector('svg')).not.toBeInTheDocument()
    })

    it('should fall back to the profile icon without a name', async () => {
      await renderWithRouter(withProfile({}))

      const button = screen.getByRole('button', {name: 'Profile'})
      expect(button.textContent).toBe('')
      expect(button.querySelector('svg')).toBeInTheDocument()
    })

    it('should be disabled while loading', async () => {
      await renderWithRouter(
        withAuth(
          {
            isAuthenticated: true,
            isLoading: true,
            user: {profile: {sub: 'user-id', given_name: 'Test'}},
          } as unknown as Partial<AuthType>,
          <ProfileButton />,
        ),
      )

      expect(screen.getByRole('button', {name: 'Profile'})).toBeDisabled()
    })
  })

  describe('when signed out', () => {
    it('should sign in and return to the current page', async () => {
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

      const button = screen.getByRole('button', {name: 'Login'})
      expect(button).toHaveTextContent('Sign in')

      act(() => fireEvent.click(button))

      expect(signinRedirect).toHaveBeenCalledExactlyOnceWith({
        redirectMethod: 'replace',
        redirect_uri: window.location.toString(),
      })
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })

    it('should not sign in again while a sign in is in progress', async () => {
      const signinRedirect = vi.fn()
      await renderWithRouter(
        withAuth(
          {
            isAuthenticated: false,
            isLoading: false,
            activeNavigator: 'signinRedirect',
            signinRedirect,
          },
          <ProfileButton />,
        ),
      )

      act(() => fireEvent.click(screen.getByRole('button', {name: 'Login'})))

      expect(signinRedirect).not.toHaveBeenCalled()
    })

    it('should be disabled while loading', async () => {
      await renderWithRouter(
        withAuth({isAuthenticated: false, isLoading: true}, <ProfileButton />),
      )

      expect(screen.getByRole('button', {name: 'Login'})).toBeDisabled()
    })
  })
})
