import {fireEvent, render, screen} from '@testing-library/react'
import {useEffect} from 'react'
import {vi} from 'vitest'

import {Item, Layout} from './Layout'
import {Text} from './TextItem'
import useLayoutProps from './useLayoutProps'

vi.mock('../editor/PlotEditor', () => ({
  default: () => <div>lazy plot editor</div>,
}))

describe('Layout', () => {
  it('renders a layout with TextItem', () => {
    render(<Layout layout={{type: 'text', content: 'test_content'}} />)
    expect(screen.getByText('test_content')).toBeInTheDocument()
  })

  it('renders an error boundary', () => {
    vi.spyOn(console, 'error').mockImplementation(() => null)
    render(
      <Layout
        layout={{type: 'wrong', content: 'test_content'} as unknown as Text}
      />,
    )
    expect(screen.getByText(/Unknown layout type/)).toBeInTheDocument()
    expect(screen.queryByText('test_content')).not.toBeInTheDocument()
  })

  it('allows to reset an error boundary', () => {
    vi.spyOn(console, 'error').mockImplementation(() => null)
    const {rerender} = render(
      <Layout
        layout={{type: 'wrong', content: 'test_content'} as unknown as Text}
      />,
    )
    expect(screen.getByText(/Unknown layout type/)).toBeInTheDocument()
    expect(screen.queryByText('test_content')).not.toBeInTheDocument()

    rerender(<Layout layout={{type: 'text', content: 'test_content'}} />)
    expect(screen.getByText(/Unknown layout type/)).toBeInTheDocument()
    expect(screen.queryByText('test_content')).not.toBeInTheDocument()

    fireEvent.click(screen.getByText(/Unknown layout type/))
    expect(screen.queryByText(/Unknown layout type/)).not.toBeInTheDocument()
    expect(screen.getByText('test_content')).toBeInTheDocument()
  })

  it('shows a fallback while a code-split visualization resolves', async () => {
    render(<Layout layout={{type: 'plot'} as unknown as Text} />)

    expect(screen.getByLabelText('Loading visualization')).toBeInTheDocument()
    expect(await screen.findByText('lazy plot editor')).toBeInTheDocument()
  })

  describe('Item registerHeaderAction', () => {
    function HeaderActionInjector({action}: {action: React.ReactNode}) {
      const {registerHeaderAction} = useLayoutProps()
      useEffect(() => {
        registerHeaderAction?.(action)
      }, [registerHeaderAction, action])
      return null
    }

    it('lets a child inject an action into its card header', () => {
      render(
        <Item layout={{type: 'text', title: 'Data'} as Text} loading={false}>
          <HeaderActionInjector action={<button>my-action</button>} />
        </Item>,
      )

      expect(screen.getByText('Data')).toBeInTheDocument()
      expect(
        screen.getByRole('button', {name: 'my-action'}),
      ).toBeInTheDocument()
    })

    it('does not render a header action when none is registered', () => {
      render(
        <Item layout={{type: 'text', title: 'Data'} as Text} loading={false}>
          <span>child</span>
        </Item>,
      )

      expect(screen.getByText('Data')).toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })
})
