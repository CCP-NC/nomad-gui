import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {ReactNode} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {createAutoLayoutArchiveRequest} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  addDefinitions,
  mockArchive,
} from '../../components/archive/archive.helper'
import {allArchives} from '../../components/archive/useArchive'
import {MSectionRequest} from '../../models/graphRequestModels'
import {GraphResponse} from '../../models/graphResponseModels'
import * as useEntryModule from './EntryContext'
import EntryOverview from './EntryOverview'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to}: {children: ReactNode; to?: string}) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => vi.fn(),
  useParams: () => ({entryId: 'entryId'}),
  useSearch: () => ({}),
}))

vi.mock('../../api/useApi')

vi.mock('../../components/userStorage/useUserStorage', () => ({
  useUserStorage: () => [false, vi.fn(), vi.fn(), true],
}))

vi.mock('../../hooks/useLayout', () => ({
  isServerLayoutModeEnabled: () => true,
}))

vi.mock('./EntryDataEditor', () => ({
  default: ({loading}: {loading: boolean}) => (
    <div data-testid='entry-data-editor' data-loading={String(loading)} />
  ),
}))

vi.mock('./EntryLayoutSelector', () => ({
  default: () => <div />,
  EntryLayoutMenuItems: () => null,
}))

afterEach(() => {
  allArchives.clear()
  vi.clearAllMocks()
})

describe('EntryOverview', () => {
  it('stops loading after an alternate server layout hydrates under its resolved request', async () => {
    const alternateArchiveRequest = createAutoLayoutArchiveRequest({
      layoutId: 'alternate',
    }) as unknown as MSectionRequest
    const resolvedArchiveRequest = {
      data: {
        alternate_value: '*',
      },
    } as MSectionRequest
    const archiveResponse = addDefinitions({
      data: {
        alternate_value: 'resolved from layout',
      },
    })
    const graphResponse = {
      entries: {
        entryId: {
          archive: archiveResponse,
          resolved_archive_request: resolvedArchiveRequest,
        },
      },
      source: {
        entries: {
          entryId: {
            archive: archiveResponse,
          },
        },
      },
    } as unknown as GraphResponse
    const graph = vi.fn((request: {entries?: unknown; uploads?: unknown}) =>
      Promise.resolve(
        request.uploads
          ? {
              uploads: {
                projectId: {
                  doi: {id: '10.1234/example'},
                  main_author: {name: 'Ada Lovelace'},
                  coauthors: [{name: 'Grace Hopper'}],
                },
              },
            }
          : graphResponse,
      ),
    )
    vi.mocked(useApi).mockReturnValue({graph} as never)
    mockArchive({entryId: 'entryId', clearArchives: false})
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
        upload_id: 'projectId',
        upload_name: 'Example project',
        references: ['https://example.com/reference'],
        entry_name: 'Example entry',
        authors: [{name: 'Entry only author'}],
        entry_type: 'Example type',
        mainfile: 'example.archive.json',
        parser_name: 'parsers/archive',
        nomad_version: '1.2.3',
      },
      layout: {
        id: 'alternate',
        label: 'Alternate',
        priority: 1,
        overview: {
          type: 'container',
          children: [{type: 'quantity', property: 'data/alternate_value'}],
        },
      },
      matchingLayouts: [],
      setLayout: vi.fn(),
      defaultLayoutId: 'default',
      preview: false,
    } as unknown as useEntryModule.EntryContextProps)

    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    render(
      <QueryClientProvider client={queryClient}>
        <EntryOverview />
      </QueryClientProvider>,
    )

    expect(screen.getByText('At a glance')).toBeInTheDocument()
    expect(screen.getByText('Example entry')).toBeInTheDocument()
    expect(screen.queryByText('Comment')).not.toBeInTheDocument()
    expect(screen.getByText('Authors')).toBeInTheDocument()
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.queryByText('Entry only author')).not.toBeInTheDocument()
    expect(screen.getByText('References')).toBeInTheDocument()
    expect(
      await screen.findByRole('link', {
        name: 'https://doi.org/10.1234/example',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.1234/example')
    expect(
      screen.queryByRole('link', {name: 'https://example.com/reference'}),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Project')).toBeInTheDocument()
    expect(screen.getByRole('link', {name: 'Example project'})).toHaveAttribute(
      'href',
      '/projects/projectId',
    )
    expect(screen.getByText('Processing')).toBeInTheDocument()
    expect(screen.getByText('parsers/archive')).toBeInTheDocument()
    expect(screen.getByText('entryId')).toBeInTheDocument()
    expect(screen.getByText('1.2.3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', {name: 'Collapse details'}))
    expect(screen.queryByText('At a glance')).not.toBeInTheDocument()
    expect(screen.getByTestId('entry-data-editor')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', {name: 'Expand details'}))
    expect(screen.getByText('At a glance')).toBeInTheDocument()

    await waitFor(() =>
      expect(
        graph.mock.calls.filter(([request]) => request.entries),
      ).toHaveLength(1),
    )
    await waitFor(() =>
      expect(screen.getByTestId('entry-data-editor')).toHaveAttribute(
        'data-loading',
        'false',
      ),
    )
    expect(graph).toHaveBeenCalledWith({
      entries: {
        entryId: {
          archive: alternateArchiveRequest,
        },
      },
    })
    expect(
      allArchives.get('entryId')?.hasRequestBeenMade(alternateArchiveRequest),
    ).toBe(true)
    expect(
      allArchives.get('entryId')?.hasRequestBeenMade(resolvedArchiveRequest),
    ).toBe(true)
  })

  it('renders "Skip to entry content" link that focuses #entry-content', async () => {
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {
        entry_id: 'entryId',
        upload_id: 'uploadId',
        mainfile: 'mainfile.json',
        parser_name: 'parsers/archive',
      } as never,
      layout: {
        id: 'default',
        overview: {
          children: [{m_def: 'some_def'}],
        },
      } as never,
      defaultLayoutId: 'default',
      defaultArchiveRequest: {},
      matchingLayouts: [],
      setLayout: vi.fn(),
      preview: false,
    })

    const user = userEvent.setup()
    const queryClient = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    })
    render(
      <QueryClientProvider client={queryClient}>
        <EntryOverview />
      </QueryClientProvider>,
    )

    const skipLink = screen.getByRole('link', {name: 'Skip to entry content'})
    expect(
      screen.getAllByRole('link', {name: 'Skip to entry content'}),
    ).toHaveLength(1)
    expect(skipLink).toHaveAttribute('href', '#entry-content')

    const entryContent = document.getElementById('entry-content')
    expect(entryContent).toBeInTheDocument()
    expect(entryContent).not.toHaveFocus()

    await user.click(skipLink)
    expect(entryContent).toHaveFocus()
  })
})
