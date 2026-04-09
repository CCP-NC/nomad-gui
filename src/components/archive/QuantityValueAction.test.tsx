import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'trigger_workflow',
  shape: [],
}

function pythonType(typeData: PythonType['type_data']): PythonType {
  return {type_kind: 'python', type_data: typeData}
}

const createActionQuantity = (overrides: Partial<Quantity> = {}) =>
  ({
    ...defaultQuantity,
    type: pythonType('bool'),
    m_annotations: {
      eln: [
        {
          component: 'ActionEditQuantity',
          description: 'Trigger server side workflow',
          ...overrides.m_annotations?.eln?.[0],
        },
      ],
    },
    ...overrides,
  }) as Quantity

describe('QuantityValue with ActionEditQuantity', () => {
  it('renders a button with the quantity label', () => {
    render(
      <QuantityValue
        definition={createActionQuantity()}
        value={false}
        editable={true}
      />,
    )
    expect(screen.getByRole('button', {name: 'Run Action'})).toBeInTheDocument()
  })

  it('uses the ELN label as action button text when provided', () => {
    render(
      <QuantityValue
        definition={createActionQuantity({
          m_annotations: {
            eln: [
              {
                component: 'ActionEditQuantity',
                label: 'Get Action Status',
              },
            ],
          },
        })}
        value={false}
        editable={true}
      />,
    )
    expect(
      screen.getByRole('button', {name: 'Get Action Status'}),
    ).toBeInTheDocument()
  })

  it('calls onChange with true when clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <QuantityValue
        definition={createActionQuantity()}
        value={false}
        editable={true}
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', {name: 'Run Action'}))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('is disabled when value is already true', () => {
    render(
      <QuantityValue
        definition={createActionQuantity()}
        value={true}
        editable={true}
      />,
    )
    expect(screen.getByRole('button', {name: 'Run Action'})).toBeDisabled()
  })

  it('is disabled when quantity is not editable', () => {
    render(
      <QuantityValue
        definition={createActionQuantity()}
        value={false}
        editable={false}
      />,
    )
    expect(screen.getByRole('button', {name: 'Run Action'})).toBeDisabled()
  })
})
