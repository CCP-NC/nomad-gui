import {LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDateFns} from '@mui/x-date-pickers/AdapterDateFnsV3'
import {render, screen} from '@testing-library/react'
import dayjs from 'dayjs'
import {PropsWithChildren} from 'react'
import {describe, expect, it} from 'vitest'

import {CustomType, EnumType, PythonType, Quantity} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

describe('QuantityValue', () => {
  const defaultQuantity: Omit<Quantity, 'type'> = {
    m_def: 'Quantity',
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

  it.each([
    [
      'type string',
      {
        ...defaultQuantity,
        type: pythonType('str'),
      },
      'test',
      'test',
    ],
    [
      'type float',
      {
        ...defaultQuantity,
        type: pythonType('float'),
      },
      1.87,
      '1.87',
    ],
    [
      'type int',
      {
        ...defaultQuantity,
        type: pythonType('int'),
      },
      42,
      '42',
    ],
    [
      'type int with annotations',
      {
        ...defaultQuantity,
        type: pythonType('int'),
        m_annotations: {
          eln: {
            component: 'NumberEditQuantity',
            minValue: 0,
            maxValue: 10,
          },
        },
      },
      22,
      '22',
    ],
    [
      'type bool',
      {
        ...defaultQuantity,
        type: pythonType('bool'),
      },
      true,
      'true',
    ],
    [
      'type datetime',
      {
        ...defaultQuantity,
        type: {
          type_kind: 'custom',
          type_data: 'nomad.metainfo.data_type.Datetime',
        } as CustomType,
      },
      '2021-01-01T10:00:00Z',
      dayjs('2021-01-01T10:00:00Z').format('DD/MM/YYYY hh:mm A'),
    ],
  ])(
    'renders quantity with %s',
    (description, quantity: Quantity, value, expected) => {
      render(
        <QuantityValue quantityDef={quantity} value={value} />,
        renderOptions,
      )
      expect(screen.getByText(expected)).toBeInTheDocument()
    },
  )
  it('renders AuthorEditQuantity with manual entry', () => {
    const authorQuantity: Quantity = {
      ...defaultQuantity,
      type: {type_kind: 'Author', type_data: 'Author'},
      m_annotations: {
        eln: {
          component: 'AuthorEditQuantity',
        },
      },
    }
    const authorValue = {
      first_name: 'Test',
      last_name: 'Tester',
      email: 'test.tester@example.com',
      affiliation: 'Test University',
    }
    render(
      <QuantityValue quantityDef={authorQuantity} value={authorValue} />,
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
        eln: {
          component: 'AuthorEditQuantity',
        },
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
      <QuantityValue quantityDef={quantity} value={authorValue} />,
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
        eln: {
          component: 'AutocompleteEditQuantity',
        },
      },
    }
    const value = 'option2'
    render(
      <QuantityValue quantityDef={autocompleteQuantity} value={value} />,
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
        eln: {
          component: 'AutocompleteEditQuantity',
        },
      },
    }
    render(
      <QuantityValue quantityDef={quantity} value={undefined} />,
      renderOptions,
    )
    expect(screen.getByText('no value')).toBeInTheDocument()
  })
})
