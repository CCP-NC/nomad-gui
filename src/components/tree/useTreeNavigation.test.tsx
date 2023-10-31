import {renderHook} from '@testing-library/react'
import {expect, vi} from 'vitest'
import {Route} from '../../hooks/useRoute'
import {EntryRequest} from '../../models/requestModels'
import {EntryResponse} from '../../models/responseModels'
import {useTreeNavigation} from './useTreeNavigation'

vi.mock('../../hooks/useData', () => ({
  useDataForRoute: vi.fn(() => ({files: {child1: {child2: 'file'}}})),
}))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deepEqual(objA: any, objB: any): boolean {
  if (objA === objB) {
    return true
  }

  if (typeof objA !== 'object' || typeof objB !== 'object') {
    return false
  }

  const keysA = Object.keys(objA)
  const keysB = Object.keys(objB)

  if (keysA.length !== keysB.length) {
    return false
  }

  for (const key of keysA) {
    if (!keysB.includes(key)) {
      return false
    }

    if (!deepEqual(objA[key], objB[key])) {
      return false
    }
  }

  return true
}

describe('useTreeNavigation', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  const scenarios = [
    {
      initialRequest: {
        files: {m_request: {directive: 'plain'}},
      } as unknown as EntryRequest,
      navigationRoute: {
        path: '',
        children: [
          {
            path: 'parent',
            children: [
              {
                path: 'child1',
              },
            ],
          },
        ],
      } as Route<EntryRequest, EntryResponse>,
      finalRequest: {
        files: {
          m_request: {
            directive: 'plain',
          },
          child1: {
            child2: {
              m_request: {
                directive: 'plain',
                depth: 2,
              },
            },
          },
        },
      },
      relativePath: 'child1/child2',
      type: 'files',
    },
  ]

  test.each(scenarios)(
    'should initialize with the correct request',
    ({
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      initialRequest,
      navigationRoute,
      finalRequest,
      relativePath,
      type,
    }) => {
      const {result} = renderHook(() =>
        useTreeNavigation(initialRequest, navigationRoute),
      )
      expect(deepEqual(result.current.request, initialRequest))

      result.current.setRequestOnNavigate(relativePath, type)
      expect(deepEqual(result.current.request, finalRequest))
    },
  )
})
