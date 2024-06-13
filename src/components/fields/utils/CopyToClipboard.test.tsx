import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import Value from '../Value'
import Text from '../formats/Text'
import CopyToClipboard from './CopyToClipboard'

describe('CopyToClipboard', () => {
  it('renders button', async () => {
    Object.assign(window.navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    })
    const handleCopied = vi.fn((value?: string) => value)
    render(
      <Value value={'Test text'}>
        <Text />
        <CopyToClipboard onCopied={handleCopied} enterDelay={0} />
      </Value>,
    )
    const clipBoardButton = screen.getByRole('button')
    await expect(clipBoardButton).toBeInTheDocument()
    await waitFor(() => userEvent.hover(clipBoardButton))
    await waitFor(() =>
      expect(screen.getByText('Copy to clipboard')).toBeInTheDocument(),
    )
    await waitFor(() => userEvent.click(clipBoardButton))
    await waitFor(() => expect(handleCopied).toBeCalled())
    await waitFor(() => expect(screen.getByText('Copied!')).toBeInTheDocument())
  })

  it('customized by getCopyToClipboard', async () => {
    Object.assign(window.navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    })
    const handleCopied = vi.fn((value?: string) => value)
    render(
      <Value value={'test'}>
        <Text />
        <CopyToClipboard
          getCopyToClipboard={(value?: string) => `data: ${value}`}
          onCopied={handleCopied}
        />
      </Value>,
    )
    const value = screen.getByText('test')
    expect(value).toBeInTheDocument()
    const clipBoardButton = screen.getByRole('button')
    await expect(clipBoardButton).toBeInTheDocument()
    await waitFor(() => userEvent.click(clipBoardButton))
    await waitFor(() => expect(handleCopied).toBeCalled())
    await waitFor(() => expect(handleCopied).toHaveBeenCalledWith('data: test'))
  })
})
