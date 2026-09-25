import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {mockCanHover, polyfillPointerEvent} from '../../../utils/test.helper'
import CopyToClipboardAction from '../actions/CopyToClipboardAction'
import List from '../containers/List'
import Matrix from '../containers/Matrix'
import Value from '../containers/Value'
import Id from '../primitives/Id'
import Link from '../primitives/Link'
import Numeral from '../primitives/Numeral'
import Text from '../primitives/Text'
import DisplayString from './DisplayString'

vi.mock('react-virtualized-auto-sizer', () => ({
  default: ({
    children,
  }: {
    children: ({height, width}: {height: number; width: number}) => void
  }) => children({height: 100, width: 100}),
}))

const originalMatchMedia = window.matchMedia
let writeText: ReturnType<typeof vi.fn>

beforeAll(() => {
  polyfillPointerEvent()
})

beforeEach(() => {
  writeText = vi.fn().mockImplementation(() => Promise.resolve())
  Object.assign(window.navigator, {clipboard: {writeText}})
})

afterEach(() => {
  window.matchMedia = originalMatchMedia
  vi.useRealTimers()
})

describe('on devices that can hover', () => {
  beforeEach(() => {
    mockCanHover(true)
  })

  it('copies on click and shows a tooltip', async () => {
    render(<DisplayString copyValue='full value'>value</DisplayString>)
    const text = screen.getByText('value')

    await userEvent.hover(text)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Click to copy',
    )

    fireEvent.click(text)
    expect(writeText).toHaveBeenCalledWith('full value')
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Copied!')
  })

  it('does not copy when a click ends a text selection', () => {
    render(<DisplayString copyValue='value'>value</DisplayString>)
    const text = screen.getByText('value')
    const range = document.createRange()
    range.selectNodeContents(text)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)

    fireEvent.click(text)
    expect(writeText).not.toHaveBeenCalled()
    window.getSelection()?.removeAllRanges()
  })

  it('does not copy without a copy value', () => {
    render(<DisplayString>value</DisplayString>)
    fireEvent.click(screen.getByText('value'))
    expect(writeText).not.toHaveBeenCalled()
  })

  it('copies the full value of an abbreviated id', () => {
    render(<Id value='abcdefghijklmnop' abbreviated copyable />)
    fireEvent.click(screen.getByText('abcdefgh'))
    expect(writeText).toHaveBeenCalledWith('abcdefghijklmnop')
  })

  it('does not copy text in edit mode', () => {
    render(<Text value='value' editable edit copyable />)
    fireEvent.click(screen.getByRole('textbox'))
    expect(writeText).not.toHaveBeenCalled()
  })

  it('copies the displayed number without its unit', () => {
    render(
      <Value>
        <Numeral value={1500} unit='m' displayUnit='km' copyable />
      </Value>,
    )
    fireEvent.click(screen.getByText('1.5'))
    expect(writeText).toHaveBeenCalledWith('1.5')
  })

  it('shows a copy action for links, as clicks navigate', () => {
    render(<Link value='https://nomad-lab.eu' copyable />)
    const link = screen.getByRole('link')
    // jsdom cannot navigate
    link.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(link)
    expect(writeText).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button'))
    expect(writeText).toHaveBeenCalledWith('https://nomad-lab.eu')
  })

  it('copies single list items and the whole list', () => {
    render(
      <List
        label='items'
        value={['a', 'b']}
        renderValue={() => <Text copyable />}
        containerActions={<CopyToClipboardAction />}
      />,
    )
    act(() => fireEvent.mouseOver(screen.getByText('items')))
    expect(screen.getAllByRole('button')).toHaveLength(1)
    fireEvent.click(screen.getByText('b'))
    expect(writeText).toHaveBeenLastCalledWith('b')
    fireEvent.click(screen.getByRole('button'))
    expect(writeText).toHaveBeenLastCalledWith('["a","b"]')
  })

  it('shows the action to copy the whole list only on hover', () => {
    render(
      <List
        label='items'
        value={['a', 'b']}
        renderValue={() => <Text copyable />}
        containerActions={<CopyToClipboardAction />}
      />,
    )
    // Hidden elements are not accessible by role
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    act(() => fireEvent.mouseOver(screen.getByText('b')))
    expect(screen.getByRole('button')).toBeVisible()
    act(() => fireEvent.mouseOut(screen.getByText('b')))
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('copies single matrix cells and the whole matrix', () => {
    render(
      <Matrix
        label='matrix'
        value={[
          [1, 2],
          [3, 4],
        ]}
        renderValue={() => <Numeral copyable />}
        containerActions={<CopyToClipboardAction />}
      />,
    )
    fireEvent.click(screen.getByText('3'))
    expect(writeText).toHaveBeenLastCalledWith('3')
    act(() => fireEvent.mouseOver(screen.getByText('matrix')))
    fireEvent.click(screen.getByRole('button'))
    expect(writeText).toHaveBeenLastCalledWith('[[1,2],[3,4]]')
  })
})

describe('on touch devices', () => {
  beforeEach(() => {
    mockCanHover(false)
  })

  it('copies on long press and confirms with a tooltip', async () => {
    vi.useFakeTimers()
    render(<DisplayString copyValue='value'>value</DisplayString>)
    const text = screen.getByText('value')

    fireEvent.click(text)
    expect(writeText).not.toHaveBeenCalled()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    fireEvent.pointerDown(text, {pointerType: 'touch'})
    await act(async () => {
      vi.advanceTimersByTime(500)
    })
    expect(writeText).toHaveBeenCalledWith('value')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Copied!')

    fireEvent.pointerUp(text, {pointerType: 'touch'})
    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    vi.useRealTimers()
    await waitFor(() =>
      expect(screen.queryByText('Copied!')).not.toBeInTheDocument(),
    )
  })

  it('shows no confirmation for a failed copy', async () => {
    vi.useFakeTimers()
    writeText.mockImplementation(() => Promise.reject(new Error('denied')))
    render(<DisplayString copyValue='value'>value</DisplayString>)
    fireEvent.pointerDown(screen.getByText('value'), {pointerType: 'touch'})
    await act(async () => {
      vi.advanceTimersByTime(500)
    })
    expect(writeText).toHaveBeenCalledWith('value')
    expect(screen.queryByText('Copied!')).not.toBeInTheDocument()
  })
})

describe('CopyToClipboardAction', () => {
  it.each([
    [0, '0'],
    [false, 'false'],
    [['a', 1], '["a",1]'],
    [{a: 1}, '{"a":1}'],
  ])('copies %s as %s', (value, expected) => {
    render(
      <Value value={value}>
        <CopyToClipboardAction />
      </Value>,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(writeText).toHaveBeenCalledWith(expected)
  })
})
