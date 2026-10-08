import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {UserStorageProvider} from '../../components/userStorage/UserStorageProvider'
import {
  MockAuthProvider,
  TEST_STORAGE_KEY,
} from '../../components/userStorage/testUtils'
import ProjectFileUploadButton from './ProjectFileUploadButton'

const mockUploadFiles = vi.fn()
const mockShowSnackbar = vi.fn()

vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: mockUploadFiles}),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: mockShowSnackbar}),
}))

vi.mock('../../utils/env', () => ({
  ENV: {API_URL: 'http://127.0.0.1:8000/nomad-oasis/api/v1'},
}))

vi.mock('@tanstack/react-router', async () => {
  const react = await import('react')
  return {
    Link: react.forwardRef<
      HTMLAnchorElement,
      React.PropsWithChildren<
        {to: string} & React.AnchorHTMLAttributes<HTMLAnchorElement>
      >
    >(({to, children, onClick, ...props}, ref) => (
      <a
        href={to}
        ref={ref}
        onClick={(event) => {
          event.preventDefault()
          onClick?.(event)
        }}
        {...props}
      >
        {children}
      </a>
    )),
  }
})

const setup = async () => {
  const user = userEvent.setup()
  render(
    <MockAuthProvider>
      <UserStorageProvider>
        <ProjectFileUploadButton
          projectId='dz9DBFZ9QPKZiSAfTXIRXg'
          targetPath=''
          onSuccess={vi.fn()}
        />
      </UserStorageProvider>
    </MockAuthProvider>,
  )

  const buttons = screen.getAllByRole('button')
  await user.click(buttons[1])
  return {user}
}

describe('ProjectFileUploadButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('opens API dialog from dropdown and keeps primary action as Upload files', async () => {
    const {user} = await setup()

    await user.click(screen.getByRole('menuitem', {name: 'Upload via API'}))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'Upload files', hidden: true}),
    ).toBeInTheDocument()
  })

  it('dropdown Upload files triggers the hidden file input click', async () => {
    const inputClickSpy = vi.spyOn(HTMLInputElement.prototype, 'click')
    const {user} = await setup()

    await user.click(screen.getByRole('menuitem', {name: 'Upload files'}))

    expect(inputClickSpy).toHaveBeenCalled()
  })

  it('renders command details and links to settings tokens route', async () => {
    const {user} = await setup()
    await user.click(screen.getByRole('menuitem', {name: 'Upload via API'}))

    const dialog = screen.getByRole('dialog')
    const commandBlock = within(dialog).getByText(
      /Authorization: Bearer \$NOMAD_PAT/,
      {selector: 'pre'},
    )
    expect(commandBlock).toHaveTextContent('--progress-bar')
    expect(commandBlock).toHaveTextContent('-F "file=@<local_file>"')
    expect(commandBlock).toHaveTextContent(
      'http://127.0.0.1:8000/nomad-oasis/api/v1/uploads/dz9DBFZ9QPKZiSAfTXIRXg/raw/',
    )

    const tokenLink = within(dialog).getByRole('link', {
      name: 'token management page',
    })
    expect(tokenLink).toHaveAttribute('href', '/settings/tokens')

    await user.click(tokenLink)
    await waitForElementToBeRemoved(dialog)
  })

  it('copies command using inline icon and footer button', async () => {
    const {user} = await setup()
    await user.click(screen.getByRole('menuitem', {name: 'Upload via API'}))

    const dialog = screen.getByRole('dialog')
    const copyButtons = within(dialog).getAllByRole('button', {
      name: 'Copy command',
    })

    await user.click(copyButtons[1])

    await user.click(copyButtons[0])
    expect(mockShowSnackbar).not.toHaveBeenCalled()
  })

  it('passes triggerProcessing=false when auto reprocessing is explicitly disabled', async () => {
    localStorage.setItem(
      TEST_STORAGE_KEY,
      JSON.stringify({
        autoReprocessEnabled: false,
      }),
    )

    const {user} = await setup()

    await user.click(screen.getByRole('menuitem', {name: 'Upload files'}))

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File(['schema'], 'schema.archive.yaml')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})

    await user.upload(input, file)

    expect(mockUploadFiles).toHaveBeenCalledWith(
      expect.objectContaining({triggerProcessing: false}),
    )
  })

  it('passes triggerProcessing=true when auto reprocessing is enabled', async () => {
    localStorage.setItem(
      TEST_STORAGE_KEY,
      JSON.stringify({
        autoReprocessEnabled: true,
      }),
    )

    const {user} = await setup()

    await user.click(screen.getByRole('menuitem', {name: 'Upload files'}))

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    const file = new File(['schema'], 'schema.archive.yaml')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})

    await user.upload(input, file)

    expect(mockUploadFiles).toHaveBeenCalledWith(
      expect.objectContaining({triggerProcessing: true}),
    )
  })
})
