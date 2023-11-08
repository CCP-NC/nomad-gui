import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react-dom/test-utils'
import {describe, expect, it, vi} from 'vitest'

import CopyToClipboard from './CopyToClipboard'
import ValueControl from './ValueControl'

describe('CopyToClipboard Components', () => {
  it('plain', async () => {
    Object.assign(window.navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    })
    const handleCopied = vi.fn((value?: string) => value)
    render(
      <ValueControl
        value={'Test text'}
        action={<CopyToClipboard onCopied={handleCopied} />}
      />,
    )
    const clipBoardButton = screen.getByRole('button')
    await expect(clipBoardButton).toBeInTheDocument()
    await act(() => userEvent.hover(clipBoardButton))
    await waitFor(() =>
      expect(screen.getByText('Copy to clipboard')).toBeInTheDocument(),
    )
    await act(() => userEvent.click(clipBoardButton))
    await waitFor(() => expect(handleCopied).toBeCalled())
    await waitFor(() => expect(screen.getByText('Copied!')).toBeInTheDocument())
  })

  it('getCopyToClipboard', async () => {
    Object.assign(window.navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    })
    const handleCopied = vi.fn((value?: string) => value)
    render(
      <ValueControl
        value={'test'}
        action={
          <CopyToClipboard
            getCopyToClipboard={(value?: string) => `data: ${value}`}
            onCopied={handleCopied}
          />
        }
      />,
    )
    const value = screen.getByText('test')
    expect(value).toBeInTheDocument()
    const clipBoardButton = screen.getByRole('button')
    await expect(clipBoardButton).toBeInTheDocument()
    await act(() => userEvent.click(clipBoardButton))
    await waitFor(() => expect(handleCopied).toBeCalled())
    await waitFor(() => expect(handleCopied).toHaveBeenCalledWith('data: test'))
  })
})
