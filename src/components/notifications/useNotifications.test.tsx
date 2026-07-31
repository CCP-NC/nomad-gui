import {render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {NotificationsProvider, useNotifications} from './useNotifications'

const mockStream = vi.fn()
const mockUseApi = vi.fn()
const mockUseAuth = vi.fn()

vi.mock('../../api/useApi', () => ({default: () => mockUseApi()}))
vi.mock('../../hooks/useAuth', () => ({default: () => mockUseAuth()}))

function Consumer({id}: {id: string}) {
  const {isLoading} = useNotifications()
  return <div data-testid={id}>{isLoading ? 'loading' : 'loaded'}</div>
}

describe('NotificationsProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: {},
    })
  })

  it('shares one stream across consumers and aborts it on unmount', async () => {
    let signal: AbortSignal | undefined
    mockStream.mockImplementation((_url: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined
      return new Promise<Response>(() => {})
    })
    mockUseApi.mockReturnValue({stream: mockStream})

    const {unmount} = render(
      <NotificationsProvider>
        <Consumer id='user-consumer' />
        <Consumer id='system-consumer' />
      </NotificationsProvider>,
    )

    await waitFor(() => expect(mockStream).toHaveBeenCalledTimes(1))
    expect(screen.getByTestId('user-consumer')).toHaveTextContent('loading')
    expect(screen.getByTestId('system-consumer')).toHaveTextContent('loading')

    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('does not connect to the stream when unauthenticated', async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: undefined,
    })
    mockUseApi.mockReturnValue({stream: mockStream})

    render(
      <NotificationsProvider>
        <Consumer id='consumer' />
      </NotificationsProvider>,
    )

    await waitFor(() =>
      expect(screen.getByTestId('consumer')).toHaveTextContent('loaded'),
    )
    expect(mockStream).not.toHaveBeenCalled()
  })
})
