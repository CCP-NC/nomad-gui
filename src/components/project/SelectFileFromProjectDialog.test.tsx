import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import SelectFileFromProjectDialog from './SelectFileFromProjectDialog'

// --- Mocks ---

vi.mock('../page/FilesTreeProvider', () => ({
  default: ({children}: {children: React.ReactNode}) => <>{children}</>,
}))

vi.mock('../page/FilesTree', () => ({
  FilesTreeInner: () => <div data-testid='files-tree-inner' />,
}))

vi.mock('../../pages/project/ProjectFiles', () => ({
  ProjectFilePreview: ({path}: {path: string}) => (
    <div data-testid='file-preview'>{path}</div>
  ),
}))

const mockUseFilesTree = vi.fn()
vi.mock('../page/useFilesTree', () => ({
  default: () => mockUseFilesTree(),
}))

// Mock useMediaQuery — default to desktop (non-mobile)
const mockUseMediaQuery = vi.fn()
vi.mock('@mui/system', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mui/system')>()
  return {
    ...actual,
    useMediaQuery: () => mockUseMediaQuery(),
  }
})

// --- Setup ---

interface SetupOptions {
  open?: boolean
  selectedFile?: string | null
  isMobile?: boolean
  onAccept?: ReturnType<typeof vi.fn>
  initialFilePath?: string
}

const setup = ({
  open = true,
  selectedFile = null,
  isMobile = false,
  onAccept = vi.fn(),
  initialFilePath,
}: SetupOptions = {}) => {
  mockUseFilesTree.mockReturnValue({selectedFile})
  mockUseMediaQuery.mockReturnValue(isMobile)

  const setOpen = vi.fn()
  const user = userEvent.setup()

  render(
    <SelectFileFromProjectDialog
      open={open}
      setOpen={setOpen}
      projectId='project-123'
      onAccept={onAccept as (filePath: string) => void}
      initialFilePath={initialFilePath}
    />,
  )

  return {setOpen, onAccept, user}
}

// --- Tests ---

describe('SelectFileFromProjectDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('visibility', () => {
    it('renders the dialog when open is true', () => {
      setup({open: true})
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('does not render the dialog when open is false', () => {
      setup({open: false})
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('dialog structure', () => {
    it('renders the dialog title', () => {
      setup()
      expect(
        screen.getByText('Select a file from the project'),
      ).toBeInTheDocument()
    })

    it('renders the files tree', () => {
      setup()
      expect(screen.getByTestId('files-tree-inner')).toBeInTheDocument()
    })

    it('renders the Cancel button', () => {
      setup()
      expect(screen.getByRole('button', {name: /cancel/i})).toBeInTheDocument()
    })

    it('renders the Accept button', () => {
      setup()
      expect(screen.getByRole('button', {name: /accept/i})).toBeInTheDocument()
    })
  })

  describe('when no file is selected', () => {
    it('disables the Accept button', () => {
      setup({selectedFile: null})
      expect(screen.getByRole('button', {name: /accept/i})).toBeDisabled()
    })
  })

  describe('when a file is selected', () => {
    it('shows the selected file path', () => {
      setup({selectedFile: 'src/index.ts'})
      expect(screen.getAllByText('src/index.ts')).toHaveLength(1)
    })

    it('enables the Accept button', () => {
      setup({selectedFile: 'src/index.ts'})
      expect(screen.getByRole('button', {name: /accept/i})).not.toBeDisabled()
    })
  })

  describe('Cancel button', () => {
    it('calls setOpen(false) when Cancel is clicked', async () => {
      const {setOpen, user} = setup()
      await user.click(screen.getByRole('button', {name: /cancel/i}))
      expect(setOpen).toHaveBeenCalledWith(false)
    })
  })

  describe('Accept button', () => {
    it('calls setOpen(false) when Accept is clicked', async () => {
      const {setOpen, user} = setup({selectedFile: 'src/utils/helper.ts'})
      await user.click(screen.getByRole('button', {name: /accept/i}))
      expect(setOpen).toHaveBeenCalledWith(false)
    })

    it('calls onAccept with the selected file path when Accept is clicked', async () => {
      const {onAccept, user} = setup({selectedFile: 'src/utils/helper.ts'})
      await user.click(screen.getByRole('button', {name: /accept/i}))
      expect(onAccept).toHaveBeenCalledWith('src/utils/helper.ts')
    })

    it('does not call onAccept when no file is selected', async () => {
      const {onAccept, user} = setup({selectedFile: null})
      // Button is disabled, click should not fire
      await expect(
        user.click(screen.getByRole('button', {name: /accept/i})),
      ).rejects.toThrow(/pointer-events: none/)
      expect(onAccept).not.toHaveBeenCalled()
    })
  })

  describe('closing via backdrop / escape', () => {
    it('calls setOpen(false) when the dialog is closed via onClose', async () => {
      const {setOpen, user} = setup()
      await user.keyboard('{Escape}')
      expect(setOpen).toHaveBeenCalledWith(false)
    })
  })

  describe('mobile layout', () => {
    it('renders the mobile card with the selected file path', () => {
      setup({selectedFile: 'src/index.ts', isMobile: true})
      // The card rendered below DialogContent on mobile
      const paths = screen.getAllByText('src/index.ts')
      expect(paths.length).toBeGreaterThanOrEqual(1)
    })

    it('does not render the mobile card when no file is selected on mobile', () => {
      setup({selectedFile: null, isMobile: true})
      expect(screen.queryByText('Selected file')).not.toBeInTheDocument()
    })
  })
})
