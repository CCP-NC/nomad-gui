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

const createNumberQuantity = (
  type: 'int' | 'float',
  overrides: Partial<Quantity> = {},
) => ({
  ...defaultQuantity,
  type: pythonType(type),
  m_annotations: {
    eln: [
      {
        component: 'NumberEditQuantity',
        ...overrides.m_annotations?.eln?.[0],
      },
    ],
  },
  ...overrides,
})

describe('QuantityValue with NumberEditQuantity', () => {
  describe('Read-only number display', () => {
    it.each([
      {type: 'int' as const, value: 42, expected: '42'},
      {type: 'float' as const, value: 3.14159, expected: '3.14159'},
      {type: 'int' as const, value: 0, expected: '0'},
      {type: 'float' as const, value: 0.0, expected: '0'},
    ])(
      'displays $type value $value in read-only mode',
      ({type, value, expected}) => {
        render(
          <QuantityValue
            definition={createNumberQuantity(type)}
            value={value}
            editable={false}
          />,
        )
        expect(screen.getByText(expected)).toBeInTheDocument()
      },
    )

    it.each([
      {value: null, label: 'null'},
      {value: undefined, label: 'undefined'},
    ])('shows "no value" placeholder when value is $label', ({value}) => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={value}
          editable={false}
        />,
      )

      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  describe('Editable number field', () => {
    it('renders as number input field when editable is true', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={3.14}
          editable={true}
        />,
      )
      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByDisplayValue('3.14')).toBeInTheDocument()
    })

    it('calls onChange when integer value is changed', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('int')}
          value={10}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '20{enter}')

      expect(onChange).toHaveBeenCalledWith(20)
    })

    it('calls onChange when float value is changed', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={1.5}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '2.75{enter}')

      expect(onChange).toHaveBeenCalledWith(2.75)
    })

    it('calls onChange when input loses focus', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={5.0}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '7.5')
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(7.5)
    })

    it('handles empty number input', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={10}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.tab()

      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('does not call onChange when value is unchanged', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('int')}
          value={15}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '15{enter}')

      expect(onChange).not.toHaveBeenCalled()
    })

    it('updates displayed value when value prop changes', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={10.5}
          editable={false}
        />,
      )

      expect(screen.getByText('10.5')).toBeInTheDocument()

      rerender(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={20.5}
          editable={false}
        />,
      )

      expect(screen.getByText('20.5')).toBeInTheDocument()
      expect(screen.queryByText('10.5')).not.toBeInTheDocument()
    })

    it('updates displayed editable value when value prop changes', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={1.23}
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('1.23')).toBeInTheDocument()

      rerender(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={4.56}
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('4.56')).toBeInTheDocument()
      expect(screen.queryByDisplayValue('1.23')).not.toBeInTheDocument()
    })
  })

  describe('Unit handling', () => {
    it('displays number with unit', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {unit: 'm'})}
          value={5.5}
          editable={false}
        />,
      )
      expect(screen.getByText('5.5')).toBeInTheDocument()
      expect(screen.getByDisplayValue('m')).toBeInTheDocument()
    })

    it('handles unit conversion in editable mode', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'm',
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', defaultDisplayUnit: 'cm'},
              ],
            },
          })}
          value={2}
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('200')).toBeInTheDocument()
      expect(screen.getByDisplayValue('cm')).toBeInTheDocument()
    })

    it('handles unit conversion in read-only mode', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'm',
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', defaultDisplayUnit: 'cm'},
              ],
            },
          })}
          value={1.5}
          editable={false}
        />,
      )

      expect(screen.getByText('150')).toBeInTheDocument()
      expect(screen.getByDisplayValue('cm')).toBeInTheDocument()
    })

    it('displays dimensionless values in percent', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'dimensionless',
            m_annotations: {
              eln: [{component: 'NumberEditQuantity', defaultDisplayUnit: '%'}],
            },
          })}
          value={0.25}
          editable={true}
        />,
      )

      expect(screen.getByDisplayValue('25')).toBeInTheDocument()
      expect(screen.getByDisplayValue('%')).toBeInTheDocument()
    })

    it('takes displayAnnotations into account', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'm',
            m_annotations: {
              eln: [{component: 'NumberEditQuantity'}],
              display: [{unit: 'cm'}],
            },
          })}
          value={1.5}
          editable={false}
        />,
      )

      expect(screen.getByText('150')).toBeInTheDocument()
      expect(screen.getByDisplayValue('cm')).toBeInTheDocument()
    })

    it('calls onChange with base unit value when using display unit', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'm',
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', defaultDisplayUnit: 'cm'},
              ],
            },
          })}
          value={1}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '150{enter}')

      expect(onChange).toHaveBeenCalledWith(1.5)
    })

    it('handles scientific notation with units', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {unit: 'J'})}
          value={6.022e23}
          editable={false}
        />,
      )
      expect(screen.getByText('6.022e+23')).toBeInTheDocument()
    })
  })

  describe('Validation constraints', () => {
    it.each([
      {value: -10, expected: /Value must be at least 0/i},
      {value: 150, expected: /Value must be at most 100/i},
      {value: 50, expected: null},
    ])('validates value $value on initial render', ({value, expected}) => {
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', minValue: 0, maxValue: 100},
              ],
            },
          })}
          value={value}
          editable={true}
        />,
      )

      if (expected) {
        expect(screen.getByText(expected)).toBeInTheDocument()
      } else {
        expect(
          screen.queryByText(/Value must be at least 0/i),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByText(/Value must be at most 100/i),
        ).not.toBeInTheDocument()
      }
    })

    it.each([
      {value: -0.5, expected: /Value must be at least 0 m/i},
      {value: 1.5, expected: /Value must be at most 1 m/i},
      {value: 0.75, expected: null},
    ])(
      'validates value $value m (displayed in cm) on initial render',
      ({value, expected}) => {
        render(
          <QuantityValue
            definition={createNumberQuantity('float', {
              unit: 'm',
              m_annotations: {
                eln: [
                  {
                    component: 'NumberEditQuantity',
                    minValue: 0,
                    maxValue: 1,
                    defaultDisplayUnit: 'cm',
                  },
                ],
              },
            })}
            value={value}
            editable={true}
          />,
        )

        if (expected) {
          expect(screen.getByText(expected)).toBeInTheDocument()
        } else {
          expect(
            screen.queryByText(/Value must be at least 0 m/i),
          ).not.toBeInTheDocument()
          expect(
            screen.queryByText(/Value must be at most 1 m/i),
          ).not.toBeInTheDocument()
        }
      },
    )

    it('validates both min and max constraints on changing value', async () => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', minValue: 0, maxValue: 100},
              ],
            },
          })}
          value={50}
          editable={true}
        />,
      )

      const input = screen.getByRole('textbox')

      // Test below min
      await user.clear(input)
      await user.type(input, '-10{enter}')
      expect(screen.getByText(/Value must be at least 0/i)).toBeInTheDocument()

      // Test above max
      await user.clear(input)
      await user.type(input, '150{enter}')
      expect(screen.getByText(/Value must be at most 100/i)).toBeInTheDocument()

      // Test valid value
      await user.clear(input)
      await user.type(input, '75{enter}')
      expect(
        screen.queryByText(/Value must be at least 0/i),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText(/Value must be at most 100/i),
      ).not.toBeInTheDocument()
    })

    it('validates both min and max constraints with unit conversion on changing value', async () => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                  minValue: 1,
                  maxValue: 2,
                  defaultDisplayUnit: 'cm',
                },
              ],
            },
          })}
          value={0.5}
          editable={true}
        />,
      )

      const input = screen.getByRole('textbox')

      expect(input).toHaveValue('50')

      await user.clear(input)

      // Test below min displayed in cm
      // 0.5 m = 50 cm, should show error in base unit (m)
      await user.type(input, '50{enter}')
      expect(
        screen.getByText(/Value must be at least 1 m/i),
      ).toBeInTheDocument()

      await user.clear(input)

      // Test above max displayed in cm
      // 2.5 m = 250 cm, should show error in base unit (m)
      await user.type(input, '250{enter}')
      expect(screen.getByText(/Value must be at most 2 m/i)).toBeInTheDocument()

      await user.clear(input)

      await user.type(input, '100{enter}')
      expect(
        screen.queryByText(/Value must be at least 1 m/i),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText(/Value must be at most 2 m/i),
      ).not.toBeInTheDocument()
    })

    it('shows error when the value is not an integer in the first render', async () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('int')}
          value={10.5}
          editable={true}
        />,
      )

      expect(screen.getByText(/Value must be an integer/i)).toBeInTheDocument()
    })

    it('not show error when the value is a valid integer in the first render', async () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('int')}
          value={10}
          editable={true}
        />,
      )

      expect(
        screen.queryByText(/Value must be an integer/i),
      ).not.toBeInTheDocument()
    })

    it('shows error when float is typed in integer field', async () => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={createNumberQuantity('int')}
          value={10}
          editable={true}
        />,
      )

      const input = screen.getByRole('textbox')

      await user.clear(input)
      await user.type(input, '10.5{enter}')
      expect(screen.getByText(/Value must be an integer/i)).toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '10.0{enter}')
      expect(
        screen.queryByText(/Value must be an integer/i),
      ).not.toBeInTheDocument()
    })

    it('validates integer type with unit conversion (m to cm)', async () => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                  defaultDisplayUnit: 'cm',
                },
              ],
            },
          })}
          value={1}
          editable={true}
        />,
      )

      const input = screen.getByRole('textbox')

      await user.clear(input)
      await user.type(input, '150.5{enter}')
      expect(screen.getByText(/Value must be an integer/i)).toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '200{enter}')
      expect(
        screen.queryByText(/Value must be an integer/i),
      ).not.toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '100.0{enter}')
      expect(
        screen.queryByText(/Value must be an integer/i),
      ).not.toBeInTheDocument()
    })
  })

  describe('Placeholder', () => {
    it('uses default placeholder when value is empty and no custom placeholder', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={undefined}
          editable={true}
        />,
      )
      expect(screen.getByPlaceholderText('no value')).toBeInTheDocument()
    })

    it('shows placeholder in read-only mode when value is empty', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={undefined}
          editable={false}
        />,
      )
      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  describe('Label handling', () => {
    it('uses quantity name as default label', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {name: 'temperature'})}
          value={25.5}
          editable={false}
        />,
      )
      expect(screen.getByText('Temperature')).toBeInTheDocument()
    })

    it('uses custom label if available', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {name: 'original_name'})}
          value={100}
          editable={false}
          label='Custom Label'
        />,
      )
      expect(screen.getByText('Custom Label')).toBeInTheDocument()
      expect(screen.queryByText('Original name')).not.toBeInTheDocument()
    })
  })

  describe('List values', () => {
    it('handles number array values', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {shape: [3]})}
          value={[1.1, 2.2, 3.3]}
          editable={false}
        />,
      )

      expect(screen.getByText('1.1')).toBeInTheDocument()
      expect(screen.getByText('2.2')).toBeInTheDocument()
      expect(screen.getByText('3.3')).toBeInTheDocument()
    })

    it('handles integer array values', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {shape: [3]})}
          value={[10, 20, 30]}
          editable={false}
        />,
      )

      expect(screen.getByText('10')).toBeInTheDocument()
      expect(screen.getByText('20')).toBeInTheDocument()
      expect(screen.getByText('30')).toBeInTheDocument()
    })

    it('renders number inputs in vertical layout by default', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {shape: [2]})}
          value={[1.5, 2.5]}
          editable={true}
        />,
      )

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('column')
    })

    it('applies horizontal layout when direction is horizontal', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {shape: [3]})}
          value={[1, 2, 3]}
          editable={true}
          direction='horizontal'
        />,
      )

      const list = screen.getByTestId('list-container')
      expect(getComputedStyle(list).flexDirection).toBe('row')
    })

    it('handles empty array', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {shape: [0]})}
          value={[]}
          editable={false}
        />,
      )

      expect(screen.queryByText('no value')).toBeInTheDocument()
    })

    it('handles null in array values', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {shape: [3]})}
          value={[1.5, null, 3.5]}
          editable={false}
        />,
      )

      expect(screen.getByText('1.5')).toBeInTheDocument()
      expect(screen.getByText('3.5')).toBeInTheDocument()
      expect(screen.getByText('no value')).toBeInTheDocument()
    })

    it('calls onChange with updated array when editing a list item', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float', {shape: [3]})}
          value={[1.1, 2.2, 3.3]}
          editable={true}
          onChange={onChange}
        />,
      )

      const inputs = screen.getAllByRole('textbox')
      expect(inputs).toHaveLength(3)

      await user.clear(inputs[1])
      await user.type(inputs[1], '4.4{enter}')

      expect(onChange).toHaveBeenCalledWith([1.1, 4.4, 3.3])
    })

    it('handles unit conversion in list items', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float', {
            shape: [2],
            unit: 'm',
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', defaultDisplayUnit: 'cm'},
              ],
            },
          })}
          value={[1, 2]}
          editable={false}
        />,
      )

      expect(screen.getByText('100')).toBeInTheDocument()
      expect(screen.getByText('200')).toBeInTheDocument()
    })

    it('validates constraints in list items', async () => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={createNumberQuantity('int', {
            shape: [2],
            m_annotations: {
              eln: [
                {component: 'NumberEditQuantity', minValue: 0, maxValue: 10},
              ],
            },
          })}
          value={[5, 8]}
          editable={true}
        />,
      )

      const inputs = screen.getAllByRole('textbox')

      await user.clear(inputs[1])
      await user.type(inputs[1], '15{enter}')

      expect(screen.getByText(/Value must be at most 10/i)).toBeInTheDocument()
    })
  })

  describe('Scientific notation', () => {
    it('displays scientific notation in read-only mode', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={6.022e23}
          editable={false}
        />,
      )
      expect(screen.getByText('6.022e+23')).toBeInTheDocument()
    })

    it('accepts scientific notation input in editable mode', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={1.0}
          editable={true}
          onChange={onChange}
        />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, '1.5e-10{enter}')

      expect(onChange).toHaveBeenCalledWith(1.5e-10)
    })
  })

  describe('Edge cases', () => {
    it('handles zero correctly', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={0}
          editable={false}
        />,
      )
      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('handles negative numbers', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={-273.15}
          editable={false}
        />,
      )
      expect(screen.getByText('-273.15')).toBeInTheDocument()
    })

    it('handles very precise float numbers', () => {
      render(
        <QuantityValue
          definition={createNumberQuantity('float')}
          value={3.141592653589793}
          editable={false}
        />,
      )
      expect(screen.getByText('3.141592653589793')).toBeInTheDocument()
    })
  })
})
