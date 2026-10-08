import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import {TEST_STORAGE_KEY} from '../../components/userStorage/testUtils'
import {AuthContext, AuthType} from '../../hooks/AuthContext'
import {render, screen, waitFor} from '../../utils/test.helper'
import ProjectRouteError, {
  ProjectNotFound,
  ProjectNotFoundError,
  isProjectNotFoundError,
} from './ProjectRouteError'

window.scrollTo = vi.fn()

/**
 * Overrides the signed in mock auth of the test helper. The inner provider
 * wins, so the tree below sees exactly the given state.
 */
function withAuth(auth: Partial<AuthType>, children: ReactNode) {
  return (
    <AuthContext.Provider value={auth as AuthType}>
      {children}
    </AuthContext.Provider>
  )
}

function seedProjectShortcuts({
  pinned = [],
  recent = {},
}: {
  pinned?: PinnedProjectProps[]
  recent?: Record<string, {timestamp: number; value: RecentItemProps}>
} = {}) {
  localStorage.setItem(
    TEST_STORAGE_KEY,
    JSON.stringify({
      projects: {pinned, recent},
    }),
  )
}

function readProjectShortcuts() {
  const stored = JSON.parse(localStorage.getItem(TEST_STORAGE_KEY) || '{}') as {
    projects?: {
      pinned?: PinnedProjectProps[]
      recent?: Record<string, unknown>
    }
  }
  return {
    pinned: stored.projects?.pinned ?? [],
    recent: stored.projects?.recent ?? {},
  }
}

describe('isProjectNotFoundError', () => {
  it('matches ProjectNotFoundError and not generic 404s', () => {
    expect(isProjectNotFoundError(new ProjectNotFoundError())).toBe(true)
    expect(isProjectNotFoundError(new ApiError('Not found', 404))).toBe(false)
    expect(isProjectNotFoundError(new ApiError('Forbidden', 403))).toBe(false)
    expect(isProjectNotFoundError(new ApiError('Unauthorized', 401))).toBe(
      false,
    )
  })
})

describe('ProjectNotFound', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('removes the pin and says so when the project was pinned', async () => {
    seedProjectShortcuts({
      pinned: [
        {id: 'gone', title: 'Gone project', path: '/projects/gone'},
        {id: 'keep', title: 'Keep project', path: '/projects/keep'},
      ],
      recent: {
        gone: {
          timestamp: 2,
          value: {
            id: 'gone',
            title: 'Gone project',
            path: '/projects/gone',
            lastVisited: new Date(),
          },
        },
        keep: {
          timestamp: 1,
          value: {
            id: 'keep',
            title: 'Keep project',
            path: '/projects/keep',
            lastVisited: new Date(),
          },
        },
      },
    })

    render(<ProjectNotFound projectId='gone' />)

    expect(screen.getByText('Project not found')).toBeInTheDocument()
    expect(
      screen.getByText(
        'This project no longer exists. It was removed from your pinned projects.',
      ),
    ).toBeInTheDocument()

    await waitFor(() => {
      const {pinned, recent} = readProjectShortcuts()
      expect(pinned.map((item) => item.id)).toEqual(['keep'])
      expect(Object.keys(recent)).toEqual(['keep'])
    })
  })

  it('does not claim a pin was removed when the project was not pinned', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'keep', title: 'Keep project', path: '/projects/keep'}],
    })

    render(<ProjectNotFound projectId='gone' />)

    expect(screen.getByText('Project not found')).toBeInTheDocument()
    expect(
      screen.getByText('This project no longer exists.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/removed from your pinned projects/i),
    ).not.toBeInTheDocument()

    await waitFor(() => {
      expect(readProjectShortcuts().pinned.map((item) => item.id)).toEqual([
        'keep',
      ])
    })
  })
})

describe('ProjectRouteError', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  function renderAtProject(
    projectId: string,
    error: Error,
    auth?: Partial<AuthType>,
  ) {
    const rootRoute = createRootRoute({component: () => <Outlet />})
    const projectRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/projects/$projectId',
      component: () => <ProjectRouteError error={error} />,
    })
    const router = createRouter({
      routeTree: rootRoute.addChildren([projectRoute]),
      history: createMemoryHistory({
        initialEntries: [`/projects/${projectId}`],
      }),
      defaultPendingMinMs: 0,
    })
    const tree = <RouterProvider router={router} />
    render(auth ? withAuth(auth, tree) : tree)
    return router
  }

  it('does not prune on 401 when signed out', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'gone', title: 'Gone project', path: '/projects/gone'}],
    })

    renderAtProject('gone', new ApiError("You don't have access", 401), {
      isAuthenticated: false,
      isLoading: false,
      user: null,
      signinRedirect: vi.fn(),
    })

    expect(
      await screen.findByText('Authentication required'),
    ).toBeInTheDocument()
    expect(readProjectShortcuts().pinned.map((item) => item.id)).toEqual([
      'gone',
    ])
  })

  it('does not prune on 401 when signed in but unauthorized', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'gone', title: 'Gone project', path: '/projects/gone'}],
    })

    // The helper's MockAuthProvider is by default signed in.
    renderAtProject('gone', new ApiError("You don't have access", 401))

    expect(await screen.findByText('Unauthorized')).toBeInTheDocument()
    expect(readProjectShortcuts().pinned.map((item) => item.id)).toEqual([
      'gone',
    ])
  })

  it('does not prune on 403', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'gone', title: 'Gone project', path: '/projects/gone'}],
    })

    renderAtProject('gone', new ApiError('Forbidden', 403))

    expect(await screen.findByText('Unauthorized')).toBeInTheDocument()
    expect(readProjectShortcuts().pinned.map((item) => item.id)).toEqual([
      'gone',
    ])
  })

  it('does not prune a generic 404 that is not a project-not-found', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'gone', title: 'Gone project', path: '/projects/gone'}],
    })

    renderAtProject('gone', new ApiError('Not found', 404))

    expect(await screen.findByText('Resource not found')).toBeInTheDocument()
    expect(readProjectShortcuts().pinned.map((item) => item.id)).toEqual([
      'gone',
    ])
  })

  it('prunes on ProjectNotFoundError', async () => {
    seedProjectShortcuts({
      pinned: [{id: 'gone', title: 'Gone project', path: '/projects/gone'}],
    })

    renderAtProject('gone', new ProjectNotFoundError())

    expect(
      await screen.findByText(
        'This project no longer exists. It was removed from your pinned projects.',
      ),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(readProjectShortcuts().pinned).toEqual([])
    })
  })
})
