import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'edit_slider',
  shape: [],
}

function pythonType(typeData: PythonType['type_data']): PythonType {
  return {type_kind: 'python', type_data: typeData}
}

const createSliderQuantity = (
  eln: Record<string, unknown> = {},
): Quantity => ({
  ...defaultQuantity,
  type: pythonType('float'),
  m_annotations: {
    eln: [
      {
        component: 'SliderEditQuantity',
        minValue: 0,
        maxValue: 10,
        ...eln,
      },
    ],
  },
})

describe('QuantityValue with SliderEditQuantity', () => {
  it('renders a slider when editable', () => {
    render(
      <QuantityValue
        definition={createSliderQuantity()}
        value={5}
        editable={true}
      />,
    )

    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()
    expect(slider).toHaveAttribute('aria-valuenow', '5')
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '10')
  })

  it('disables the slider in read-only mode', () => {
    render(
      <QuantityValue
        definition={createSliderQuantity()}
        value={5}
        editable={false}
      />,
    )

    const slider = screen.getByRole('slider')
    expect(slider).toBeDisabled()
  })

  it('respects minValue/maxValue from the eln annotation', () => {
    render(
      <QuantityValue
        definition={createSliderQuantity({minValue: -50, maxValue: 50})}
        value={0}
        editable={true}
      />,
    )

    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuemin', '-50')
    expect(slider).toHaveAttribute('aria-valuemax', '50')
  })
})
