import {act, render, screen, waitFor} from '@testing-library/react'
import {Provider} from 'jotai'
import {cloneDeep} from 'lodash'
import {vi} from 'vitest'

import {createArchiveRequest} from '../../api/queries'
import {MSectionRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Quantity, Section} from '../../utils/metainfo'
import {addDefinitions, mockArchive} from '../archive/archive.helper'
import {Layout, LayoutItem} from '../layout/Layout'
import UnitProvider from '../units/UnitProvider'

const mockPlot = vi.fn()
const mockFetchQuery = vi.hoisted(() => vi.fn())

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: vi.fn()}),
}))
vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-query')>()),
  useQueryClient: () => ({
    refetchQueries: vi.fn().mockResolvedValue({}),
    fetchQuery: mockFetchQuery,
  }),
}))

// Plotly does not work in jsdom, we only capture the resolved figure.
vi.mock('../../legacy/components/plotting/Plot', () => ({
  default: (props: {data: unknown}) => {
    mockPlot(props)
    return <div data-testid='plot-stub' />
  },
}))

/**
 * Reproduces a PlotSection whose figure was generated from a
 * `plotly_graph_object` annotation, e.g.
 *
 * ```yaml
 * plotly_graph_object:
 *   data:
 *     x: "#wavelength"
 *     y: "#absorbance"
 * ```
 *
 * The references are relative to the section that holds `figures`
 * (the PlotSection), not to the PlotlyFigure item itself.
 */
type Trace = {x: unknown; y: unknown}

type PlotProps = {
  data: Trace[]
  layout: {xaxis?: {title?: {text?: string}}}
}

describe('PlotEditor with references in plotly_graph_object', () => {
  const layout: LayoutItem = {
    type: 'plot',
    property: 'data/figures',
    title: 'Plots',
    editable: false,
  } as LayoutItem

  function renderPlot(
    section: MSectionResponse,
    figureData: Record<string, unknown> | Record<string, unknown>[],
    /**
     * Changes the definition or data before rendering. May return the raw
     * response of the section, i.e. before `__INTERNAL__` references were
     * replaced.
     */
    patch?: (
      definition: Section,
      section: MSectionResponse,
    ) => MSectionResponse | void,
  ) {
    const data = addDefinitions({
      data: {
        ...section,
        figures: [{label: 'Figure', figure: {data: figureData}}],
      },
    })
    const plotSection = data.data as MSectionResponse
    const source = patch?.(plotSection.m_def as Section, plotSection)
    const archive = mockArchive({data})
    if (source) {
      archive.sourceArchive = {m_def: data.m_def, data: source}
    }
    render(
      <Provider>
        <UnitProvider>
          <Layout layout={layout} />
        </UnitProvider>
      </Provider>,
    )
    return archive
  }

  /**
   * Returns the props passed to the plot, with the first trace as `data`.
   * Plotly ignores data that is not an array, so this is asserted here.
   */
  async function getPlotProps() {
    expect(await screen.findByTestId('plot-stub')).toBeInTheDocument()
    expect(screen.queryByText(/Error rendering layout/)).not.toBeInTheDocument()
    const props = mockPlot.mock.lastCall![0] as PlotProps
    expect(Array.isArray(props.data)).toBe(true)
    return {data: props.data[0], traces: props.data, layout: props.layout}
  }

  beforeEach(() => {
    mockPlot.mockClear()
    mockFetchQuery.mockReset().mockResolvedValue(undefined)
  })

  it('resolves #references against the plot section', async () => {
    renderPlot(
      {
        data_file: 'P3HT_optical.csv',
        wavelength: [1200, 1199, 1198],
        absorbance: [-0.004283, -0.004264, -0.004226],
      },
      {x: '#wavelength', y: '#absorbance'},
    )
    const {data} = await getPlotProps()
    expect(data).toMatchObject({
      x: [1200, 1199, 1198],
      y: [-0.004283, -0.004264, -0.004226],
    })
  })

  it('resolves references in a list of traces', async () => {
    renderPlot({a: [1, 2], b: [3, 4]}, [
      {x: '#a', y: '#b'},
      {x: '#b', y: '#a'},
    ])
    const {traces} = await getPlotProps()
    expect(traces).toMatchObject([
      {x: [1, 2], y: [3, 4]},
      {x: [3, 4], y: [1, 2]},
    ])
  })

  it('resolves references into repeating sub sections', async () => {
    renderPlot(
      {results: [{x: [1, 2], y: [3, 4]}]},
      {x: '#results/0/x', y: '#results/0/y'},
    )
    const {data} = await getPlotProps()
    expect(data).toMatchObject({x: [1, 2], y: [3, 4]})
  })

  describe('array quantities in repeating sub sections', () => {
    const createRuns = () => ({
      runs: [
        {name: 'Run 1', time: [0, 5], signal: [1, 0.5]},
        {name: 'Run 2', time: [0, 5], signal: [2, 1]},
        {name: 'Run 3', time: [0, 5], signal: [3, 1.5]},
      ],
    })

    it.each([
      ['#runs/0', [1, 0.5]],
      ['#runs/-1', [3, 1.5]],
      ['#runs/-2', [2, 1]],
    ])('resolves %s/time and signal', async (prefix, signal) => {
      renderPlot(createRuns(), {x: `${prefix}/time`, y: `${prefix}/signal`})
      const {data} = await getPlotProps()
      expect(data).toMatchObject({x: [0, 5], y: signal})
    })

    /**
     * The default layout requests `data` with depth 2. The graph API then
     * returns array quantities of `data/runs/N` as `__INTERNAL__:` reference
     * strings instead of values, e.g.
     * `"time": "__INTERNAL__:../uploads/<id>/archive/<id>#/data/runs/0/time"`.
     * These strings only remain in the raw archive, the API client replaces
     * them with empty placeholders. The plot loads the sections it needs.
     */
    it.each([
      ['#runs/0', 0, [1, 0.5]],
      ['#runs/-1', 2, [3, 1.5]],
      ['#runs/-2', 1, [2, 1]],
    ])(
      'loads %s/time and signal when they are not loaded yet',
      async (prefix, index, signal) => {
        let loaded: MSectionResponse | undefined
        let resolveFetch: (() => void) | undefined
        const fetched = new Promise<void>((resolve) => {
          resolveFetch = resolve
        })
        mockFetchQuery.mockImplementation(
          async ({queryKey}: {queryKey: string[]}) => {
            await fetched
            const request = createArchiveRequest(queryKey[2])
            const response = {m_def: archive.archive.m_def, data: loaded}
            archive.startUpdate(request.archive as MSectionRequest)
            archive.commitUpdate(response, {}, cloneDeep(response))
          },
        )
        const archive = renderPlot(
          createRuns(),
          {x: `${prefix}/time`, y: `${prefix}/signal`},
          (_definition, section) => {
            ;(section.runs as MSectionResponse[]).forEach((run) => {
              const time = (run.m_def as Section).all_properties
                .time as Quantity
              time.unit = 's'
              time.m_annotations = {eln: [{defaultDisplayUnit: 's'}]}
            })
            loaded = cloneDeep(section)
            const source = cloneDeep(section)
            ;(source.runs as MSectionResponse[]).forEach((run, index) => {
              run.time = `__INTERNAL__:../uploads/upload_id/archive/entry_id#/data/runs/${index}/time`
              run.signal = `__INTERNAL__:../uploads/upload_id/archive/entry_id#/data/runs/${index}/signal`
            })
            ;(section.runs as MSectionResponse[]).forEach((run) => {
              run.time = {}
              run.signal = {}
            })
            return source
          },
        )

        // Shows an empty plot while loading
        expect(await screen.findByTestId('plot-stub')).toBeInTheDocument()
        expect(mockFetchQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            queryKey: ['archive', 'entryId', `data/runs/${index}`],
          }),
        )
        expect(
          screen.queryByText(/Could not load plot due to an unexpected error/),
        ).not.toBeInTheDocument()

        act(() => resolveFetch?.())

        await waitFor(() =>
          expect(
            (mockPlot.mock.lastCall![0] as PlotProps).data[0],
          ).toMatchObject({x: [0, 5], y: signal}),
        )
        expect(
          screen.queryByText(/Could not load plot due to an unexpected error/),
        ).not.toBeInTheDocument()
      },
    )
  })

  it('resolves slices of scalar quantities in repeating sub sections', async () => {
    renderPlot(
      {runs: [{energy: 1}, {energy: 2}, {energy: 3}]},
      {x: '#runs/:/energy', y: '#runs/1:/energy'},
    )
    const {data} = await getPlotProps()
    expect(data).toMatchObject({x: [1, 2, 3], y: [2, 3]})
  })

  it('resolves slices of scalar quantities whose definition has no shape', async () => {
    // Definitions from the API leave out the shape of scalar quantities
    renderPlot(
      {runs: [{energy: 1}, {energy: 2}, {energy: 3}]},
      {x: '#runs/:/energy', y: '#runs/1:/energy'},
      (_definition, section) => {
        ;(section.runs as MSectionResponse[]).forEach((run) => {
          const energy = (run.m_def as Section).all_properties
            .energy as Partial<Quantity>
          delete energy.shape
        })
      },
    )
    const {data} = await getPlotProps()
    expect(data).toMatchObject({x: [1, 2, 3], y: [2, 3]})
  })

  it('converts values to the display unit and labels the axis', async () => {
    renderPlot(
      {wavelength: [1200, 1100], absorbance: [1, 2]},
      {x: '#wavelength', y: '#absorbance'},
      (definition) => {
        const wavelength = definition.all_properties.wavelength as Quantity
        wavelength.unit = 'nm'
        wavelength.m_annotations = {eln: [{defaultDisplayUnit: 'um'}]}
      },
    )
    const {data, layout} = await getPlotProps()
    expect((data.x as number[]).map((x) => x.toFixed(6))).toEqual([
      '1.200000',
      '1.100000',
    ])
    expect(layout.xaxis?.title?.text).toBe('Wavelength (um)')
  })

  it('shows an error for unresolvable references without breaking the layout', async () => {
    renderPlot({absorbance: [1, 2]}, {x: '#missing', y: '#absorbance'})
    expect(
      await screen.findByText(/Could not resolve the path \/missing/),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Error rendering layout/)).not.toBeInTheDocument()
  })

  it('updates the plot when a referenced quantity is edited', async () => {
    const archive = renderPlot(
      {wavelength: [1200, 1199], absorbance: [1, 2]},
      {x: '#wavelength', y: '#absorbance'},
    )
    expect((await getPlotProps()).data).toMatchObject({x: [1200, 1199]})

    act(() => {
      archive.submitElementChange('data/wavelength', 'upsert', [1300, 1299])
    })

    await waitFor(() =>
      expect((mockPlot.mock.lastCall![0] as PlotProps).data[0]).toMatchObject({
        x: [1300, 1299],
        y: [1, 2],
      }),
    )
  })

  it('shows the plot again when an unresolvable reference is fixed', async () => {
    const archive = renderPlot(
      {wavelength: [1200, 1199], absorbance: [1, 2]},
      {x: '#missing', y: '#absorbance'},
    )
    expect(
      await screen.findByText(/Could not resolve the path \/missing/),
    ).toBeInTheDocument()

    act(() => {
      archive.submitElementChange('data/figures/0/figure', 'upsert', {
        data: {x: '#wavelength', y: '#absorbance'},
      })
    })

    expect((await getPlotProps()).data).toMatchObject({
      x: [1200, 1199],
      y: [1, 2],
    })
    expect(screen.queryByText(/Could not resolve/)).not.toBeInTheDocument()
  })
})
