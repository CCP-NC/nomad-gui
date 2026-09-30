import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {PythonType, Quantity, quantityMDef} from '../../utils/metainfo'
import QuantityValue from './QuantityValue'

const defaultQuantity: Omit<Quantity, 'type'> = {
  m_def: quantityMDef,
  name: 'test_boolean',
  shape: [],
}

function pythonType(typeData: PythonType['type_data']): PythonType {
  return {type_kind: 'python', type_data: typeData}
}

const createBooleanQuantity = (
  overrides: Partial<Quantity> = {},
  variant?: 'radio' | 'checkbox',
) =>
  ({
    ...defaultQuantity,
    type: pythonType('bool'),
    m_annotations: {
      eln: [
        {
          component: 'BoolEditQuantity',
          props: variant ? {variant} : undefined,
          ...overrides.m_annotations?.eln?.[0],
        },
      ],
    },
    ...overrides,
  }) as Quantity

describe('QuantityValue with BoolEditQuantity', () => {
  describe('Read-only boolean display (Radio default)', () => {
    it('displays true value as text in read-only mode', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={true}
          editable={false}
        />,
      )
      expect(screen.getByText('true')).toBeInTheDocument()
    })

    it('displays false value as text in read-only mode', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={false}
          editable={false}
        />,
      )
      expect(screen.getByText('false')).toBeInTheDocument()
    })

    it('shows "no value" placeholder when value is undefined', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={undefined}
          editable={false}
        />,
      )
      expect(screen.getByText('no value')).toBeInTheDocument()
    })
  })

  describe('Read-only boolean display (Checkbox variant)', () => {
    it('displays true value as text in read-only mode', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={true}
          editable={false}
        />,
      )
      // Checkbox variant in read-only falls back to displaying the text 'true'/'false'
      expect(screen.getByText('true')).toBeInTheDocument()
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    })
  })

  describe('Editable boolean field (Yes/No split button - Default)', () => {
    it('renders as a Yes/No split button when editable is true', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={true}
          editable={true}
        />,
      )
      expect(screen.getByRole('button', {name: 'Yes'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'No'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Clear'})).toBeInTheDocument()
    })

    it('calls onChange when value is changed via the split button', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={true}
          editable={true}
          onChange={onChange}
        />,
      )

      await user.click(screen.getByRole('button', {name: 'No'}))

      expect(onChange).toHaveBeenCalledWith(false)
    })

    it('clears the value', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={true}
          editable={true}
          onChange={onChange}
        />,
      )

      await user.click(screen.getByRole('button', {name: 'Clear'}))

      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('shows Unset when the value is undefined', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity()}
          value={undefined}
          editable={true}
        />,
      )

      expect(screen.getByRole('button', {name: 'Not set'})).toBeDisabled()
    })
  })

  describe('Editable boolean field (Checkbox variant)', () => {
    it('renders as checkbox when editable is true', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={true}
          editable={true}
        />,
      )
      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).toBeInTheDocument()
      expect(checkbox).toBeChecked()
    })

    it('renders as unchecked checkbox when value is false', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={false}
          editable={true}
        />,
      )
      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).not.toBeChecked()
    })

    it('renders as partially checked checkbox when value is undefined', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={undefined}
          editable={true}
        />,
      )
      expect(
        screen.getByTestId('IndeterminateCheckBoxIcon'),
      ).toBeInTheDocument()
    })

    it('calls onChange when checkbox is toggled', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()

      render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={false}
          editable={true}
          onChange={onChange}
        />,
      )

      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox)

      expect(onChange).toHaveBeenCalledWith(true)
    })

    it('updates displayed editable value when value prop changes', () => {
      const {rerender} = render(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={false}
          editable={true}
        />,
      )
      let checkbox = screen.getByRole('checkbox')
      expect(checkbox).not.toBeChecked()

      rerender(
        <QuantityValue
          definition={createBooleanQuantity({}, 'checkbox')}
          value={true}
          editable={true}
        />,
      )
      checkbox = screen.getByRole('checkbox')
      expect(checkbox).toBeChecked()
    })
  })

  describe('Custom boolean labels', () => {
    const labelled = () =>
      createBooleanQuantity({
        m_annotations: {
          eln: [
            {
              component: 'BoolEditQuantity',
              boolean_labels: {true: 'Passed', false: 'Failed'},
            },
          ],
        },
      })

    it.each([
      [true, 'Passed'],
      [false, 'Failed'],
    ])('displays %s as its label without an error', (value, label) => {
      render(
        <QuantityValue
          definition={labelled()}
          value={value}
          editable={false}
        />,
      )
      expect(screen.getByText(label)).toBeInTheDocument()
      expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument()
    })

    it('shows no error when the value is undefined', () => {
      render(
        <QuantityValue
          definition={labelled()}
          value={undefined}
          editable={false}
        />,
      )
      expect(screen.getByText('no value')).toBeInTheDocument()
      expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument()
    })

    it('uses the labels for the edit buttons', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      render(
        <QuantityValue
          definition={labelled()}
          value={true}
          editable={true}
          onChange={onChange}
        />,
      )
      await user.click(screen.getByRole('button', {name: 'Failed'}))
      expect(onChange).toHaveBeenCalledWith(false)
      expect(screen.getByRole('button', {name: 'Passed'})).toBeInTheDocument()
    })
  })

  describe('Label handling', () => {
    it('uses quantity name as default label', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({name: 'test_bool_field'})}
          value={true}
          editable={true}
        />,
      )
      expect(screen.getByText('Test bool field')).toBeInTheDocument()
    })

    it('uses custom label if available', () => {
      render(
        <QuantityValue
          definition={createBooleanQuantity({name: 'quantity_name'})}
          value={false}
          editable={true}
          label='Custom Boolean Label'
        />,
      )
      expect(screen.getByText('Custom Boolean Label')).toBeInTheDocument()
    })
  })
})
