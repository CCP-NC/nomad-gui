import Cookies from 'js-cookie'
import {User} from 'oidc-client-ts'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import config from '../config'
import {AuthType} from '../hooks/AuthContext'
import {refreshBrowserAuth, syncAuthorizationCookie} from './authCookie'

vi.mock('js-cookie', () => ({
  default: {
    remove: vi.fn(),
    set: vi.fn(),
  },
}))

const makeUser = (overrides: Partial<User> = {}) =>
  ({
    access_token: 'access-token',
    expires_at: 1_800_000_000,
    expires_in: 60,
    ...overrides,
  }) as User

describe('browser authorization cookie', () => {
  const originalApiBasePath = config.services.api_base_path

  beforeEach(() => vi.clearAllMocks())
  afterEach(() => {
    config.services.api_base_path = originalApiBasePath
  })

  describe.each([
    ['/nomad-oasis', '/nomad-oasis'],
    ['https://example.org/nomad-oasis', '/nomad-oasis'],
    ['/nomad-oasis/', '/nomad-oasis/'],
  ])('with API base %s', (apiBase, expectedPath) => {
    beforeEach(() => {
      config.services.api_base_path = apiBase
    })

    it.each([null, undefined])(
      'removes the cookie at its original path when the user is %s',
      (user) => {
        syncAuthorizationCookie(makeUser())
        syncAuthorizationCookie(user)

        expect(Cookies.set).toHaveBeenCalledWith(
          'Authorization',
          'Bearer access-token',
          expect.objectContaining({path: expectedPath}),
        )
        expect(Cookies.remove).toHaveBeenCalledExactlyOnceWith(
          'Authorization',
          {path: expectedPath},
        )
      },
    )

    it('clears the same cookie path before an anonymous download without signing in', async () => {
      const signinSilent = vi.fn()
      const auth = {signinSilent, user: null} as unknown as AuthType

      await expect(refreshBrowserAuth(auth)).resolves.toBe(true)

      expect(Cookies.remove).toHaveBeenCalledExactlyOnceWith('Authorization', {
        path: expectedPath,
      })
      expect(Cookies.set).not.toHaveBeenCalled()
      expect(signinSilent).not.toHaveBeenCalled()
    })
  })

  it('sets the cookie expiration from the token expiration timestamp', () => {
    syncAuthorizationCookie(makeUser())

    expect(Cookies.set).toHaveBeenCalledWith(
      'Authorization',
      'Bearer access-token',
      expect.objectContaining({
        expires: new Date(1_800_000_000 * 1000),
      }),
    )
  })

  it('refreshes an expiring token before synchronizing the cookie', async () => {
    const refreshedUser = makeUser({access_token: 'refreshed-token'})
    const signinSilent = vi.fn().mockResolvedValue(refreshedUser)
    const auth = {
      signinSilent,
      user: makeUser({expires_in: 10}),
    } as unknown as AuthType

    await expect(refreshBrowserAuth(auth)).resolves.toBe(true)

    expect(signinSilent).toHaveBeenCalledOnce()
    expect(Cookies.set).toHaveBeenCalledWith(
      'Authorization',
      'Bearer refreshed-token',
      expect.any(Object),
    )
  })

  it('returns false without writing a cookie when silent sign-in returns null', async () => {
    const signinSilent = vi.fn().mockResolvedValue(null)
    const auth = {
      signinSilent,
      user: makeUser({expires_in: 10}),
    } as unknown as AuthType

    await expect(refreshBrowserAuth(auth)).resolves.toBe(false)

    expect(signinSilent).toHaveBeenCalledOnce()
    expect(Cookies.set).not.toHaveBeenCalled()
  })

  it('repairs the cookie from a fresh token without another sign-in', async () => {
    const signinSilent = vi.fn()
    const auth = {
      signinSilent,
      user: makeUser(),
    } as unknown as AuthType

    await expect(refreshBrowserAuth(auth)).resolves.toBe(true)

    expect(signinSilent).not.toHaveBeenCalled()
    expect(Cookies.set).toHaveBeenCalledWith(
      'Authorization',
      'Bearer access-token',
      expect.any(Object),
    )
  })
})
