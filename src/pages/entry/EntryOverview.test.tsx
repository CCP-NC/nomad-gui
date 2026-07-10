import {render, screen, waitFor} from '@testing-library/react'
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
  Link: ({children}: {children: ReactNode}) => <a>{children}</a>,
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
    const graph = vi.fn().mockResolvedValue(graphResponse)
    vi.mocked(useApi).mockReturnValue({graph} as never)
    mockArchive({entryId: 'entryId', clearArchives: false})
    vi.spyOn(useEntryModule, 'default').mockReturnValue({
      index: {entry_id: 'entryId'},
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

    render(<EntryOverview />)

    await waitFor(() => expect(graph).toHaveBeenCalledTimes(1))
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
})
