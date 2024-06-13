import {fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react-dom/test-utils'
import {vi} from 'vitest'

import PrimitiveProps from '../primitives/PrimitiveProps'
import Text from '../primitives/Text'
import List from './List'

describe('List', () => {
  it('renders all items non editable', () => {
    render(<List value={['one', 'two']} renderValue={() => <Text />} />)
    expect(screen.getByText('one')).toBeInTheDocument()
    expect(screen.getByText('two')).toBeInTheDocument()
  })
  it('renders without value', () => {
    render(<List value={undefined} renderValue={() => <Text />} />)
  })
  it('renders all control elements', () => {
    render(
      <List
        label='Label'
        helperText='Helper text'
        error
        value={[]}
        renderValue={() => <Text />}
      />,
    )

    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('Helper text')).toHaveClass('Mui-error')
  })
  it('allows to change values', async () => {
    const handleChange = vi.fn()
    render(
      <List
        value={['one', 'two']}
        onChange={handleChange}
        editable
        renderValue={() => <Text />}
        placeholder='placeholder'
      />,
    )
    const input = screen.getByDisplayValue('one')
    await userEvent.type(input, '+')
    expect(handleChange).toHaveBeenCalledWith(['one+', 'two'])
  })
  it('allows to add values', async () => {
    const handleChange = vi.fn()
    render(
      <List
        value={['one', 'two']}
        onChange={handleChange}
        editable
        renderValue={() => <Text />}
        createEmptyValue={() => ''}
        placeholder='placeholder'
      />,
    )
    const addButton = screen.getByRole('button', {name: 'add'})
    await userEvent.click(addButton)
    expect(handleChange).toHaveBeenCalledWith(['one', 'two', ''])
  })
  it('allows to remove values', async () => {
    const handleChange = vi.fn()
    render(
      <List
        value={['one', 'two']}
        onChange={handleChange}
        editable
        renderValue={() => <Text />}
        createEmptyValue={() => ''}
        placeholder='placeholder'
      />,
    )
    const removeButton = screen.getAllByRole('button')[0]
    await userEvent.click(removeButton)
    expect(handleChange).toHaveBeenCalledWith(['two'])
  })
  it('allows to shuffle values', async () => {
    const handleChange = vi.fn()
    render(
      <List
        value={['one', 'two']}
        onChange={handleChange}
        editable
        renderValue={() => <Text />}
      />,
    )
    const secondHandle = screen.getAllByTestId('DragHandleIcon')[1]
    const firstValue = screen.getByDisplayValue('one')
    expect(secondHandle).toBeInTheDocument()

    await act(() => fireEvent.dragStart(secondHandle))
    await act(() => fireEvent.dragEnter(firstValue))
    await act(() => fireEvent.dragEnd(firstValue))
    expect(handleChange).not.toHaveBeenCalled()

    await act(() => fireEvent.dragStart(secondHandle))
    await act(() => fireEvent.drop(secondHandle))
    expect(handleChange).not.toHaveBeenCalled()

    await act(() => fireEvent.dragStart(secondHandle))
    await act(() => fireEvent.dragEnter(firstValue))
    await act(() => fireEvent.drop(firstValue))
    expect(handleChange).toHaveBeenCalledWith(['two', 'one'])
  })
  it('re-renders only the changed item', async () => {
    const hasRendered = vi.fn()
    const renderValue = ({value}: PrimitiveProps<number>) => {
      hasRendered(value)
      return ''
    }

    const {rerender} = render(<List value={[1, 2]} renderValue={renderValue} />)
    expect(hasRendered).toHaveBeenCalledTimes(2)
    hasRendered.mockClear()

    rerender(<List value={[1, 3]} renderValue={renderValue} />)
    expect(hasRendered).toHaveBeenCalledTimes(1)
    expect(hasRendered).toHaveBeenCalledWith(3)
  })
})
