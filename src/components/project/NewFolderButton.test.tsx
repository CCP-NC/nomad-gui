import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import NewFolderButton from './NewFolderButton'

vi.mock('../../api/mutations', () => ({
  useCreateNewFolder: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

vi.mock('../../components/misc/icons', () => ({
  CreateNewFolderIcon: () => <span data-testid='create-folder-icon' />,
}))

vi.mock('./useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [true, vi.fn()],
}))

const setup = () => {
  const user = userEvent.setup()
  const renderResult = render(
    <NewFolderButton projectId='test-project-id' targetPath='/test-path' />,
  )
  return {user, renderResult}
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProjectFilesCreateNewFolder', () => {
  it('renders the create folder button', () => {
    setup()
    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(screen.getByTestId('create-folder-icon')).toBeInTheDocument()
  })

  it('opens the dialog when the button is clicked', async () => {
    const {user} = setup()
    await user.click(screen.getByRole('button'))
    expect(screen.getByText(/Create new folder/i)).toBeInTheDocument()
  })
})
