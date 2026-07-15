import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import type {EntrySchema} from '../../hooks/useEntrySchemas'
import CreateEntryButton from './CreateEntryButton'

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('../../hooks/useCreateEntry', () => ({
  useCreateEntry: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
    reset: vi.fn(),
  }),
}))

const mockSchemas: EntrySchema[] = [
  {
    id: 'nomad.datamodel.TestSchema',
    name: 'TestSchema',
    description: 'A test schema',
    isBuiltin: true,
    source: 'builtin',
    sourceLabel: 'OASIS',
    section: {} as EntrySchema['section'],
    m_def: 'nomad.datamodel.TestSchema',
  },
]

vi.mock('../../hooks/useEntrySchemas', () => ({
  useBuiltinEntrySchemas: () => ({
    data: mockSchemas,
    isLoading: false,
    isError: false,
    error: null,
  }),
  useUploadedEntrySchemas: () => ({
    data: [],
    isLoading: false,
    isError: false,
    error: null,
  }),
}))

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: vi.fn()}),
}))

vi.mock('../userStorage/useUserStoragePinned', () => ({
  useUserStoragePinned: () => [[], vi.fn(), vi.fn(), true],
}))

vi.mock('../userStorage/useUserStorageRecent', () => ({
  __esModule: true,
  default: () => ({
    add: vi.fn(),
    recent: [],
    remove: vi.fn(),
    reset: vi.fn(),
    enabled: true,
  }),
}))

vi.mock('../schemas/PinnedSchemas', () => ({
  __esModule: true,
  default: () => null,
}))

vi.mock('../schemas/RecentSchemas', () => ({
  __esModule: true,
  default: () => null,
}))

vi.mock('./EntrySchemaTable', () => ({
  __esModule: true,
  default: () => null,
}))

vi.mock('../schemas/PinnedSchema', () => ({
  __esModule: true,
  default: () => null,
}))

vi.mock('../page/PageActions', () => ({
  PageActions: () => null,
}))

beforeEach(() => {
  vi.clearAllMocks()
})

const user = userEvent.setup()

const renderComponent = (
  props?: Partial<{projectId: string; disabled: boolean}>,
) =>
  render(
    <CreateEntryButton
      projectId={props?.projectId ?? 'proj-1'}
      disabled={props?.disabled ?? false}
    />,
  )

describe('CreateEntryButton', () => {
  it('renders the "New entry" button', () => {
    renderComponent()
    expect(screen.getByRole('button', {name: /new entry/i})).toBeInTheDocument()
  })

  it('disables the button when disabled prop is true', () => {
    renderComponent({disabled: true})
    expect(screen.getByRole('button', {name: /new entry/i})).toBeDisabled()
  })

  it('opens dialog on button click', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(
      screen.getByText('Create a new entry from schema'),
    ).toBeInTheDocument()
  })
})
