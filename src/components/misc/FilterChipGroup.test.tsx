import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {render} from '../../utils/test.helper'
import {FilterChip, FilterChipGroup} from './FilterChipGroup'

describe('FilterChipGroup', () => {
  it('renders a chip per child and marks the active one selected', () => {
    render(
      <FilterChipGroup value='a' onChange={vi.fn()}>
        <FilterChip value='a' label='Alpha' />
        <FilterChip value='b' label='Beta' />
      </FilterChipGroup>,
    )
    expect(screen.getByRole('button', {name: 'Alpha'})).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Beta'})).toBeInTheDocument()
  })

  it('reports the clicked chip value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <FilterChipGroup value='a' onChange={onChange}>
        <FilterChip value='a' label='Alpha' />
        <FilterChip value='b' label='Beta' />
      </FilterChipGroup>,
    )

    await user.click(screen.getByRole('button', {name: 'Beta'}))
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('reports the same value again when clicking the active chip', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <FilterChipGroup value='a' onChange={onChange}>
        <FilterChip value='a' label='Alpha' />
        <FilterChip value='b' label='Beta' />
      </FilterChipGroup>,
    )

    await user.click(screen.getByRole('button', {name: 'Alpha'}))
    expect(onChange).toHaveBeenCalledWith('a')
  })

  it('throws when a FilterChip is rendered outside a FilterChipGroup', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<FilterChip value='a' label='Alpha' />)).toThrow(
      'FilterChip must be rendered within a FilterChipGroup',
    )
    consoleError.mockRestore()
  })
})
