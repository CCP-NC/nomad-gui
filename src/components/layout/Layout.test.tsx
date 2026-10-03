import {fireEvent, render, screen} from '@testing-library/react'
import {useEffect} from 'react'
import {vi} from 'vitest'

import {Container} from './ContainerItem'
import {Item, LAYOUT_BREAKPOINTS, Layout} from './Layout'
import {Text} from './TextItem'
import useLayoutProps from './useLayoutProps'

vi.mock('../editor/PlotEditor', () => ({
  default: () => <div>lazy plot editor</div>,
}))

/**
 * The CSS rules of the given kind (`@container` or `@media`) targeting an
 * element. jsdom never applies these, but it does parse them into the CSSOM,
 * so the emitted CSS can still be asserted on directly.
 */
function atRulesFor(element: HTMLElement, atRule: '@container' | '@media') {
  const emotionClass = Array.from(element.classList).find((name) =>
    name.startsWith('css-'),
  )
  return Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules ?? []))
    .map((rule) => rule.cssText)
    .filter(
      (css) => css.startsWith(atRule) && css.includes(`.${emotionClass} `),
    )
}

const gridItemOf = (text: string) =>
  screen.getByText(text).closest<HTMLElement>('.MuiGrid-root')!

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

  describe('container sizing', () => {
    const layout: Container = {
      type: 'container',
      children: [
        {
          type: 'container',
          title: 'Half',
          md: 6,
          xl: 3,
          children: [{type: 'text', content: 'nested'}],
        },
        {type: 'text', content: 'full'},
      ],
    }

    it('establishes a single query container at the root', () => {
      render(<Layout layout={layout} />)

      const containers = screen.getAllByTestId('layout-container')
      expect(containers).toHaveLength(1)
      expect(containers[0]).toHaveStyle({
        containerType: 'inline-size',
        containerName: 'entry-layout',
      })
    })

    it('sizes items with container queries instead of media queries', () => {
      render(<Layout layout={layout} />)

      const item = gridItemOf('Half')
      const rules = atRulesFor(item, '@container')
      expect(rules).toHaveLength(2)
      expect(rules[0]).toMatch(
        new RegExp(
          `^@container entry-layout \\(min-width: ?${LAYOUT_BREAKPOINTS.md}px\\)`,
        ),
      )
      expect(rules[0]).toContain('calc(100% * 6 / var(--Grid-parent-columns)')
      expect(rules[1]).toMatch(
        new RegExp(
          `^@container entry-layout \\(min-width: ?${LAYOUT_BREAKPOINTS.xl}px\\)`,
        ),
      )
      expect(rules[1]).toContain('calc(100% * 3 / var(--Grid-parent-columns)')
      expect(atRulesFor(item, '@media')).toHaveLength(0)
    })

    it('emits no breakpoint rules for items without breakpoints', () => {
      render(<Layout layout={layout} />)

      const item = gridItemOf('full')
      expect(atRulesFor(item, '@container')).toHaveLength(0)
      expect(atRulesFor(item, '@media')).toHaveLength(0)
    })
  })
})
