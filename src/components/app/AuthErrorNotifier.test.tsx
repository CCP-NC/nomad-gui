import {render, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import AuthErrorNotifier from './AuthErrorNotifier'

const {mockShowSnackbar, mockUseAuth} = vi.hoisted(() => ({
  mockShowSnackbar: vi.fn(),
  mockUseAuth: vi.fn(),
}))

vi.mock('../../hooks/useAuth', () => ({
  default: mockUseAuth,
}))

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: mockShowSnackbar}),
}))

describe('AuthErrorNotifier', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({error: undefined})
  })

  it('shows errors from an interactive sign-in', async () => {
    const error = Object.assign(new Error('Failed to fetch OIDC metadata.'), {
      source: 'signinRedirect',
    })
    mockUseAuth.mockReturnValue({error})

    render(<AuthErrorNotifier />)

    await waitFor(() =>
      expect(mockShowSnackbar).toHaveBeenCalledExactlyOnceWith(
        'Failed to fetch OIDC metadata.',
        {variant: 'error'},
      ),
    )
  })

  it.each([
    ['signinSilent', 'No existing session.'],
    ['renewSilent', 'Token renewal failed.'],
  ])('does not show background %s errors', async (source, message) => {
    const error = Object.assign(new Error(message), {source})
    mockUseAuth.mockReturnValue({error})

    render(<AuthErrorNotifier />)

    await waitFor(() => expect(mockShowSnackbar).not.toHaveBeenCalled())
  })
})
