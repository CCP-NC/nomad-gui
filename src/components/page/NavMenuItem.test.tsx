import {fireEvent, render, screen} from '@testing-library/react'
import {act} from 'react-dom/test-utils'
import {vi} from 'vitest'
import NavMenuItem from './NavMenuItem'

it('renders', () => {
  render(<NavMenuItem label='hello'>content</NavMenuItem>)
  expect(screen.getByRole('button')).toBeInTheDocument()
  expect(screen.getByText('hello')).toBeInTheDocument()
  expect(screen.queryByTestId('toggle')).not.toBeInTheDocument()
  expect(screen.queryByText('content')).not.toBeInTheDocument()
})

it('renders with expandable', () => {
  render(
    <NavMenuItem label='hello' expandable>
      content
    </NavMenuItem>,
  )
  expect(screen.getByTestId('toggle')).toBeInTheDocument()
  expect(screen.getByText('content')).not.toBeVisible()
})

it('renders expanded', () => {
  render(
    <NavMenuItem label='hello' expandable expanded>
      content
    </NavMenuItem>,
  )
  expect(screen.getByText('content')).toBeVisible()
})

it('renders select', () => {
  render(<NavMenuItem label='hello' selected />)
  const button = screen.getByRole('button')
  expect(window.getComputedStyle(button).backgroundColor).not.toBe(
    'transparent',
  )
})

it('calls onSelected', async () => {
  const handleSelect = vi.fn()
  render(<NavMenuItem label='hello' onSelect={handleSelect} />)
  const button = screen.getByRole('button')
  await act(() => fireEvent.click(button))
  expect(handleSelect).toBeCalled()
})

it('calls onToggle', async () => {
  const handleToggle = vi.fn()
  render(<NavMenuItem label='hello' expandable onToggle={handleToggle} />)
  const button = screen.getByTestId('toggle')
  await act(() => fireEvent.click(button))
  expect(handleToggle).toBeCalled()
})
