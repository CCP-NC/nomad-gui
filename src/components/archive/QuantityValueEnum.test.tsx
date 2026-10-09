import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {EnumType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

function createEnumQuantity(
  options: {
    name?: string
    shape?: (string | number)[]
    values?: string[]
    component?: 'EnumEditQuantity' | 'RadioEnumEditQuantity'
    label?: string
  } = {},
): Quantity {
  const {
    name = 'enum_field',
    shape = [],
    values = ['Option 1', 'Option 2', 'Option 3'],
    component,
    label,
  } = options

  const enumType: EnumType = {
    type_kind: 'enum',
    type_data: values,
  }

  const annotations: Quantity['m_annotations'] = {}

  if (component || label) {
    annotations.eln = [
      {
        component: component,
        label,
      },
    ]
  }

  return {
    m_def: quantityMDef,
    name,
    shape: shape,
    type: enumType,
    m_annotations: annotations,
  }
}

describe('QuantityValue with Enum types', () => {
  describe('Read-only enum display', () => {
    it('displays string enum value in read-only mode', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({name: 'read_only_test'})}
          value='Option 1'
          editable={false}
        />,
      )
      expect(screen.getByText('Option 1')).toBeInTheDocument()
    })

    it.each([
      {value: '', label: 'empty string'},
      {value: null, label: 'null'},
      {value: undefined, label: 'undefined'},
    ])('shows "no value" placeholder when value is $label', ({value}) => {
      render(
        <QuantityValue
          definition={createEnumQuantity({name: 'read_only_empty'})}
          value={value}
          editable={false}
        />,
      )

      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  describe('Editable enum fields', () => {
    it.each([
      {component: 'EnumEditQuantity' as const, values: ['Liquid', 'Solid']},
      {
        component: 'EnumEditQuantity' as const,
        values: Array.from({length: 9}, (_, i) => `Option ${i}`),
      },
      {component: 'RadioEnumEditQuantity' as const, values: ['Liquid', 'Solid']},
    ])('shows the ELN label once for $component', ({component, values}) => {
      render(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'state',
            label: 'state',
            component,
            values,
          })}
          value={values[0]}
          editable={true}
        />,
      )

      expect(screen.getAllByText('state')).toHaveLength(1)
    })

    describe('Small enum options (EnumRadio)', () => {
      it('renders radio buttons for small arrays', () => {
        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'small_enum',
              values: ['Op A', 'Op B'],
            })}
            value='Op A'
            editable={true}
          />,
        )

        const radioGroup = screen.getByRole('radiogroup')
        expect(radioGroup).toBeInTheDocument()

        const radios = screen.getAllByRole('radio')
        expect(radios).toHaveLength(2)
        expect(radios[0]).toBeChecked()
        expect(radios[1]).not.toBeChecked()
      })

      it('calls onChange when selecting a different radio button', async () => {
        const user = userEvent.setup()
        const onChange = vi.fn()

        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'small_enum',
              values: ['Op A', 'Op B'],
            })}
            value='Op A'
            editable={true}
            onChange={onChange}
          />,
        )

        const radios = screen.getAllByRole('radio')
        await user.click(radios[1])

        expect(onChange).toHaveBeenCalledWith('Op B')
      })
    })

    describe('Large enum options (EnumSelect)', () => {
      it('renders select input for large arrays (>8 items)', () => {
        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'large_enum',
              values: Array.from({length: 10}, (_, i) => `Option ${i}`),
            })}
            value='Option 5'
            editable={true}
          />,
        )

        const input = screen.getByRole('combobox')
        expect(input).toBeInTheDocument()
        expect(input).toHaveValue('Option 5')
      })

      it('calls onChange when selecting an option from autocomplete', async () => {
        const user = userEvent.setup()
        const onChange = vi.fn()

        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'large_enum',
              values: Array.from({length: 10}, (_, i) => `Option ${i}`),
            })}
            value='Option 5'
            editable={true}
            onChange={onChange}
          />,
        )

        const input = screen.getByRole('combobox')
        await user.clear(input)
        await user.type(input, 'Option 2')

        const optionsList = await screen.findByRole('listbox')
        const option = within(optionsList).getByRole('option', {
          name: 'Option 2',
        })

        await user.click(option)

        expect(onChange).toHaveBeenCalledWith('Option 2')
      })
    })

    describe('Explicitly set editable modes', () => {
      it('renders as select when explicitly set to EnumEditQuantity and size > 8', () => {
        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'explicit_select',
              values: Array.from({length: 10}, (_, i) => `Option ${i}`),
              component: 'EnumEditQuantity',
            })}
            value='Option 1'
            editable={true}
          />,
        )

        expect(screen.getByRole('combobox')).toBeInTheDocument()
      })

      it('renders as radio when explicitly set to RadioEnumEditQuantity', () => {
        render(
          <QuantityValue
            definition={createEnumQuantity({
              name: 'explicit_radio',
              values: Array.from({length: 10}, (_, i) => `Option ${i}`), // n>8 would be a Select field, but annotation overrides it
              component: 'RadioEnumEditQuantity',
            })}
            value='Option 1'
            editable={true}
          />,
        )

        const radioGroup = screen.getByRole('radiogroup')
        expect(radioGroup).toBeInTheDocument()

        const radios = screen.getAllByRole('radio')
        expect(radios).toHaveLength(10)
      })
    })
  })

  describe('Placeholder', () => {
    it('uses custom placeholder when provided', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'custom_placeholder',
            values: Array.from({length: 10}, (_, i) => `Option ${i}`),
          })}
          value={undefined}
          editable={true}
          placeholder='Select your option'
        />,
      )

      const input = screen.getByRole('combobox')
      expect(input).toHaveAttribute('placeholder', 'Select your option')
    })

    it('shows placeholder in read-only mode when value is empty', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({name: 'test_empty'})}
          value={undefined}
          editable={false}
          placeholder='No data available for enum'
        />,
      )
      expect(screen.getByText('No data available for enum')).toBeInTheDocument()
    })
  })

  describe('Label handling', () => {
    it('uses quantity name as default label', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({name: 'test_field'})}
          value='Option 1'
          editable={false}
        />,
      )
      expect(screen.getByText('Test field')).toBeInTheDocument()
    })

    it('uses custom label if available', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({name: 'quantity_name'})}
          value='Option 1'
          editable={false}
          label='Custom Label Enum'
        />,
      )
      expect(screen.getByText('Custom Label Enum')).toBeInTheDocument()
      expect(screen.queryByText('Quantity name')).not.toBeInTheDocument()
    })
  })

  describe('List Enum values (shape: [x])', () => {
    it('handles enum array values', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({shape: [3]})}
          value={['Option 1', 'Option 2', 'Option 3']}
          editable={false}
        />,
      )

      expect(screen.getByText('Option 1')).toBeInTheDocument()
      expect(screen.getByText('Option 2')).toBeInTheDocument()
      expect(screen.getByText('Option 3')).toBeInTheDocument()
    })

    it('renders in vertical layout by default', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({shape: [2]})}
          value={['Option 1', 'Option 2']}
          editable
        />,
      )

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('column')
    })

    it('applies horizontal layout when direction is horizontal', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({shape: [2]})}
          value={['Option 1', 'Option 2']}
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
          definition={createEnumQuantity({shape: [0]})}
          value={[]}
          editable={false}
        />,
      )

      expect(screen.queryByText('no value')).toBeInTheDocument()
    })

    it('handles null within array values', () => {
      render(
        <QuantityValue
          definition={createEnumQuantity({shape: [3]})}
          value={['Option 1', null, 'Option 2']}
          editable={false}
        />,
      )

      expect(screen.getByText('Option 1')).toBeInTheDocument()
      expect(screen.getByText('Option 2')).toBeInTheDocument()
      expect(screen.queryAllByText('no value')).toHaveLength(1)
    })

    it('change radio value on rerender', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'small_enum',
            values: ['Op A', 'Op B'],
          })}
          value='Op A'
          editable={true}
        />,
      )

      let radios = screen.getAllByRole('radio')
      expect(radios).toHaveLength(2)
      expect(radios[0]).toBeChecked()
      expect(radios[1]).not.toBeChecked()

      rerender(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'small_enum',
            values: ['Op A', 'Op B'],
          })}
          value='Op B'
          editable={true}
        />,
      )

      radios = screen.getAllByRole('radio')
      expect(radios).toHaveLength(2)
      expect(radios[0]).not.toBeChecked()
      expect(radios[1]).toBeChecked()
    })

    it('change select value on rerender', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'large_enum',
            values: Array.from({length: 10}, (_, i) => `Option ${i}`),
          })}
          value='Option 5'
          editable={true}
        />,
      )

      let input = screen.getByRole('combobox')
      expect(input).toBeInTheDocument()
      expect(input).toHaveValue('Option 5')

      rerender(
        <QuantityValue
          definition={createEnumQuantity({
            name: 'large_enum',
            values: Array.from({length: 10}, (_, i) => `Option ${i}`),
          })}
          value='Option 6'
          editable={true}
        />,
      )

      input = screen.getByRole('combobox')
      expect(input).toBeInTheDocument()
      expect(input).toHaveValue('Option 6')
    })
  })
})
