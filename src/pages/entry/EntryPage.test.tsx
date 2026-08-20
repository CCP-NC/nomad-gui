import {useQuery} from '@tanstack/react-query'
import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import EntryPage from './EntryPage'

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useQuery: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  Outlet: () => null,
  useParams: () => ({entryId: 'entry-id', projectId: 'project-id'}),
  useSearch: () => ({}),
}))

vi.mock('../../api/useApi', () => ({
  default: () => ({}),
}))

vi.mock('../../hooks/useLayout', () => ({
  isServerLayoutModeEnabled: () => false,
  useEntryLayouts: () => ({matchingLayouts: [], isLoading: false}),
}))

describe('EntryPage', () => {
  it('renders the page-level error UI when the entry query fails', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: undefined,
      error: new Error('backend failed'),
    } as never)

    render(<EntryPage />)

    expect(screen.getByText('Unexpected error')).toBeInTheDocument()
    expect(screen.getByText('backend failed')).toBeInTheDocument()
  })
})
