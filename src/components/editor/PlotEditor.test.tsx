import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useEffect} from 'react'
import {vi} from 'vitest'

import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout, LayoutItem} from '../layout/Layout'

const mockMount = vi.fn()
const mockUnmount = vi.fn()

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: vi.fn()}),
}))
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useQueryClient: () => ({
    refetchQueries: vi.fn().mockResolvedValue({}),
    fetchQuery: vi.fn().mockResolvedValue(undefined),
  }),
}))

vi.mock('../plot/PlotSectionFigure', () => {
  function MockPlotSectionFigure({value}: {value: {label?: string}}) {
    useEffect(() => {
      mockMount()
      return () => {
        mockUnmount()
      }
    }, [])
    return <div data-testid='figure-stub'>{value?.label || 'no-label'}</div>
  }
  return {default: MockPlotSectionFigure}
})

describe('PlotEditor', () => {
  const layout: LayoutItem = {
    type: 'plot',
    property: 'figures',
  }

  const figure = {
    data: [{x: [1], y: [1], type: 'scatter'}],
    layout: {},
  }

  function setup(figures: Array<{label?: string; figure: object}>) {
    const data = addDefinitions({figures})
    return mockArchive({data})
  }

  beforeEach(() => {
    mockMount.mockClear()
    mockUnmount.mockClear()
  })

  it('renders nothing for an empty array', () => {
    setup([])
    render(<Layout layout={layout} />)
    expect(screen.queryByTestId('figure-stub')).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('renders a single plot without a dropdown', async () => {
    setup([{label: 'only', figure}])
    render(<Layout layout={layout} />)
    expect(await screen.findByTestId('figure-stub')).toHaveTextContent('only')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('renders a dropdown for multiple plots and switches selection', async () => {
    setup([
      {label: 'first', figure},
      {label: 'second', figure},
      {label: 'third', figure},
    ])
    render(<Layout layout={layout} />)
    expect(await screen.findByTestId('figure-stub')).toHaveTextContent('first')
    expect(mockMount).toHaveBeenCalledTimes(1)
    expect(mockUnmount).not.toHaveBeenCalled()

    const dropdown = screen.getByRole('combobox')
    expect(dropdown).toBeInTheDocument()

    await userEvent.click(dropdown)
    await userEvent.click(screen.getByRole('option', {name: 'third'}))
    expect(screen.getByTestId('figure-stub')).toHaveTextContent('third')
    expect(mockUnmount).toHaveBeenCalledTimes(1)
    expect(mockMount).toHaveBeenCalledTimes(2)
  })

  it('falls back to "Plot N" when items have no label', async () => {
    setup([{figure}, {figure}])
    render(<Layout layout={layout} />)
    const dropdown = await screen.findByRole('combobox')
    await userEvent.click(dropdown)
    expect(screen.getByRole('option', {name: 'Plot 1'})).toBeInTheDocument()
    expect(screen.getByRole('option', {name: 'Plot 2'})).toBeInTheDocument()
  })

  it('renders a single plot when path includes an index', async () => {
    const indexedLayout: LayoutItem = {
      type: 'plot',
      property: 'figures/0',
    }
    setup([
      {label: 'first', figure},
      {label: 'second', figure},
    ])
    render(<Layout layout={indexedLayout} />)
    expect(await screen.findByTestId('figure-stub')).toHaveTextContent('first')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })
})
