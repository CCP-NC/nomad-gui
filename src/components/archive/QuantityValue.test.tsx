import {LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFnsV3'
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import dayjs from 'dayjs'
import {PropsWithChildren} from 'react'
import {describe, expect, it} from 'vitest'

import {
  CustomType,
  EnumType,
  PythonType,
  Quantity,
  quantityMDef,
} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

describe('QuantityValue', () => {
  const defaultQuantity: Omit<Quantity, 'type'> = {
    m_def: quantityMDef,
    name: 'test_quantity',
    shape: [],
  }

  function pythonType(typeData: PythonType['type_data']): PythonType {
    return {type_kind: 'python', type_data: typeData}
  }

  const renderOptions = {
    wrapper: ({children}: PropsWithChildren) => (
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        {children}
      </LocalizationProvider>
    ),
  }

  describe('float', () => {
    it.each([
      ['Quantity argument', {required: true}],
      ['Quantity more', {more: {label: 'Test quantity', required: true}}],
      ['a_eln annotation', {m_annotations: {eln: [{required: true}]}}],
    ])(
      'marks editable required quantities (%s)',
      (_source, definitionProps) => {
        render(
          <QuantityValue
            definition={{
              ...defaultQuantity,
              ...definitionProps,
              type: pythonType('float'),
            }}
            value={1.87}
            editable
          />,
          renderOptions,
        )

        expect(screen.getByText('REQUIRED')).toBeInTheDocument()
      },
    )

    it('renders all active quantity tags', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            more: {label: 'Test quantity', recommended: true},
            m_annotations: {eln: [{required: true}]},
          }}
          value={1.87}
          editable
        />,
        renderOptions,
      )

      expect(screen.getByText('REQUIRED')).toBeInTheDocument()
      expect(screen.getByText('RECOMMENDED')).toBeInTheDocument()
    })

    it.each([
      ['valid', 1.87, undefined, '1.87'],
      ['null', null, undefined, 'no value'],
      ['undefined', undefined, undefined, 'no value'],
      ['zero', 0, undefined, '0'],
      ['valid with unit', 1.87, 'm', '1.87'],
      ['null with unit', null, 'm', 'no value'],
      ['undefined with unit', undefined, 'm', 'no value'],
      ['zero with unit', 0, 'm', '0'],
    ])('renders %s', (description, value, unit, expectedValue) => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            unit: unit,
          }}
          value={value}
        />,
        renderOptions,
      )
      expect(screen.getByText(expectedValue)).toBeInTheDocument()
      if (unit) {
        expect(screen.getByDisplayValue(unit)).toBeInTheDocument()
      }
    })
    it.each([
      ['without unit', undefined],
      ['with unit', 'm'],
    ])('validates %s', async (description, unit) => {
      const user = userEvent.setup()
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            unit: unit,
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                  minValue: 0,
                  maxValue: 10,
                },
              ],
            },
          }}
          value={5}
          editable
        />,
        renderOptions,
      )

      // Initial value should be displayed
      const input = screen.getByDisplayValue('5')
      expect(input).toBeInTheDocument()

      // Change value to be above max
      await user.clear(input)
      await user.type(input, '15{enter}')

      // Error message should be shown
      expect(screen.getByText(/Value must be at most 10/i)).toBeInTheDocument()

      // Correct the value to be within bounds
      await user.clear(input)
      await user.type(input, '7{enter}')

      // Error message should disappear
      await waitFor(() => {
        expect(
          screen.queryByText(/Value must be at most 10/i),
        ).not.toBeInTheDocument()
      })
    })
    it('non-editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={1.87}
        />,
        renderOptions,
      )
      expect(screen.getByText('1.87')).toBeInTheDocument()
    })
    it('editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={1.87}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('1.87')).toBeInTheDocument()
    })
    it('editable with unit and annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={1.87}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('1.87')).toBeInTheDocument()
      expect(screen.getByDisplayValue('m')).toBeInTheDocument()
    })
    it('editable with unit, display unit and annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('float'),
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                  defaultDisplayUnit: 'cm',
                },
              ],
            },
          }}
          value={1.87}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('187')).toBeInTheDocument()
      expect(screen.getByDisplayValue('cm')).toBeInTheDocument()
    })
  })

  describe('int', () => {
    it.each([
      ['valid', 187, undefined, '187'],
      ['null', null, undefined, 'no value'],
      ['undefined', undefined, undefined, 'no value'],
      ['zero', 0, undefined, '0'],
      ['valid with unit', 187, 'm', '187'],
      ['null with unit', null, 'm', 'no value'],
      ['undefined with unit', undefined, undefined, 'no value'],
      ['zero with unit', 0, 'm', '0'],
    ])('%s', (description, value, unit, expectedValue) => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('int'),
            unit: unit,
          }}
          value={value}
        />,
        renderOptions,
      )
      expect(screen.getByText(expectedValue)).toBeInTheDocument()
      if (unit) {
        expect(screen.getByDisplayValue(unit)).toBeInTheDocument()
      }
    })
    it('non-editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('int'),
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={187}
        />,
        renderOptions,
      )
      expect(screen.getByText('187')).toBeInTheDocument()
    })
    it('editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('int'),
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={187}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('187')).toBeInTheDocument()
    })
    it('editable with unit and annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('int'),
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                },
              ],
            },
          }}
          value={187}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('187')).toBeInTheDocument()
      expect(screen.getByDisplayValue('m')).toBeInTheDocument()
    })
    it('editable with unit, displayUnit and annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('int'),
            unit: 'm',
            m_annotations: {
              eln: [
                {
                  component: 'NumberEditQuantity',
                  defaultDisplayUnit: 'cm',
                },
              ],
            },
          }}
          value={187}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('18700')).toBeInTheDocument()
      expect(screen.getByDisplayValue('cm')).toBeInTheDocument()
    })
  })

  describe('string', () => {
    it.each([
      ['regular', 'Foo', 'Foo'],
      ['null', null, 'no value'],
      ['undefined', undefined, 'no value'],
    ])('%s', (description, value, expected) => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('str'),
          }}
          value={value}
        />,
        renderOptions,
      )
      expect(screen.getByText(expected)).toBeInTheDocument()
    })
    it('non-editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('str'),
            m_annotations: {
              eln: [
                {
                  component: 'StringEditQuantity',
                },
              ],
            },
          }}
          value='Foo'
        />,
        renderOptions,
      )
      expect(screen.getByText('Foo')).toBeInTheDocument()
    })
    it('editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('str'),
            m_annotations: {
              eln: [
                {
                  component: 'StringEditQuantity',
                },
              ],
            },
          }}
          value='Foo'
          editable
        />,
        renderOptions,
      )
      expect(screen.getByDisplayValue('Foo')).toBeInTheDocument()
    })
  })

  describe('bool', () => {
    it('plain', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('bool'),
          }}
          value={true}
        />,
        renderOptions,
      )
      expect(screen.getByText('true')).toBeInTheDocument()
    })
    it('non-editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('bool'),
            m_annotations: {
              eln: [
                {
                  component: 'BoolEditQuantity',
                },
              ],
            },
          }}
          value={true}
        />,
        renderOptions,
      )
      expect(screen.getByText('true')).toBeInTheDocument()
    })
    it('editable with annotation', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: pythonType('bool'),
            m_annotations: {
              eln: [
                {
                  component: 'BoolEditQuantity',
                },
              ],
            },
          }}
          value={true}
          editable
        />,
        renderOptions,
      )
      expect(screen.getByRole('button', {name: 'Yes'})).toBeInTheDocument()
    })
  })

  describe('datetime', () => {
    it('plain', () => {
      render(
        <QuantityValue
          definition={{
            ...defaultQuantity,
            type: {
              type_kind: 'custom',
              type_data: 'nomad.metainfo.data_type.Datetime',
            } as CustomType,
          }}
          value='2021-01-01T10:00:00Z'
        />,
        renderOptions,
      )
      expect(
        screen.getByText(
          dayjs('2021-01-01T10:00:00Z').format('DD/MM/YYYY hh:mm A'),
        ),
      ).toBeInTheDocument()
    })
  })

  it('renders AuthorEditQuantity with manual entry', () => {
    const authorQuantity: Quantity = {
      ...defaultQuantity,
      type: {type_kind: 'Author', type_data: 'Author'},
      m_annotations: {
        eln: [
          {
            component: 'AuthorEditQuantity',
          },
        ],
      },
    }
    const authorValue = {
      first_name: 'Test',
      last_name: 'Tester',
      email: 'test.tester@example.com',
      affiliation: 'Test University',
    }
    render(
      <QuantityValue definition={authorQuantity} value={authorValue} />,
      renderOptions,
    )
    expect(screen.getByText('Test')).toBeInTheDocument()
    expect(screen.getByText('Tester')).toBeInTheDocument()
    expect(screen.getByText('test.tester@example.com')).toBeInTheDocument()
    expect(screen.getByText('Test University')).toBeInTheDocument()
  })
  it('renders author edit quantity in User layout (no manual fields)', () => {
    const quantity: Quantity = {
      ...defaultQuantity,
      type: {type_kind: 'User', type_data: 'User'},
      m_annotations: {
        eln: [
          {
            component: 'AuthorEditQuantity',
          },
        ],
      },
    }
    const authorValue = {
      first_name: 'Test',
      last_name: 'Tester',
      email: 'test@example.com',
      affiliation: 'Test Institute',
      affiliation_address: 'Test St',
    }
    render(
      <QuantityValue definition={quantity} value={authorValue} />,
      renderOptions,
    )
    expect(screen.queryByText('First name')).toBeNull()
    expect(screen.queryByText('Last name')).toBeNull()
    expect(screen.queryByText('Affiliation')).toBeNull()
    expect(screen.queryByText('Email')).toBeNull()
    expect(screen.queryByText('Address')).toBeNull()
  })
  it('renders AutocompleteEditQuantity with enum value', () => {
    const autocompleteQuantity: Quantity = {
      ...defaultQuantity,
      type: {type_kind: 'enum', type_data: ['option1', 'option2', 'option3']},
      m_annotations: {
        eln: [
          {
            component: 'AutocompleteEditQuantity',
          },
        ],
      },
    }
    const value = 'option2'
    render(
      <QuantityValue definition={autocompleteQuantity} value={value} />,
      renderOptions,
    )
    expect(screen.getByText('option2')).toBeInTheDocument()
  })
  it('renders autocomplete edit quantity with no options gracefully', () => {
    const quantity: Quantity = {
      ...defaultQuantity,
      type: {
        type_kind: 'enum',
        type_data: [],
      } as EnumType,
      m_annotations: {
        eln: [
          {
            component: 'AutocompleteEditQuantity',
          },
        ],
      },
    }
    render(
      <QuantityValue definition={quantity} value={undefined} />,
      renderOptions,
    )
    expect(screen.getByText('no value')).toBeInTheDocument()
  })
})
