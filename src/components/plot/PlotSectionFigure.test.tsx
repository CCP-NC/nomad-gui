import {ThemeProvider} from '@mui/material/styles'
import {ThemeProvider as LegacyThemeProvider} from '@mui/styles'
import {render, screen, waitFor} from '@testing-library/react'
import {Provider} from 'jotai'
import {vi} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import {addDefinitions} from '../archive/archive.helper'
import {lightTheme} from '../theme/themeOptions'
import UnitProvider from '../units/UnitProvider'
import PlotSectionFigure from './PlotSectionFigure'
import {createPlotDefinitionResolver} from './usePlotSection'

// Plotly cannot render in jsdom: the legacy Plot component is used as is, but
// the Plotly module it loads is replaced to capture what would be plotted.
const plotly = vi.hoisted(() => ({
  newPlot: vi.fn(),
  react: vi.fn(),
  relayout: vi.fn(),
  purge: vi.fn(),
  Plots: {resize: vi.fn()},
}))
vi.mock('../../legacy/components/plotting/loadPlotly', () => ({
  loadPlotly: () => Promise.resolve(plotly),
}))
vi.mock('react-resize-detector', () => ({
  useResizeDetector: () => ({width: 600, height: 400, ref: () => {}}),
}))

describe('PlotSectionFigure', () => {
  beforeEach(() => {
    plotly.newPlot.mockClear()
  })

  function renderFigure(figureData: unknown, {loading = false} = {}) {
    const archive = addDefinitions({
      wavelength: [1200, 1199, 1198],
      absorbance: [-0.004283, -0.004264, -0.004226],
      temperature: [300, 301, 302],
    }) as MSectionResponse
    // while loading, the section has no value yet
    const section = loading ? undefined : archive
    const definitions = createPlotDefinitionResolver(archive, '')
    const figure = (figureData: unknown) => (
      <Provider>
        <ThemeProvider theme={lightTheme}>
          <LegacyThemeProvider theme={lightTheme}>
            <UnitProvider>
              <PlotSectionFigure
                value={{figure: {data: figureData}}}
                section={section}
                definitions={definitions}
              />
            </UnitProvider>
          </LegacyThemeProvider>
        </ThemeProvider>
      </Provider>
    )
    const {rerender} = render(figure(figureData))
    return {rerender: (figureData: unknown) => rerender(figure(figureData))}
  }

  // A `plotly_graph_object` annotation with a single trace produces `data`
  // that is not an array, which Plotly silently ignores.
  it('passes a single trace to Plotly as an array of traces', async () => {
    renderFigure({x: '#wavelength', y: '#absorbance'})
    await waitFor(() => expect(plotly.newPlot).toHaveBeenCalled())
    const data = plotly.newPlot.mock.lastCall![1]
    expect(data).toEqual([
      expect.objectContaining({
        x: [1200, 1199, 1198],
        y: [-0.004283, -0.004264, -0.004226],
      }),
    ])
  })

  it('passes a list of traces to Plotly unchanged', async () => {
    renderFigure([
      {x: '#wavelength', y: '#absorbance'},
      {x: '#wavelength', y: '#wavelength'},
    ])
    await waitFor(() => expect(plotly.newPlot).toHaveBeenCalled())
    const data = plotly.newPlot.mock.lastCall![1]
    expect(data).toEqual([
      expect.objectContaining({
        x: [1200, 1199, 1198],
        y: [-0.004283, -0.004264, -0.004226],
      }),
      expect.objectContaining({
        x: [1200, 1199, 1198],
        y: [1200, 1199, 1198],
      }),
    ])
  })

  it('renders without an error while the data is loading', async () => {
    renderFigure(
      {x: '#wavelength', y: '#absorbance', marker: {color: '#temperature'}},
      {loading: true},
    )
    await waitFor(() => expect(plotly.newPlot).toHaveBeenCalled())
    expect(screen.queryByText(/Could not resolve/)).not.toBeInTheDocument()
    const data = plotly.newPlot.mock.lastCall![1]
    expect(data).toEqual([
      expect.objectContaining({
        x: undefined,
        y: undefined,
        marker: {color: undefined},
      }),
    ])
  })

  it('resolves color references', async () => {
    renderFigure({
      x: '#wavelength',
      y: '#absorbance',
      marker: {color: '#temperature'},
    })
    await waitFor(() => expect(plotly.newPlot).toHaveBeenCalled())
    const data = plotly.newPlot.mock.lastCall![1]
    expect(data).toEqual([
      expect.objectContaining({marker: {color: [300, 301, 302]}}),
    ])
  })

  it('shows an error for unresolvable color references', async () => {
    renderFigure({
      x: '#wavelength',
      y: '#absorbance',
      marker: {color: '#pressure'},
    })
    expect(
      await screen.findByText('Could not resolve the path /pressure'),
    ).toBeInTheDocument()
  })

  it('renders the plot again after an error is fixed', async () => {
    const {rerender} = renderFigure({x: '#missing', y: '#absorbance'})
    expect(
      await screen.findByText('Could not resolve the path /missing'),
    ).toBeInTheDocument()

    rerender({x: '#wavelength', y: '#absorbance'})

    await waitFor(() => expect(plotly.newPlot).toHaveBeenCalled())
    expect(screen.queryByText(/Could not resolve/)).not.toBeInTheDocument()
  })
})
