import {render, screen} from '@testing-library/react'
import {vi} from 'vitest'

import {useArchiveProperty} from '../archive/useArchive'
import MeanSquaredDisplacementViewer from './MeanSquaredDisplacementViewer'

const {plot} = vi.hoisted(() => ({plot: vi.fn()}))
vi.mock('../archive/useArchive', () => ({useArchiveProperty: vi.fn()}))
vi.mock('../units/useUnitContext', () => ({
  default: () => ({
    units: {
      length: {definition: 'angstrom'},
      time: {definition: 'femtosecond'},
    },
  }),
}))
vi.mock('../../legacy/components/plotting/Plot', () => ({
  default: (props: {'data-testid': string}) => {
    plot(props)
    return <div data-testid={props['data-testid']} />
  },
}))

function setDisplacements(value: unknown, loading = false) {
  vi.mocked(useArchiveProperty).mockReturnValue({value, loading} as never)
}

describe('MeanSquaredDisplacementViewer', () => {
  it('groups curves, converts SI arrays and diffusion constants, and uses log axes', () => {
    setDisplacements([
      {
        type: 'molecular',
        label: 'MOL',
        times: [1e-15, 2e-15],
        value: [1e-20, 4e-20],
        diffusion_constant_value: 3.57e-9,
        diffusion_constant_error_type: 'Pearson correlation coefficient',
        diffusion_constant_errors: 0.99,
      },
      {
        type: 'molecular',
        label: 'MON',
        times: [1e-15, 2e-15],
        value: [2e-20, 5e-20],
        diffusion_constant_errors: [0.98],
        diffusion_constant_error_type: 'Pearson correlation coefficient',
      },
      {type: 'atomic', times: [1e-15], value: [1e-20]},
    ])
    render(<MeanSquaredDisplacementViewer />)

    expect(
      screen.getByText('Molecular mean squared displacements'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Atomic mean squared displacements'),
    ).toBeInTheDocument()
    expect(useArchiveProperty).toHaveBeenCalledWith(
      'results/properties/dynamical/mean_squared_displacement',
    )
    const molecular = plot.mock.calls.find(
      ([props]) =>
        props['data-testid'] === 'mean-squared-displacement-molecular',
    )![0]
    expect(molecular.data).toHaveLength(2)
    expect(molecular.data[0].x[0]).toBeCloseTo(1)
    expect(molecular.data[0].x[1]).toBeCloseTo(2)
    expect(molecular.data[0].y[0]).toBeCloseTo(1)
    expect(molecular.data[0].y[1]).toBeCloseTo(4)
    expect(molecular.data[0].name).toContain('MOL: D=3.57e-4')
    expect(molecular.data[0].name).toContain('R=0.99')
    expect(molecular.data[1].name).toContain('MON; R=0.98')
    expect(molecular.data[0].line.color).toBeTruthy()
    expect(molecular.data[0].line.color).not.toEqual(
      molecular.data[1].line.color,
    )
    expect(molecular.layout.xaxis).toMatchObject({type: 'log'})
    expect(molecular.layout.yaxis).toMatchObject({type: 'log'})
  })

  it.each([
    undefined,
    [],
    [{times: '__INTERNAL__:reference', value: [1]}],
    [{times: [], value: []}],
    [{times: [1, 2], value: [1]}],
  ])('omits missing or unresolved curves: %j', (value) => {
    setDisplacements(value)
    const {container} = render(<MeanSquaredDisplacementViewer />)
    expect(container).toBeEmptyDOMElement()
    expect(plot).not.toHaveBeenCalled()
  })

  it('waits for archive loading to finish', () => {
    setDisplacements([{times: [1], value: [1]}], true)
    const {container} = render(<MeanSquaredDisplacementViewer />)
    expect(container).toBeEmptyDOMElement()
    expect(plot).not.toHaveBeenCalled()
  })
})
