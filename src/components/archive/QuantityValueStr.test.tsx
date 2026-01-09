import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'test_quantity',
  shape: [],
}

function pythonType(typeData: PythonType['type_data']): PythonType {
  return {type_kind: 'python', type_data: typeData}
}

const createTextQuantity = (overrides: Partial<Quantity> = {}) => ({
  ...defaultQuantity,
  type: pythonType('str'),
  m_annotations: {
    eln: [
      {
        component: 'StringEditQuantity',
        ...overrides.m_annotations?.eln?.[0],
      },
    ],
  },
  ...overrides,
})

describe('QuantityValue with StringEditQuantity', () => {
  describe('Read-only string display', () => {
    it('displays regular string value in read-only mode', () => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Hello World'
          editable={false}
        />,
      )
      expect(screen.getByText('Hello World')).toBeInTheDocument()
    })

    it.each([
      {value: '', label: 'empty string'},
      {value: null, label: 'null'},
      {value: undefined, label: 'undefined'},
    ])('shows "no value" placeholder when value is $label', ({value}) => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={value}
          editable={false}
        />,
      )

      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  describe('Editable string field', () => {
    it('renders as input field when editable is true', () => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Initial text'
          editable={true}
        />,
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Initial text')).toBeInTheDocument()
    })

    it('calls onChange when value is changed', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Old value'
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, 'New value{enter}')

      expect(onChange).toHaveBeenCalledWith('New value')
    })

    it('calls onChange when input loses focus', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Start'
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, 'Changed')
      await user.tab()

      expect(onChange).toHaveBeenCalledWith('Changed')
    })

    it('handles empty string', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={'Value'}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getByRole('textbox')

      await user.clear(inputs)
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('does not call onChange when value is unchanged', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Old value'
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, 'Old value{enter}')

      expect(onChange).not.toHaveBeenCalled()
    })

    it('updates displayed value when value prop changes', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Initial value'
          editable={false}
        />,
      )

      expect(screen.getByText('Initial value')).toBeInTheDocument()

      rerender(
        <QuantityValue
          definition={createTextQuantity()}
          value='Updated value'
          editable={false}
        />,
      )

      expect(screen.getByText('Updated value')).toBeInTheDocument()
      expect(screen.queryByText('Initial value')).not.toBeInTheDocument()
    })

    it('updates displayed editable value when value prop changes', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createTextQuantity()}
          value='Initial value'
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('Initial value')).toBeInTheDocument()

      rerender(
        <QuantityValue
          definition={createTextQuantity()}
          value='Updated value'
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('Updated value')).toBeInTheDocument()
      expect(
        screen.queryByDisplayValue('Initial value'),
      ).not.toBeInTheDocument()
    })

    it('validates input against pattern regex', async () => {
      const user = userEvent.setup()
      const emailQuantity = createTextQuantity({
        m_annotations: {
          eln: [
            {
              component: 'StringEditQuantity',
              pattern: {
                regex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                flags: 'i',
                message: 'Value must be a valid email address',
              },
            },
          ],
        },
      })

      render(
        <QuantityValue
          definition={emailQuantity}
          value='invalid email'
          editable={true}
        />,
      )

      screen.getByText('Value must be a valid email address')
      const input = screen.getByRole('textbox')
      expect(input).toBeInTheDocument()

      expect(input).toHaveValue('invalid email')

      await user.clear(input)
      await user.type(input, 'valid@example.com')
      expect(input).toHaveValue('valid@example.com')
      expect(
        screen.queryByText('Value must be a valid email address'),
      ).not.toBeInTheDocument()
    })
  })

  describe('Placeholder', () => {
    it('uses default placeholder when value is empty and no custom placeholder', () => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={undefined}
          editable={true}
        />,
      )
      expect(screen.getByPlaceholderText('no value')).toBeInTheDocument()
    })

    it('uses custom placeholder when provided', () => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={undefined}
          editable={true}
          placeholder='Enter text here...'
        />,
      )
      expect(
        screen.getByPlaceholderText('Enter text here...'),
      ).toBeInTheDocument()
      expect(screen.queryByPlaceholderText('no value')).not.toBeInTheDocument()
    })

    it('shows placeholder in read-only mode when value is empty', () => {
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={undefined}
          editable={false}
          placeholder='No data available'
        />,
      )
      expect(screen.getByText('No data available')).toBeInTheDocument()
    })
  })

  describe('Label handling', () => {
    it('uses quantity name as default label', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({name: 'test_field'})}
          value='test'
          editable={false}
        />,
      )
      expect(screen.getByText('Test field')).toBeInTheDocument()
    })

    it('uses custom label if available', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({name: 'quantity_name'})}
          value='test'
          editable={false}
          label='Custom Label'
        />,
      )
      expect(screen.getByText('Custom Label')).toBeInTheDocument()
      expect(screen.queryByText('Quantity name')).not.toBeInTheDocument()
    })
  })

  describe('Long string handling', () => {
    it('handles very long strings in read-only mode', () => {
      const longText = 'A'.repeat(1000)
      render(
        <QuantityValue
          definition={createTextQuantity()}
          value={longText}
          editable={false}
        />,
      )

      const el = screen.getByText(/^AAA/i)
      expect(el).toHaveStyle({
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      })
    })
  })

  describe('List values', () => {
    it('handles string array values', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({shape: [3]})}
          value={['item1', 'item2', 'item3']}
          editable={false}
        />,
      )

      expect(screen.getByText('item1')).toBeInTheDocument()
      expect(screen.getByText('item2')).toBeInTheDocument()
      expect(screen.getByText('item3')).toBeInTheDocument()
    })

    it('renders in vertical layout by default', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({shape: [2]})}
          value={['text1', 'text2']}
          editable
        />,
      )

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('column')
    })

    it('applies horizontal layout when direction is horizontal', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({shape: [2]})}
          value={['text1', 'text2']}
          editable
          direction='horizontal'
        />,
      )

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('row')
    })

    it('handles empty array', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({shape: [0]})}
          value={[]}
          editable={false}
        />,
      )

      expect(screen.queryByText('no value')).toBeInTheDocument()
    })

    it('handles null in array values', () => {
      render(
        <QuantityValue
          definition={createTextQuantity({shape: [3]})}
          value={['valid', null, '']}
          editable={false}
        />,
      )

      expect(screen.getByText('valid')).toBeInTheDocument()
      expect(screen.queryAllByText('no value')).toHaveLength(2)
    })

    it('calls onChange with updated array when editing a list item', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity({shape: [3]})}
          value={['item1', 'item2', 'item3']}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getAllByRole('textbox')
      expect(inputs).toHaveLength(3)

      await user.clear(inputs[1])
      await user.type(inputs[1], 'updated item{enter}')

      expect(onChange).toHaveBeenCalledWith(['item1', 'updated item', 'item3'])
    })

    it('calls onChange when list item loses focus', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity({shape: [2]})}
          value={['first', 'second']}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getAllByRole('textbox')

      await user.clear(inputs[0])
      await user.type(inputs[0], 'updated first')
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(['updated first', 'second'])
    })

    it('handles empty string in list items', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity({shape: [2]})}
          value={['item1', 'item2']}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getAllByRole('textbox')

      await user.clear(inputs[0])
      await user.tab()

      expect(onChange).toHaveBeenCalledWith([undefined, 'item2'])
    })

    it('does not call onChange when value in the list is unchanged', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createTextQuantity({shape: [2]})}
          value={['first', 'second']}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getAllByRole('textbox')

      await user.clear(inputs[0])
      await user.type(inputs[0], 'first{enter}')

      expect(onChange).not.toHaveBeenCalled()
    })

    it('validates input in a list against pattern regex', async () => {
      const user = userEvent.setup()
      const emailQuantity = createTextQuantity({
        m_annotations: {
          eln: [
            {
              component: 'StringEditQuantity',
              pattern: {
                regex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                flags: 'i',
                message: 'Value must be a valid email address',
              },
            },
          ],
        },
        shape: [2],
      })

      render(
        <QuantityValue
          definition={emailQuantity}
          value={['valid@example.com', 'invalid email']}
          editable={true}
        />,
      )

      screen.getByText('Value must be a valid email address')
      const inputs = screen.getAllByRole('textbox')

      expect(inputs[1]).toHaveValue('invalid email')

      await user.clear(inputs[1])
      await user.type(inputs[1], 'valid@example.com')
      expect(inputs[1]).toHaveValue('valid@example.com')
      expect(
        screen.queryByText('Value must be a valid email address'),
      ).not.toBeInTheDocument()
    })
  })
})
