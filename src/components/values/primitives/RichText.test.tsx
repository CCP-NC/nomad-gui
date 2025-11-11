import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import RichText from './RichText'

describe('RichText', () => {
  it('renders', async () => {
    render(<RichText value='value' />)
    expect(await screen.findByText('value')).toBeInTheDocument()
  })
  it('renders editable', async () => {
    render(<RichText value='value' editable />)
    expect(await screen.findByText('value')).toBeInTheDocument()
  })
  it('test type', async () => {
    const handleChange = vi.fn()
    render(<RichText value='value' editable onChange={handleChange} />)
    const input = await screen.findByText('value')
    await userEvent.click(input)
    await userEvent.type(input, '+')
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith(
        '<p class="editor_paragraph" dir="ltr"><span style="white-space: pre-wrap;">value+</span></p>',
      )
    })
  })
  it('does not fire onChange after debounce with no delay', async () => {
    const handleChange = vi.fn()
    render(
      <RichText
        value='value'
        editable
        onChange={handleChange}
        submitOnTypingDelay={-1}
      />,
    )
    const input = await screen.findByText('value')
    await userEvent.click(input)
    await userEvent.type(input, '+')
    await waitFor(
      () => {
        expect(handleChange).not.toHaveBeenCalledWith('value+')
      },
      {timeout: 100},
    )
  })
})
