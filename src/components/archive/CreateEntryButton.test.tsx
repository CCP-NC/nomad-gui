import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import type {EntrySchema} from '../../hooks/useEntrySchemas'
import CreateEntryButton from './CreateEntryButton'

const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

const mockCreateEntry = vi.fn()
const mockReset = vi.fn()
vi.mock('../../hooks/useCreateEntry', () => ({
  useCreateEntry: () => ({
    mutateAsync: mockCreateEntry,
    isPending: false,
    reset: mockReset,
  }),
}))

const mockSchemas: EntrySchema[] = [
  {
    id: 'nomad.datamodel.TestSchema',
    name: 'TestSchema',
    description: 'A test schema',
    isBuiltin: true,
    section: {} as EntrySchema['section'],
  },
  {
    id: 'nomad.datamodel.OtherSchema',
    name: 'OtherSchema',
    description: 'Another schema',
    isBuiltin: true,
    section: {} as EntrySchema['section'],
  },
]

vi.mock('../../hooks/useEntrySchemas', () => ({
  useEntrySchemas: () => ({
    data: mockSchemas,
    isLoading: false,
  }),
}))

const mockShowError = vi.fn()
vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: mockShowError}),
}))

const mockTogglePinned = vi.fn()
vi.mock('../userStorage/useUserStoragePinned', () => ({
  useUserStoragePinned: () => [[], mockTogglePinned, vi.fn(), true],
}))

const mockAddRecent = vi.fn()
vi.mock('../userStorage/useUserStorageRecent', () => ({
  __esModule: true,
  default: () => ({
    add: mockAddRecent,
    recent: [],
    remove: vi.fn(),
    reset: vi.fn(),
    enabled: true,
  }),
}))

// Stub child components that are not under test
vi.mock('../schemas/PinnedSchemas', () => ({
  __esModule: true,
  default: ({onSelect}: {onSelect: (item: {id: string}) => void}) => (
    <button
      data-testid='pinned-schemas'
      onClick={() => onSelect({id: mockSchemas[0].id})}
    >
      PinnedSchemas
    </button>
  ),
}))

vi.mock('../schemas/RecentSchemas', () => ({
  __esModule: true,
  default: ({onSelect}: {onSelect: (item: {id: string}) => void}) => (
    <button
      data-testid='recent-schemas'
      onClick={() => onSelect({id: mockSchemas[0].id})}
    >
      RecentSchemas
    </button>
  ),
}))

vi.mock('./EntrySchemaTable', () => ({
  __esModule: true,
  default: ({
    onSelect,
    schemas,
  }: {
    onSelect: (schema: EntrySchema) => void
    schemas: EntrySchema[]
  }) => (
    <div data-testid='entry-schema-table'>
      {schemas.map((s) => (
        <button
          key={s.id}
          data-testid={`schema-${s.id}`}
          onClick={() => onSelect(s)}
        >
          {s.name}
        </button>
      ))}
    </div>
  ),
}))

vi.mock('../schemas/PinnedSchema', () => ({
  __esModule: true,
  default: ({title}: {title: string}) => (
    <span data-testid='selected-schema'>{title}</span>
  ),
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

  it('shows schema selection step initially', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.getByText('No schema selected')).toBeInTheDocument()
    expect(screen.getByTestId('entry-schema-table')).toBeInTheDocument()
  })

  it('selects a schema from the table', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('selects a schema from pinned schemas', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId('pinned-schemas'))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('selects a schema from recent schemas', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.queryByTestId('selected-schema')).not.toBeInTheDocument()
    await user.click(screen.getByTestId('recent-schemas'))
    expect(screen.getByTestId('selected-schema')).toBeInTheDocument()
  })

  it('navigates back from filename step to schema step', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))

    // Select a schema and advance
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    await user.click(screen.getByRole('button', {name: /next/i}))

    expect(screen.getByText(/enter a filename/i)).toBeInTheDocument()

    // Go back — schema selection is preserved
    await user.click(screen.getByRole('button', {name: /back/i}))
    expect(screen.getByTestId('entry-schema-table')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /clear selection/i}),
    ).toBeInTheDocument()
  })

  it('disables Back button on first step', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.getByRole('button', {name: /back/i})).toBeDisabled()
  })

  it('disables Next button when no schema selected', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(screen.getByRole('button', {name: /next/i})).toBeDisabled()
  })

  it('disables Create button when filename is empty', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    await user.click(screen.getByRole('button', {name: /next/i}))

    expect(screen.getByRole('button', {name: /create/i})).toBeDisabled()
  })

  it('creates entry successfully and navigates', async () => {
    mockCreateEntry.mockResolvedValueOnce('entry-123')
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))

    // Select schema and go to next page
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    await user.click(screen.getByRole('button', {name: /next/i}))

    // Type filename and submit with Enter
    const input = screen.getByRole('textbox')
    await user.type(input, 'my-file{Enter}')

    await waitFor(() => {
      expect(mockCreateEntry).toHaveBeenCalledWith({
        projectId: 'proj-1',
        filename: 'my-file',
        m_def: mockSchemas[0].id,
      })
    })

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/proj-1/entries/entry-123/archive/data',
      })
    })

    expect(mockAddRecent).toHaveBeenCalled()
  })

  it('shows error when entry already exists', async () => {
    mockCreateEntry.mockRejectedValueOnce(new Error('File already exists'))
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    await user.click(screen.getByRole('button', {name: /next/i}))

    const input = screen.getByRole('textbox')
    await user.type(input, 'duplicate-file{Enter}')

    await waitFor(() => {
      expect(
        screen.getByText('An entry with this filename already exists.'),
      ).toBeInTheDocument()
    })
  })

  it('shows generic error message on create failure', async () => {
    mockCreateEntry.mockRejectedValueOnce(new Error('Network error'))
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
    await user.click(screen.getByRole('button', {name: /next/i}))

    const input = screen.getByRole('textbox')
    await user.type(input, 'some-file{Enter}')

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument()
    })
  })

  it('closes dialog on Cancel', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))
    expect(
      screen.getByText('Create a new entry from schema'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: /cancel/i}))
    await waitFor(() => {
      expect(
        screen.queryByText('Create a new entry from schema'),
      ).not.toBeInTheDocument()
    })
  })

  describe('filename validation', () => {
    async function openToFilenameStep() {
      renderComponent()
      await user.click(screen.getByRole('button', {name: /new entry/i}))
      await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))
      await user.click(screen.getByRole('button', {name: /next/i}))
    }

    it('shows error for filename containing "/"', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, 'path/file')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not contain "/".'),
        ).toBeInTheDocument()
      })
    })

    it('shows error for filename "."', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, '.')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not be "." or "..".'),
        ).toBeInTheDocument()
      })
    })

    it('shows error for filename ".."', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, '..')

      await waitFor(() => {
        expect(
          screen.getByText('Filename must not be "." or "..".'),
        ).toBeInTheDocument()
      })
    })

    it('disables Create button when there is a validation error', async () => {
      await openToFilenameStep()
      const input = screen.getByRole('textbox')
      await user.type(input, 'path/file')

      await waitFor(() => {
        expect(screen.getByRole('button', {name: /create/i})).toBeDisabled()
      })
    })
  })

  it('clears schema selection via the clear button', async () => {
    renderComponent()
    await user.click(screen.getByRole('button', {name: /new entry/i}))

    // Select schema
    await user.click(screen.getByTestId(`schema-${mockSchemas[0].id}`))

    // The schema name should be shown (selection is preserved)
    expect(
      screen.getByRole('button', {name: /clear selection/i}),
    ).toBeInTheDocument()

    // Clear it
    await user.click(screen.getByRole('button', {name: /clear selection/i}))
    expect(screen.getByText('No schema selected')).toBeInTheDocument()
  })
})
