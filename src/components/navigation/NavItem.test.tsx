import {act, fireEvent, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import NavItem from './NavItem'

it('renders', () => {
  render(
    <NavItem label='hello' icon='icon'>
      content
    </NavItem>,
  )
  expect(screen.getByRole('button')).toBeInTheDocument()
  expect(screen.getByText('hello')).toBeInTheDocument()
  expect(screen.queryByTestId('toggle')).not.toBeInTheDocument()
  expect(screen.queryByText('content')).not.toBeInTheDocument()
})

it('renders with expandable', () => {
  const handleToggle = vi.fn()
  render(
    <NavItem label='hello' expandable onToggle={handleToggle}>
      content
    </NavItem>,
  )
  expect(screen.getByTestId('toggle')).toBeInTheDocument()
  expect(screen.getByText('content')).not.toBeVisible()
})

it('renders expanded', () => {
  render(
    <NavItem label='hello' expandable expanded>
      content
    </NavItem>,
  )
  expect(screen.getByText('content')).toBeVisible()
})

it('renders select', () => {
  render(<NavItem label='hello' selected />)
  const button = screen.getByRole('button')
  expect(window.getComputedStyle(button).backgroundColor).not.toBe(
    'transparent',
  )
})

it('calls onSelected', async () => {
  const handleSelect = vi.fn()
  render(<NavItem label='hello' onSelect={handleSelect} />)
  const button = screen.getByRole('button')
  act(() => fireEvent.click(button))
  expect(handleSelect).toHaveBeenCalled()
})

it('calls onToggle', async () => {
  const handleToggle = vi.fn()
  render(<NavItem label='hello' expandable onToggle={handleToggle} />)
  const button = screen.getByTestId('toggle')
  act(() => fireEvent.click(button))
  expect(handleToggle).toHaveBeenCalled()
})

it('makes a wide subsection toggle named and keyboard reachable', async () => {
  const handleToggle = vi.fn()
  render(
    <NavItem
      label='Steps'
      variant='wide'
      expandable
      onSelect={vi.fn()}
      onToggle={handleToggle}
      actions={<button>View subsection schema</button>}
    />,
  )
  const toggle = screen.getByRole('button', {name: 'Expand Steps'})
  await userEvent.tab()
  const subsection = screen.getByRole('button', {name: 'Steps'})
  expect(subsection).toHaveFocus()
  expect(subsection).toHaveClass('Mui-focusVisible')
  await userEvent.tab()
  expect(toggle).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(handleToggle).toHaveBeenCalledTimes(1)
})
