import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderHook, waitFor} from '@testing-library/react'
import {ReactElement, ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {getProjectOwnershipRequestsOptions} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import {OwnershipNotification} from './OwnershipNotification'
import {useOwnershipNotifications} from './useOwnershipNotifications'

const mockApi = {get: vi.fn()}
const mockUseApi = vi.fn()

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => mockUseApi(),
}))

vi.mock('../../api/queries', () => ({
  getProjectOwnershipRequestsOptions: vi.fn(),
}))

const mockedGetProjectOwnershipRequestsQuery = vi.mocked(
  getProjectOwnershipRequestsOptions,
)

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('useOwnershipNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseApi.mockReturnValue(mockApi)
  })

  it('returns loading state while ownership query is pending', async () => {
    let resolveQuery:
      | ((value: {requests: []; notifications: []}) => void)
      | undefined

    mockedGetProjectOwnershipRequestsQuery.mockReturnValue({
      queryKey: queryKeys.ownership.requests,
      staleTime: 0,
      queryFn: () =>
        new Promise<{requests: []; notifications: []}>((resolve) => {
          resolveQuery = resolve
        }),
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    const {result} = renderHook(() => useOwnershipNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.isError).toBe(false)
    expect(result.current.items).toEqual([])

    resolveQuery?.({requests: [], notifications: []})
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
  })

  it('returns error state when ownership query fails', async () => {
    mockedGetProjectOwnershipRequestsQuery.mockReturnValue({
      queryKey: queryKeys.ownership.requests,
      staleTime: 0,
      queryFn: () => Promise.reject(new Error('request failed')),
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    const {result} = renderHook(() => useOwnershipNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.items).toEqual([])
  })

  it('maps ownership requests and only refused notifications to items', async () => {
    mockedGetProjectOwnershipRequestsQuery.mockReturnValue({
      queryKey: queryKeys.ownership.requests,
      staleTime: 0,
      queryFn: () =>
        Promise.resolve({
          requests: [
            {
              transfer_id: 't-1',
              resource_type: 'upload',
              resource_id: 'upload-1',
              resource_name: 'Project One',
              upload_id: 'upload-1',
              upload_name: 'Project One',
              requested_by_user_id: 'user-1',
              requested_at: '2026-05-01T10:00:00Z',
            },
            {
              transfer_id: 't-2',
              resource_type: 'group',
              resource_id: 'group-1',
              resource_name: 'Group One',
              group_id: 'group-1',
              group_name: 'Group One',
              requested_by_user_id: 'user-2',
              requested_at: '2026-05-01T11:00:00Z',
            },
          ],
          notifications: [
            {
              resource_type: 'upload',
              resource_id: 'upload-2',
              resource_name: 'Project Two',
              upload_id: 'upload-2',
              upload_name: 'Project Two',
              event: 'refused',
              actor_user_id: 'user-2',
              created_at: '2026-05-02T10:00:00Z',
            },
            {
              resource_type: 'group',
              resource_id: 'group-2',
              resource_name: 'Group Two',
              group_id: 'group-2',
              group_name: 'Group Two',
              event: 'refused',
              actor_user_id: 'user-9',
              created_at: '2026-05-02T11:00:00Z',
            },
            {
              resource_type: 'upload',
              resource_id: 'upload-3',
              resource_name: 'Project Three',
              upload_id: 'upload-3',
              upload_name: 'Project Three',
              event: 'accepted',
              actor_user_id: 'user-3',
              created_at: '2026-05-03T10:00:00Z',
            },
          ],
        }),
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    const {result} = renderHook(() => useOwnershipNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => {
      expect(result.current.items).toHaveLength(4)
    })

    expect(mockedGetProjectOwnershipRequestsQuery).toHaveBeenCalledWith(mockApi)

    expect(result.current.isLoading).toBe(false)
    expect(result.current.isError).toBe(false)
    expect(result.current.items.map((item) => item.id)).toEqual([
      'ownership-request-upload-upload-1-2026-05-01T10:00:00Z',
      'ownership-request-group-group-1-2026-05-01T11:00:00Z',
      'ownership-refused-upload-upload-2-2026-05-02T10:00:00Z',
      'ownership-refused-group-group-2-2026-05-02T11:00:00Z',
    ])

    const firstMessage = result.current.items[0].message as ReactElement
    const secondMessage = result.current.items[1].message as ReactElement
    const thirdMessage = result.current.items[2].message as ReactElement
    const fourthMessage = result.current.items[3].message as ReactElement

    expect(firstMessage.type).toBe(OwnershipNotification)
    expect(firstMessage.props).toMatchObject({
      resourceType: 'upload',
      resourceId: 'upload-1',
      resourceName: 'Project One',
      event: 'request',
    })

    expect(secondMessage.type).toBe(OwnershipNotification)
    expect(secondMessage.props).toMatchObject({
      resourceType: 'group',
      resourceId: 'group-1',
      resourceName: 'Group One',
      event: 'request',
    })

    expect(thirdMessage.type).toBe(OwnershipNotification)
    expect(thirdMessage.props).toMatchObject({
      resourceType: 'upload',
      resourceId: 'upload-2',
      resourceName: 'Project Two',
      event: 'refused',
    })

    expect(fourthMessage.type).toBe(OwnershipNotification)
    expect(fourthMessage.props).toMatchObject({
      resourceType: 'group',
      resourceId: 'group-2',
      resourceName: 'Group Two',
      event: 'refused',
    })
  })

  it('returns idle empty state when api is unavailable', () => {
    mockUseApi.mockReturnValue(undefined)
    mockedGetProjectOwnershipRequestsQuery.mockReturnValue({
      queryKey: queryKeys.ownership.requests,
      staleTime: 0,
      queryFn: () => Promise.resolve({requests: [], notifications: []}),
    })

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })

    const {result} = renderHook(() => useOwnershipNotifications(), {
      wrapper: createWrapper(queryClient),
    })

    expect(result.current.items).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.isError).toBe(false)
  })
})
