import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {useArchiveProperty} from '../archive/useArchive'
import GreensFunctionsViewer from './GreensFunctionsViewer'

const {plot} = vi.hoisted(() => ({plot: vi.fn()}))
vi.mock('../archive/useArchive', () => ({useArchiveProperty: vi.fn()}))
vi.mock('./QuantityEditor', () => ({
  default: ({layout}: {layout: {property: string; editable: boolean}}) => (
    <div data-testid='dmft-quantity' data-editable={layout.editable}>
      {layout.property}
    </div>
  ),
}))
vi.mock('../../legacy/components/plotting/Plot', () => ({
  default: (props: {'data-testid': string}) => {
    plot(props)
    return <div data-testid={props['data-testid']} />
  },
}))

function setup({
  loading = false,
  data,
  dmft,
}: {
  loading?: boolean
  data?: unknown
  dmft?: unknown
}) {
  vi.mocked(useArchiveProperty).mockImplementation(
    (path) =>
      ({
        value: path === 'results/method/simulation/dmft' ? dmft : data,
        loading,
        resolveRef: () => undefined,
      }) as never,
  )
}

describe('GreensFunctionsViewer', () => {
  it('renders spin traces and read-only DMFT quantities including zero values', () => {
    setup({
      data: [
        {matsubara_freq: [-1, 1], self_energy_iw: {im: [[[[2, 3]], [[4, 5]]]]}},
      ],
      dmft: {
        magnetic_state: 'ferromagnetic',
        impurity_solver_type: 'CT-HYB',
        jh: 0,
      },
    })
    render(<GreensFunctionsViewer />)
    expect(
      screen.getByRole('heading', {name: 'Matsubara self-energy'}),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', {name: 'DMFT'})).toBeInTheDocument()
    expect(screen.getAllByTestId('dmft-quantity')).toHaveLength(3)
    for (const field of screen.getAllByTestId('dmft-quantity')) {
      expect(field).toHaveAttribute('data-editable', 'false')
    }
    const {data} = plot.mock.calls[0][0]
    expect(data).toHaveLength(2)
    expect(data[0].line.color).toBeTruthy()
    expect(data[0].line.color).not.toBe(data[1].line.color)
    expect(data.map((trace: {y: number[]}) => trace.y)).toEqual([
      [2, 3],
      [4, 5],
    ])
  })

  it('renders a plot without DMFT provenance', () => {
    setup({data: {tau: [0, 1], greens_function_tau: {re: [[[[1, 2]]]]}}})
    render(<GreensFunctionsViewer />)
    expect(
      screen.getByRole('heading', {name: 'Imaginary-time Green’s function'}),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', {name: 'DMFT'}),
    ).not.toBeInTheDocument()
  })

  it.each([{loading: true}, {data: []}, {data: undefined}])(
    'omits unready plots: %j',
    (state) => {
      setup(state)
      const {container} = render(<GreensFunctionsViewer />)
      expect(container).toBeEmptyDOMElement()
      expect(plot).not.toHaveBeenCalled()
    },
  )
})
