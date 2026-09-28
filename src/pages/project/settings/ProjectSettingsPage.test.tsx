import {ThemeProvider, createTheme} from '@mui/material/styles'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {lightTheme} from '../../../components/theme/themeOptions'
import useAuth from '../../../hooks/useAuth'
import ProjectSettingsPage from './ProjectSettingsPage'

const mockApi = vi.hoisted(() => ({}))

vi.mock('../../../api/useApi', () => ({default: () => mockApi}))

vi.mock('../../../routes/projects/$projectId', () => ({
  Route: {
    useParams: () => ({projectId: 'project-1'}),
  },
}))

vi.mock('../../../hooks/useAuth')

const mockUserGroups = vi.hoisted(() => ({
  current: [] as {group_id: string}[],
}))

vi.mock('../../../hooks/useUserGroups', () => ({
  useUserGroups: () => ({userGroups: mockUserGroups.current}),
}))

vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual<typeof import('@tanstack/react-query')>(
    '@tanstack/react-query',
  )
  return {
    ...actual,
    useSuspenseQuery: () => ({
      data: {
        upload_id: 'project-1',
        main_author: {user_id: 'author-user-id'},
        coauthors: [{user_id: 'coauthor-user-id'}],
        reviewers: [{user_id: 'reviewer-user-id'}],
        writer_groups: ['coauthor-group'],
        viewer_groups: ['coauthor-group', 'reviewer-group'],
      },
    }),
  }
})

vi.mock('@tanstack/react-router', () => ({
  useBlocker: () => ({status: 'unblocked'}),
  useLocation: () => ({pathname: '/projects/project-1/settings'}),
  Link: ({children, ...props}: {children: React.ReactNode}) => (
    <a {...props}>{children}</a>
  ),
  Outlet: () => <div data-testid='settings-outlet'>Settings Outlet</div>,
}))

function renderComponent() {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  return render(
    <ThemeProvider theme={createTheme(lightTheme)}>
      <QueryClientProvider client={queryClient}>
        <ProjectSettingsPage />
      </QueryClientProvider>
    </ThemeProvider>,
  )
}

describe('ProjectSettingsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    mockUserGroups.current = []
  })

  function mockUser(userId: string) {
    vi.mocked(useAuth).mockReturnValue({
      isLoading: false,
      user: {profile: {sub: userId}},
    } as ReturnType<typeof useAuth>)
  }

  function expectSettings() {
    expect(screen.getByText('General')).toBeInTheDocument()
    expect(screen.getByText('Collaborators')).toBeInTheDocument()
    expect(screen.getByText('Visibility')).toBeInTheDocument()
    expect(screen.getByTestId('settings-outlet')).toBeInTheDocument()
    expect(screen.queryByText('Page not found')).not.toBeInTheDocument()
  }

  function expectNotFound() {
    expect(screen.getByText('Page not found')).toBeInTheDocument()
    expect(screen.queryByText('General')).not.toBeInTheDocument()
  }

  it('renders nothing while authentication is loading', () => {
    vi.mocked(useAuth).mockReturnValue({
      isLoading: true,
      user: undefined,
    } as ReturnType<typeof useAuth>)

    const {container} = renderComponent()

    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByText('Page not found')).not.toBeInTheDocument()
  })

  it('renders settings navigation and outlet when user is the author', () => {
    vi.mocked(useAuth).mockReturnValue({
      isLoading: false,
      user: {
        profile: {sub: 'author-user-id'},
      },
    } as ReturnType<typeof useAuth>)

    renderComponent()

    expect(screen.getByText('General')).toBeInTheDocument()
    expect(screen.getByText('Collaborators')).toBeInTheDocument()
    expect(screen.getByText('Visibility')).toBeInTheDocument()
    expect(screen.getByTestId('settings-outlet')).toBeInTheDocument()
    expect(screen.queryByText('Page not found')).not.toBeInTheDocument()
  })

  it('renders settings for a coauthor', () => {
    mockUser('coauthor-user-id')
    renderComponent()
    expectSettings()
  })

  it('renders settings for a member of a coauthor group', () => {
    mockUser('group-member-id')
    mockUserGroups.current = [{group_id: 'coauthor-group'}]
    renderComponent()
    expectSettings()
  })

  it('renders Page not found for a reviewer', () => {
    mockUser('reviewer-user-id')
    renderComponent()
    expectNotFound()
  })

  it('renders Page not found for a member of a reviewer group', () => {
    mockUser('group-member-id')
    mockUserGroups.current = [{group_id: 'reviewer-group'}]
    renderComponent()
    expectNotFound()
  })

  it('renders Page not found when user has no role in the project', () => {
    mockUser('different-user-id')
    renderComponent()
    expectNotFound()
  })

  it('renders Page not found when user is unauthenticated after loading', () => {
    vi.mocked(useAuth).mockReturnValue({
      isLoading: false,
      user: undefined,
    } as ReturnType<typeof useAuth>)

    renderComponent()

    expect(screen.getByText('Page not found')).toBeInTheDocument()
  })
})
