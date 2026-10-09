import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import SelectFileFromProjectDialog from './SelectFileFromProjectDialog'

// --- Mocks ---

const mockFilesTreeProvider = vi.fn()
vi.mock('../page/FilesTreeProvider', () => ({
  default: ({children, ...props}: {children: React.ReactNode}) => {
    mockFilesTreeProvider(props)
    return <>{children}</>
  },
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
  selectedFiles?: string[]
  isMobile?: boolean
  onAccept?: ReturnType<typeof vi.fn>
  initialFilePath?: string
  multiple?: boolean
}

const setup = ({
  open = true,
  selectedFile = null,
  selectedFiles = selectedFile ? [selectedFile] : [],
  isMobile = false,
  onAccept = vi.fn(),
  initialFilePath,
  multiple,
}: SetupOptions = {}) => {
  mockUseFilesTree.mockReturnValue({selectedFiles})
  mockUseMediaQuery.mockReturnValue(isMobile)

  const setOpen = vi.fn()
  const user = userEvent.setup()

  render(
    <SelectFileFromProjectDialog
      open={open}
      setOpen={setOpen}
      projectId='project-123'
      onAccept={onAccept as (filePaths: string[]) => void}
      initialFilePath={initialFilePath}
      multiple={multiple}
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

  describe('file tree mode', () => {
    it('uses single-file-select mode by default', () => {
      setup()
      expect(mockFilesTreeProvider).toHaveBeenCalledWith(
        expect.objectContaining({mode: 'single-file-select'}),
      )
    })

    it('uses multi-file-select mode when multiple is set', () => {
      setup({multiple: true})
      expect(mockFilesTreeProvider).toHaveBeenCalledWith(
        expect.objectContaining({mode: 'multi-file-select'}),
      )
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

  describe('when multiple files are selected', () => {
    it('lists every selected file path', () => {
      setup({multiple: true, selectedFiles: ['a.txt', 'dir/b.txt']})
      expect(screen.getByText('Selected files')).toBeInTheDocument()
      expect(screen.getByText('a.txt')).toBeInTheDocument()
      expect(screen.getByText('dir/b.txt')).toBeInTheDocument()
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
      expect(onAccept).toHaveBeenCalledWith(['src/utils/helper.ts'])
    })

    it('calls onAccept with all selected file paths when multiple are selected', async () => {
      const {onAccept, user} = setup({
        multiple: true,
        selectedFiles: ['a.txt', 'b.txt'],
      })
      await user.click(screen.getByRole('button', {name: /accept/i}))
      expect(onAccept).toHaveBeenCalledWith(['a.txt', 'b.txt'])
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
