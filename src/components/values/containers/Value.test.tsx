import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useEffect} from 'react'
import {vi} from 'vitest'

import PrimitiveProps from '../primitives/PrimitiveProps'
import Text from '../primitives/Text'
import useProps from '../utils/useProps'
import Value from './Value'

describe('Value', () => {
  it('renders non editable', () => {
    render(
      <Value value={'value'}>
        <Text />
      </Value>,
    )
    expect(screen.getByText('value')).toBeInTheDocument()
  })
  it('renders placeholder without value', () => {
    render(
      <Value placeholder='placeholder'>
        <Text />
      </Value>,
    )
    expect(screen.getByText('placeholder')).toBeInTheDocument()
  })
  it('renders not placeholder with value', () => {
    render(
      <Value value='value' placeholder='placeholder'>
        <Text />
      </Value>,
    )
    expect(screen.queryByText('placeholder')).not.toBeInTheDocument()
  })
  it('renders all control elements', () => {
    render(
      <Value label='Label' helperText='Helper text' error value='value'>
        <Text />
      </Value>,
    )

    expect(screen.getByText('value'))
    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('Helper text')).toHaveClass('Mui-error')
  })
  it('allows to change the value', async () => {
    const handleChange = vi.fn()
    render(
      <Value
        value='value'
        onChange={handleChange}
        editable
        placeholder='placeholder'
      >
        <Text />
      </Value>,
    )
    const input = screen.getByDisplayValue('value')
    await userEvent.type(input, '+')
    expect(handleChange).toHaveBeenCalledWith('value+')
  })
  it('it shows error from internal validation', async () => {
    function RaisesError(props: PrimitiveProps<string>) {
      const {onError, value} = useProps(props)
      useEffect(() => {
        onError('error')
      })
      return value
    }
    render(
      <Value label='Label' value='value'>
        <RaisesError />
      </Value>,
    )
    expect(screen.getByText('Label')).toHaveClass('Mui-error')
    expect(screen.getByText('error')).toHaveClass('Mui-error')
  })
})
