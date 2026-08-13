import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {vi} from 'vitest'

import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout, LayoutItem} from '../layout/Layout'

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: vi.fn()}),
}))
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({refetchQueries: vi.fn().mockResolvedValue({})}),
}))

vi.mock('../plot/PlotSectionFigure', () => ({
  default: ({value}: {value: {label?: string}}) => (
    <div data-testid='figure-stub'>{value?.label || 'no-label'}</div>
  ),
}))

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

    const dropdown = screen.getByRole('combobox')
    expect(dropdown).toBeInTheDocument()

    await userEvent.click(dropdown)
    await userEvent.click(screen.getByRole('option', {name: 'third'}))
    expect(screen.getByTestId('figure-stub')).toHaveTextContent('third')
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
