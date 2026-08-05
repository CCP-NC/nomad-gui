import {ReactNode} from 'react'

import {AuthContext, AuthType} from '../../hooks/AuthContext'

const TEST_USER_ID = 'testuser-id'

const mockAuth = {
  isAuthenticated: true,
  isLoading: false,
  user: {
    profile: {
      sub: TEST_USER_ID,
      given_name: 'Test',
      preferred_username: 'testuser',
    },
  },
} as unknown as AuthType

/**
 * Wraps children with a mock auth context so that `useUserStorage` and
 * related hooks behave as if a user is signed in. Use in tests that
 * exercise user-storage-backed features.
 */
export function MockAuthProvider({children}: {children: ReactNode}) {
  return (
    <AuthContext.Provider value={mockAuth}>{children}</AuthContext.Provider>
  )
}

/** Per-user localStorage key used by the default backend in tests. */
// eslint-disable-next-line react-refresh/only-export-components
export const TEST_STORAGE_KEY = `nomad-user-storage:${TEST_USER_ID.substring(0, 8)}`
