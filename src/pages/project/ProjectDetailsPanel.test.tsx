import {ThemeProvider, createTheme} from '@mui/material/styles'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import SnackBar from '../../components/snackbar/Snackbar'
import SnackbarProvider from '../../components/snackbar/SnackbarProvider'
import {lightTheme} from '../../components/theme/themeOptions'
import {UploadResponse} from '../../models/graphResponseModels'
import ProjectDetailsPanel from './ProjectDetailsPanel'

const mockApi = vi.hoisted(() => ({
  query: vi.fn().mockResolvedValue({
    aggregations: {
      entry_types: {
        terms: {data: [{value: 'Type A'}, {value: 'Type B'}]},
      },
    },
  }),
  post: vi.fn(),
}))

vi.mock('../../api/useApi', () => ({default: () => mockApi}))

const mockConfig = vi.hoisted(() => ({datacite: {enabled: true}}))

vi.mock('../../config', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../config')>()
  return {default: {...actual.default, ...mockConfig}}
})

vi.mock('@tanstack/react-router', () => {
  const React = require('react')
  return {
    Link: React.forwardRef(
      (
        {
          to,
          params,
          children,
          ...props
        }: {
          to: string
          params?: Record<string, string>
          children: React.ReactNode
        },
        ref: React.Ref<HTMLAnchorElement>,
      ) => {
        let href = to
        if (params) {
          Object.entries(params).forEach(([key, value]) => {
            href = href.replace(`$${key}`, value)
          })
        }
        return (
          <a href={href} ref={ref} {...props}>
            {children}
          </a>
        )
      },
    ),
  }
})

let scrollHeightSpy: ReturnType<typeof vi.spyOn> | undefined

// jsdom does not lay out text, so scrollHeight is 0 unless it is stubbed.
function mockScrollHeight(scrollHeight: number) {
  scrollHeightSpy = vi
    .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
    .mockReturnValue(scrollHeight)
}

function renderPanel(
  project: UploadResponse,
  canWrite = false,
  isMainAuthor = false,
) {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  return render(
    <ThemeProvider theme={createTheme(lightTheme)}>
      <QueryClientProvider client={queryClient}>
        <SnackbarProvider>
          <ProjectDetailsPanel
            project={project}
            canWrite={canWrite}
            isMainAuthor={isMainAuthor}
          />
          <SnackBar />
        </SnackbarProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  )
}

describe('ProjectDetailsPanel', () => {
  afterEach(() => {
    scrollHeightSpy?.mockRestore()
    vi.clearAllMocks()
  })

  it('shows authors and project statistics', async () => {
    renderPanel(
      {
        upload_id: 'project-1',
        main_author: {user_id: 'user-1', name: 'Main Author'},
        coauthors: [
          {user_id: 'user-2', name: 'First Coauthor'},
          {user_id: 'user-3', email: 'second@example.com'},
        ],
        reviewers: [{user_id: 'user-4', name: 'Reviewer'}],
        n_entries: 4,
        license: 'CC BY 4.0',
        published: false,
      },
      false,
      true,
    )

    expect(screen.getByText('Main author')).toBeInTheDocument()
    expect(screen.getByText('Main Author')).toBeInTheDocument()
    expect(screen.getByText('Co-authors')).toBeInTheDocument()
    expect(screen.getByText('First Coauthor')).toBeInTheDocument()
    expect(screen.getByText('second@example.com')).toBeInTheDocument()
    expect(screen.queryByText('Reviewer')).not.toBeInTheDocument()
    expect(screen.getByText('Entry types')).toBeInTheDocument()
    expect(await screen.findByText('2')).toBeInTheDocument()
    expect(screen.getByRole('link', {name: 'go to Settings'})).toHaveAttribute(
      'href',
      '/projects/project-1/settings',
    )
    expect(screen.getByRole('link', {name: 'CC BY 4.0'})).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    )
  })

  it('shows the description and project ID in the About section', async () => {
    renderPanel({upload_id: 'project-1', description: 'Some description'}, true)

    const aboutHeader = await screen.findByText('About')
    const descriptionLabel = screen.getByText('Description')
    const editButton = screen.getByRole('button', {
      name: 'Edit project description',
    })
    // The edit button belongs to the Description label, not the About header.
    expect(descriptionLabel.parentElement).toContainElement(editButton)
    expect(aboutHeader.parentElement).not.toContainElement(editButton)
    expect(screen.getByText('Project ID')).toBeInTheDocument()
    expect(
      screen.getByText('project-1').compareDocumentPosition(descriptionLabel),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('hides the DOI settings link from users who cannot assign a DOI', async () => {
    renderPanel({upload_id: 'project-1', published: false}, true, false)

    expect(await screen.findByText('Publication')).toBeInTheDocument()
    expect(
      screen.queryByRole('link', {name: 'go to Settings'}),
    ).not.toBeInTheDocument()
  })

  it('hides the DOI settings link when DataCite is disabled', async () => {
    mockConfig.datacite.enabled = false
    try {
      renderPanel({upload_id: 'project-1', published: false}, true, true)

      expect(await screen.findByText('Publication')).toBeInTheDocument()
      expect(
        screen.queryByRole('link', {name: 'go to Settings'}),
      ).not.toBeInTheDocument()
    } finally {
      mockConfig.datacite.enabled = true
    }
  })

  it('shows a snackbar when saving the description fails', async () => {
    const user = userEvent.setup()
    mockApi.post.mockRejectedValueOnce(new Error('Could not save description'))

    renderPanel(
      {
        upload_id: 'project-1',
        description: 'Original description',
        published: false,
      },
      true,
    )

    await user.click(
      screen.getByRole('button', {name: 'Edit project description'}),
    )
    await user.click(
      screen.getByRole('button', {name: 'Save project description'}),
    )

    expect(
      await screen.findByText('Could not save description'),
    ).toBeInTheDocument()
  })

  it('hides the description toggle when the description fits', () => {
    renderPanel({
      upload_id: 'project-1',
      description: 'Short description',
      published: false,
    })

    expect(
      screen.queryByRole('button', {name: /show more|show less/i}),
    ).not.toBeInTheDocument()
  })

  it('shows the description toggle when the description overflows', () => {
    mockScrollHeight(1000)

    renderPanel({
      upload_id: 'project-1',
      description: 'A very long description',
      published: false,
    })

    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })

  it('toggles the description between Show more and Show less', () => {
    mockScrollHeight(1000)

    renderPanel({
      upload_id: 'project-1',
      description: 'A very long description',
      published: false,
    })

    act(() => {
      fireEvent.click(screen.getByRole('button', {name: 'Show more'}))
    })
    expect(screen.getByRole('button', {name: 'Show less'})).toBeInTheDocument()

    act(() => {
      fireEvent.click(screen.getByRole('button', {name: 'Show less'}))
    })
    expect(screen.getByRole('button', {name: 'Show more'})).toBeInTheDocument()
  })
})
