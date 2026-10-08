import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {render, screen, waitFor, within} from '@testing-library/react'
import type {ReactNode} from 'react'
import {expect, it, vi} from 'vitest'

import useApi from '../../api/useApi'
import {EntryMetadataResponse} from '../../models/graphResponseModels'
import EntryDetailsPanel from './EntryDetailsPanel'

vi.mock('@tanstack/react-router', () => ({
  Link: ({children, to}: {children: ReactNode; to: string}) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock('../../api/useApi')

it('shows empty author and DOI states without showing the removed comment', async () => {
  const graph = vi.fn().mockResolvedValue({uploads: {projectId: {}}})
  vi.mocked(useApi).mockReturnValue({graph} as never)
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  const entry = {
    entry_id: 'entryId',
    upload_id: 'projectId',
    mainfile: 'dir/main file.json',
    comment: 'This comment should not appear',
  } as EntryMetadataResponse

  render(
    <QueryClientProvider client={queryClient}>
      <EntryDetailsPanel entry={entry} />
    </QueryClientProvider>,
  )

  await waitFor(() => expect(graph).toHaveBeenCalledTimes(1))
  expect(
    within(screen.getByText('Authors').parentElement!.parentElement!).getByText(
      '—',
    ),
  ).toBeInTheDocument()
  expect(
    within(
      screen.getByText('References').parentElement!.parentElement!,
    ).getByText('—'),
  ).toBeInTheDocument()
  expect(screen.queryByText('Comment')).not.toBeInTheDocument()
  expect(
    screen.queryByText('This comment should not appear'),
  ).not.toBeInTheDocument()
  expect(screen.getByRole('link', {name: 'projectId'})).toHaveAttribute(
    'href',
    '/projects/projectId',
  )
  expect(
    screen.getByRole('link', {name: 'dir/main file.json'}),
  ).toHaveAttribute('href', '/projects/projectId/files/dir/main%20file.json')
})
