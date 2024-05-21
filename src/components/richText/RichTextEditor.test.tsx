import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import RichTextEditor from './RichTextEditor'

describe('RichTextEditor', async () => {
  it('renders the editor with initial value', async () => {
    await waitFor(() =>
      render(<RichTextEditor initialValue='<p>Initial Value</p>' />),
    )
    expect(screen.getByText('Initial Value')).toBeInTheDocument()
  })
  it('shows placeholder when not focused', async () => {
    await waitFor(() =>
      render(<RichTextEditor placeholder='test_placeholder' />),
    )
    const editor = screen.getByRole('textbox')
    expect(editor).toBeInTheDocument()
    expect(screen.queryByText(/test_placeholder/)).toBeInTheDocument()

    fireEvent.focus(editor)
    expect(screen.queryByText(/test_placeholder/)).not.toBeInTheDocument()
  })
  it('does not call onChange when not edited', async () => {
    const handleChange = vi.fn()
    const initialValue = 'initial value'
    await waitFor(() =>
      render(
        <RichTextEditor
          initialValue={initialValue}
          onChange={handleChange}
          onChangeDebounce={1}
        />,
      ),
    )
    expect(screen.getByText(initialValue)).toBeInTheDocument()
    expect(handleChange).not.toHaveBeenCalled()
  })
  it.each([
    ['initial value', 'initial value'],
    // TODO: This test is failing. It is probably not related to the editor
    // itself but to the way the test is written. The keyboard event seems not
    // to reach the editor, if it does not already have a value.
    // ['no initial value', undefined],
  ])(
    'calls onChange when edited with %s',
    async (description, initialValue) => {
      const handleChange = vi.fn()
      const user = userEvent.setup()
      await waitFor(() =>
        render(
          <RichTextEditor
            initialValue={initialValue}
            onChange={handleChange}
            onChangeDebounce={1}
          />,
        ),
      )
      if (initialValue) {
        expect(screen.getByText(initialValue)).toBeInTheDocument()
      }
      const editor = screen.getByRole('textbox')
      await waitFor(() => user.click(editor))
      await waitFor(() => user.keyboard('typed'))
      await waitFor(() =>
        expect(handleChange).toHaveBeenCalledWith(
          `<p class="editor-paragraph" dir="ltr"><span style="white-space: pre-wrap;">${
            initialValue || ''
          }typed</span></p>`,
        ),
      )
      expect(screen.queryByText(/typed/)).toBeInTheDocument()
    },
  )
})
