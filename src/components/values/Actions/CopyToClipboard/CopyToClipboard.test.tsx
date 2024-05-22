import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import Value from '../../Value/Value'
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
      <Value
        value={'Test text'}
        action={<CopyToClipboard onCopied={handleCopied} enterDelay={0} />}
      />,
    )
    const clipBoardButton = screen.getByRole('button')
    await expect(clipBoardButton).toBeInTheDocument()
    await userEvent.hover(clipBoardButton)
    expect(screen.getByText('Copy to clipboard')).toBeInTheDocument(),
      await userEvent.click(clipBoardButton)
    expect(handleCopied).toBeCalled()
    expect(screen.getByText('Copied!')).toBeInTheDocument()
  })

  it('customized by getCopyToClipboard', async () => {
    Object.assign(window.navigator, {
      clipboard: {
        writeText: vi.fn().mockImplementation(() => Promise.resolve()),
      },
    })
    const handleCopied = vi.fn((value?: string) => value)
    render(
      <Value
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
    expect(clipBoardButton).toBeInTheDocument()
    await userEvent.click(clipBoardButton)
    expect(handleCopied).toHaveBeenCalledWith('data: test')
  })
})
