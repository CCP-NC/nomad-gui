import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {createContext, useContext, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Freeze} from './Freeze'

const ValueContext = createContext(0)

const consumerRender = vi.fn()

function Consumer() {
  consumerRender()
  const value = useContext(ValueContext)
  const [local, setLocal] = useState(0)
  return (
    <div>
      <div data-testid='context-value'>{value}</div>
      <div data-testid='local-value'>{local}</div>
      <button onClick={() => setLocal((current) => current + 1)}>
        increment local
      </button>
    </div>
  )
}

function Harness() {
  const [value, setValue] = useState(0)
  const [frozen, setFrozen] = useState(false)
  return (
    <ValueContext.Provider value={value}>
      <button onClick={() => setValue((current) => current + 1)}>
        increment context
      </button>
      <button onClick={() => setFrozen((current) => !current)}>
        toggle freeze
      </button>
      <Freeze freeze={frozen}>
        <Consumer />
      </Freeze>
    </ValueContext.Provider>
  )
}

describe('Freeze', () => {
  it('renders children normally while not frozen', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByTestId('context-value')).toHaveTextContent('0')
    await user.click(screen.getByText('increment context'))
    expect(screen.getByTestId('context-value')).toHaveTextContent('1')
  })

  it('keeps children mounted but hidden while frozen', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByTestId('context-value')).toBeVisible()
    await user.click(screen.getByText('toggle freeze'))

    // The children stay in the DOM, but React hides them with display:none.
    expect(screen.getByTestId('context-value')).toBeInTheDocument()
    expect(screen.getByTestId('context-value')).not.toBeVisible()
  })

  it('defers updates while frozen and flushes them on unfreeze', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByText('toggle freeze'))
    const rendersWhileFrozen = consumerRender.mock.calls.length

    // Context updates while frozen must not re-render the frozen children:
    // a re-render inside a frozen route subtree would resolve router hooks
    // against a route that is no longer matched.
    await user.click(screen.getByText('increment context'))
    await user.click(screen.getByText('increment context'))
    expect(consumerRender.mock.calls.length).toBe(rendersWhileFrozen)
    expect(screen.getByTestId('context-value')).toHaveTextContent('0')

    await user.click(screen.getByText('toggle freeze'))
    expect(screen.getByTestId('context-value')).toHaveTextContent('2')
    expect(screen.getByTestId('context-value')).toBeVisible()
  })

  it('preserves component state across a freeze cycle', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByText('increment local'))
    expect(screen.getByTestId('local-value')).toHaveTextContent('1')

    await user.click(screen.getByText('toggle freeze'))
    await user.click(screen.getByText('toggle freeze'))

    expect(screen.getByTestId('local-value')).toHaveTextContent('1')
  })
})
