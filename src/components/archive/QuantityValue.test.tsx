import {LocalizationProvider} from '@mui/x-date-pickers'
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs'
import {render, screen} from '@testing-library/react'
import {PropsWithChildren} from 'react'

import {CustomType, PythonType, Quantity} from '../../utils/metainfo'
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
      <LocalizationProvider dateAdapter={AdapterDayjs}>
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
    //[
    //  'type bool',
    //  {
    //    ...defaultQuantity,
    //    type: pythonType('bool'),
    //  },
    //  true,
    //  'true',
    //],
    [
      'type datetime',
      {
        ...defaultQuantity,
        type: {
          type_kind: 'custom',
          type_data: 'nomad.metainfo.data_type.Datetime',
        } as CustomType,
      },
      '2021-01-01T00:00:00Z',
      '01/01/2021 01:00 AM',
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
})
