import {fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react-dom/test-utils'
import {vi} from 'vitest'

import Numeral from '../primitives/Numeral'
import PrimitiveProps from '../primitives/PrimitiveProps'
import Text from '../primitives/Text'
import Unit from '../utils/Unit'
import List, {ListProps} from './List'
import {TestContainer, TestError} from './testComponents.helper'

describe('List', () => {
  describe.each([['block'], ['inline']])('%s', (variant) => {
    it('renders all items non editable', () => {
      render(
        <List
          variant={variant as ListProps['variant']}
          value={['one', 'two']}
          renderValue={() => <Text />}
        />,
      )
      expect(screen.getByText('one')).toBeInTheDocument()
      expect(screen.getByText('two')).toBeInTheDocument()
    })
    it('renders without value', () => {
      render(<List value={undefined} renderValue={() => <Text />} />)
    })
    it('renders all control elements', () => {
      render(
        <List
          variant={variant as ListProps['variant']}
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
          variant={variant as ListProps['variant']}
          value={['one', 'two']}
          onChange={handleChange}
          editable
          renderValue={() => <Text />}
          placeholder='placeholder'
        />,
      )
      const input = screen.getByDisplayValue('one')
      await userEvent.type(input, '+{enter}')
      expect(handleChange).toHaveBeenCalledWith(['one+', 'two'])
    })
    it('allows to add values', async () => {
      const handleChange = vi.fn()
      render(
        <List
          variant={variant as ListProps['variant']}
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
          variant={variant as ListProps['variant']}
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
          variant={variant as ListProps['variant']}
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
  it.each([
    ['unit locked', true, '0.01', [0.01]],
    ['unit unlocked', false, '0.01', [0.01]], // lists should locked unit
    ['unit no locked state', undefined, '0.01', [0.01]],
  ])(
    'manages display unit with %s',
    async (description, displayUnitLocked, output, result) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()
      render(
        <TestContainer value={[1]} onChange={handleChange}>
          <List
            editable
            onDisplayUnitChange={handleDisplayUnitChange}
            displayUnitLocked={displayUnitLocked}
            onError={handleError}
            unit='m'
            renderValue={() => <Numeral />}
          />
        </TestContainer>,
      )
      const inputElement = screen.getByDisplayValue(1) as HTMLInputElement
      await userEvent.type(inputElement, `cm{enter}`)
      expect(screen.getByDisplayValue(output)).toBeInTheDocument()
      expect(handleError).not.toHaveBeenCalled()
      expect(handleChange).toHaveBeenCalledWith(result)
      // lists should force display unit locked behaviour from Numerals
      expect(handleDisplayUnitChange).not.toHaveBeenCalled()
    },
  )
  it.each([
    ['unit locked', true],
    ['unit unlocked', false],
    ['unit locked state', undefined],
  ])(
    'manages display unit from Unit for each value with %s',
    async (description, displayUnitLocked) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()

      render(
        <TestContainer value={[1]} onChange={handleChange}>
          <List
            editable
            onDisplayUnitChange={handleDisplayUnitChange}
            displayUnitLocked={displayUnitLocked}
            onError={handleError}
            unit='m'
            renderValue={() => <Unit />}
          />
        </TestContainer>,
      )

      const inputElement = screen.getByDisplayValue('m') as HTMLInputElement
      await userEvent.type(inputElement, `{backspace}cm{enter}`)
      expect(handleError).not.toHaveBeenCalled()
      // lists should always pass displayUnitLocked and therefore we always
      // expect the locked behaviour
      expect(handleChange).not.toHaveBeenCalled()
      // lists should not forward changes to display unit changes from
      // individual list item
      expect(handleDisplayUnitChange).not.toHaveBeenCalled()
    },
  )
  it('manages displayUnitLocked from Unit for each value', async () => {
    const handleDisplayUnitLockedChange = vi.fn()

    render(
      <List
        editable
        onDisplayUnitLockedChange={handleDisplayUnitLockedChange}
        displayUnitLocked={false}
        value={[1]}
        unit='m'
        renderValue={() => <Unit />}
      />,
    )

    const button = screen.getByRole('button', {name: 'lock'})
    await userEvent.click(button)
    // list should not pass the displayUnitLocked change of individual
    // list items to the parent
    expect(handleDisplayUnitLockedChange).not.toHaveBeenCalled()
  })
  it.each([
    ['unit locked', true, [0.01]],
    ['unit unlocked', false, [0.01]],
    ['unit no locked state', undefined, [0.01]],
  ])(
    'manages display unit from Unit for the whole List with %s',
    async (description, displayUnitLocked, result) => {
      const handleChange = vi.fn()
      const handleError = vi.fn()
      const handleDisplayUnitChange = vi.fn()

      render(
        <TestContainer value={[1]} onChange={handleChange}>
          <List
            editable
            onDisplayUnitChange={handleDisplayUnitChange}
            displayUnitLocked={displayUnitLocked}
            onError={handleError}
            unit='m'
            renderValue={() => 'nothing'}
          >
            <Unit />
          </List>
        </TestContainer>,
      )

      const inputElement = screen.getByDisplayValue('m') as HTMLInputElement
      await userEvent.type(inputElement, `{backspace}cm{enter}`)
      expect(handleError).not.toHaveBeenCalled()
      if (displayUnitLocked === false) {
        expect(handleChange).toHaveBeenCalledWith(result)
      } else {
        expect(handleChange).not.toHaveBeenCalled()
      }
      expect(handleDisplayUnitChange).toHaveBeenCalledWith('cm')
    },
  )
  it('manages displayUnitLocked from Unit for each value', async () => {
    const handleDisplayUnitLockedChange = vi.fn()

    render(
      <List
        editable
        onDisplayUnitLockedChange={handleDisplayUnitLockedChange}
        displayUnitLocked={false}
        value={[1]}
        unit='m'
        renderValue={() => 'nothing'}
      >
        <Unit />
      </List>,
    )

    const button = screen.getByRole('button', {name: 'lock'})
    await userEvent.click(button)
    expect(handleDisplayUnitLockedChange).toHaveBeenCalledWith(true)
  })
  it('shows errors', async () => {
    render(
      <List
        editable
        value={['one']}
        renderValue={() => <TestError />}
        label='Label'
      />,
    )
    // Ideally the label would have `Mui-error` class. But, we cannot
    // separate error from helperText. Therefore, we either have the right
    // label and an unwanted repeated helperText (on the FormControl of the value
    // an the FormControl of the list), or we don't have the
    // repeated helperText but the label without the error class.
    expect(screen.getByText('Label')).not.toHaveClass('Mui-error')
    expect(screen.getByText('error')).toHaveClass('Mui-error')
  })
  it('shows focus with label color', async () => {
    render(
      <List
        editable
        value={[1]}
        unit={'m'}
        renderValue={() => (
          <>
            <Numeral />
            <Unit />
          </>
        )}
        label='Label'
      >
        <Unit />
      </List>,
    )
    const label = screen.getByText('Label')
    const numeral = screen.getByDisplayValue(1)
    const units = screen.getAllByDisplayValue('m')
    expect(label).not.toHaveClass('Mui-focused')
    act(() => fireEvent.focus(numeral))
    expect(label).toHaveClass('Mui-focused')
    act(() => fireEvent.blur(numeral))
    expect(label).not.toHaveClass('Mui-focused')
    act(() => fireEvent.focus(units[0]))
    expect(label).toHaveClass('Mui-focused')
    act(() => fireEvent.blur(units[0]))
    expect(label).not.toHaveClass('Mui-focused')
    act(() => fireEvent.focus(units[1]))
    expect(label).toHaveClass('Mui-focused')
    act(() => fireEvent.blur(units[1]))
    expect(label).not.toHaveClass('Mui-focused')
  })
})
