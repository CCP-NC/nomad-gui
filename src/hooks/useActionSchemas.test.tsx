import {renderHook} from '@testing-library/react'
import {useQuery, UseQueryResult} from '@tanstack/react-query'
import {describe, expect, it, vi} from 'vitest'

import {ActionSchema, useActionSchemas} from './useActions'
import useAuth from './useAuth'
import {useUserGroups} from './useUserGroups'

vi.mock('@tanstack/react-query', () => ({
  useQuery: vi.fn(),
  useInfiniteQuery: vi.fn(),
  useSuspenseInfiniteQuery: vi.fn(),
  queryOptions: (options: unknown) => options,
  infiniteQueryOptions: (options: unknown) => options,
}))

vi.mock('../api/useApi', () => ({
  default: vi.fn(() => ({})),
}))

vi.mock('./useAuth', () => ({
  default: vi.fn(),
}))

vi.mock('./useUserGroups', () => ({
  useUserGroups: vi.fn(),
}))

const mockActionSchemas = [
  {action_id: 'public', users: null, groups: null},
  {action_id: 'user-restricted', users: ['user1'], groups: null},
  {action_id: 'group-restricted', users: null, groups: ['group1']},
  {action_id: 'both-restricted', users: ['user2'], groups: ['group2']},
]

describe('useActionSchemas', () => {
  it('filters actions based on user and group authorization', () => {
    vi.mocked(useQuery).mockReturnValue({data: mockActionSchemas} as unknown as UseQueryResult<ActionSchema[], Error>)
    vi.mocked(useAuth).mockReturnValue({
      user: {profile: {sub: 'user1'}},
    } as unknown as ReturnType<typeof useAuth>)
    vi.mocked(useUserGroups).mockReturnValue({
      userGroups: [{group_id: 'group1'}],
      refetchUserGroups: vi.fn(),
    } as unknown as ReturnType<typeof useUserGroups>)

    const {result} = renderHook(() => useActionSchemas())

    expect(result.current.data).toHaveLength(3)
    expect(result.current.data?.map((a) => a.action_id)).toEqual([
      'public',
      'user-restricted',
      'group-restricted',
    ])
  })

  it('allows all when no restrictions are set', () => {
    vi.mocked(useQuery).mockReturnValue({data: mockActionSchemas} as unknown as UseQueryResult<ActionSchema[], Error>)
    vi.mocked(useAuth).mockReturnValue({
      user: {profile: {sub: 'user-random'}},
    } as unknown as ReturnType<typeof useAuth>)
    vi.mocked(useUserGroups).mockReturnValue({
      userGroups: [],
      refetchUserGroups: vi.fn(),
    } as unknown as ReturnType<typeof useUserGroups>)

    const {result} = renderHook(() => useActionSchemas())

    expect(result.current.data).toHaveLength(1)
    expect(result.current.data?.[0].action_id).toBe('public')
  })
})
