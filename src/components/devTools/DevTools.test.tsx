import {act, renderHook, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {createMatchMedia} from '../../utils/testUtils'
import DevTools from './DevTools'
import DevToolsJsonViewer from './DevToolsJsonViewer'
import DevToolsTab from './DevToolsTab'
import useDevTools, {useDevToolsData} from './useDevTools'

export async function renderDevTools({
  open = true,
  tools,
  tabs = [],
  activeToolKey,
  enabled = true,
}: {
  open?: boolean
  tools?: React.ReactNode
  tabs?: {toolKey: string; content: React.ReactNode}[]
  activeToolKey?: string
  enabled?: boolean
}) {
  const {result, ...rest} = renderHook(() => useDevTools(), {
    wrapper: ({children, ...props}) => (
      <DevTools enabled={enabled} {...props}>
        {tools}
        {children}
      </DevTools>
    ),
  })
  if (open) {
    act(() => result.current.handleOpenClose())
  }
  for (const {toolKey, content} of tabs) {
    act(() => result.current.registerTab(toolKey, content))
  }
  if (activeToolKey) {
    await userEvent.click(screen.getByText(activeToolKey))
  }
  return {result, ...rest}
}

describe('DevTools', () => {
  it('shows registered tools when opened', async () => {
    const {result} = await renderDevTools({
      open: false,
      tabs: [{toolKey: 'tool-key', content: 'tool-content'}],
    })

    expect(result.current.open).toBe(false)
    expect(screen.queryByText('tool-key')).not.toBeInTheDocument()
    expect(screen.queryByText('tool-content')).not.toBeInTheDocument()

    act(() => result.current.handleOpenClose())

    expect(screen.getByText('tool-key')).toBeInTheDocument()
    expect(screen.getByText('tool-content')).toBeInTheDocument()
  })

  it('shows registered tools immediately', async () => {
    const {result} = await renderDevTools({})

    expect(result.current.open).toBe(true)
    act(() => result.current.registerTab('tool-key', 'tool-content'))

    expect(screen.getByText('tool-key')).toBeInTheDocument()
    expect(screen.getByText('tool-content')).toBeInTheDocument()
  })

  it('unregistered tools disappear on next render', async () => {
    const {result, rerender} = await renderDevTools({
      tabs: [{toolKey: 'tool-key', content: 'tool-content'}],
    })

    expect(screen.getByText('tool-key')).toBeInTheDocument()
    expect(screen.getByText('tool-content')).toBeInTheDocument()

    act(() => result.current.unregisterTab('tool-key'))
    expect(screen.getByText('tool-key')).toBeInTheDocument()
    await rerender()
    expect(screen.queryByText('tool-key')).not.toBeInTheDocument()
  })

  it('does not show tools when disabled', async () => {
    const {result} = await renderDevTools({enabled: false})
    expect(result.current.open).toBe(false)
    act(() => result.current.handleOpenClose())
    expect(result.current.open).toBe(false)
  })

  it('switches tabs', async () => {
    await renderDevTools({
      tabs: [
        {toolKey: 'tool-key-1', content: 'tool-content-1'},
        {toolKey: 'tool-key-2', content: 'tool-content-2'},
      ],
    })

    expect(screen.getByText('tool-key-1')).toBeInTheDocument()
    expect(screen.getByText('tool-content-1')).toBeInTheDocument()
    expect(screen.queryByText('tool-content-2')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('tool-key-2'))
    expect(screen.getByText('tool-content-2')).toBeInTheDocument()
    expect(screen.queryByText('tool-content-1')).not.toBeInTheDocument()
  })

  it('shows DevToolsTab tools', async () => {
    await renderDevTools({
      tools: <DevToolsTab toolKey='tool-label'>tool-content</DevToolsTab>,
    })
    expect(screen.getByText('tool-label')).toBeInTheDocument()
    expect(screen.getByText('tool-content')).toBeInTheDocument()
  })

  it('shows DevToolsTab tools with DevToolsJsonViewer', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(createMatchMedia())
    await renderDevTools({
      tools: (
        <DevToolsTab toolKey='tool-label'>
          <DevToolsJsonViewer value={{testKey: 'test-value'}} />
        </DevToolsTab>
      ),
    })

    expect(screen.getByText('tool-label')).toBeInTheDocument()
    expect(screen.getByText(/testKey/)).toBeInTheDocument()
    expect(screen.getByText(/test-value/)).toBeInTheDocument()
  })

  it('records api calls', async () => {
    function ApiCalls() {
      const {apiCalls} = useDevToolsData()
      return <pre>{JSON.stringify(apiCalls)}</pre>
    }

    const {result} = await renderDevTools({
      tools: (
        <DevToolsTab toolKey='api-calls'>
          <ApiCalls />
        </DevToolsTab>
      ),
    })

    act(() => result.current.handleApiCall('label', 'request', 'response'))
    expect(screen.getByText('api-calls')).toBeInTheDocument()
    expect(
      screen.getByText(
        '[{"label":"label","request":"request","response":"response"}]',
      ),
    ).toBeInTheDocument()
  })
})
