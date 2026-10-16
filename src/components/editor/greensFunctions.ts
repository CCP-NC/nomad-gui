type RecordValue = Record<string, unknown>

export type GreensFunctionTrace = {
  x: number[]
  y: (number | null)[]
  name: string
  atomIndex: number
  spinIndex: number
  orbitalIndex: number
}

export type GreensFunctionPlot = {
  key: string
  title: string
  xLabel: string
  yLabel: string
  traces: GreensFunctionTrace[]
}

const plotDefinitions = [
  {
    field: 'greens_function_tau',
    component: 're',
    axis: 'tau',
    title: 'Imaginary-time Green’s function',
    xLabel: 'τ',
    yLabel: 'Re G(τ)',
  },
  {
    field: 'greens_function_iw',
    component: 'im',
    axis: 'matsubara_freq',
    title: 'Matsubara Green’s function',
    xLabel: 'iω<sub>n</sub>',
    yLabel: 'Im G(iω<sub>n</sub>)',
  },
  {
    field: 'self_energy_iw',
    component: 'im',
    axis: 'matsubara_freq',
    title: 'Matsubara self-energy',
    xLabel: 'iω<sub>n</sub>',
    yLabel: 'Im Σ(iω<sub>n</sub>)',
  },
  {
    field: 'greens_function_freq',
    component: 'im',
    axis: 'frequencies',
    title: 'Real-frequency Green’s function',
    xLabel: 'ω',
    yLabel: 'Im G(ω)',
  },
  {
    field: 'self_energy_freq',
    component: 'im',
    axis: 'frequencies',
    title: 'Real-frequency self-energy',
    xLabel: 'ω',
    yLabel: 'Im Σ(ω)',
  },
] as const

function record(value: unknown): RecordValue | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as RecordValue)
    : undefined
}

/** Convert resolved or inline complex tensors without changing the archive. */
export function buildGreensFunctionPlots(
  value: unknown,
  resolveRef: (reference: string) => unknown,
  magneticState?: string,
): GreensFunctionPlot[] {
  const sections = Array.isArray(value) ? value : value ? [value] : []
  const paramagnetic = magneticState === 'paramagnetic'
  const resolve = (value: unknown): unknown => {
    if (typeof value !== 'string') return value
    try {
      // Graph responses rewrite references to paths relative to the response.
      return resolveRef(value.startsWith('uploads/') ? `/${value}` : value)
    } catch {
      // A missing reference must not hide other, independently available plots.
      return undefined
    }
  }

  return sections.flatMap((section, sectionIndex) => {
    const data = record(section)
    if (!data) return []
    const label = [data.label, data.type]
      .filter((value): value is string => typeof value === 'string' && !!value)
      .join(' · ')
    const plots: GreensFunctionPlot[] = []
    for (const definition of plotDefinitions) {
      const axis = resolve(data[definition.axis])
      if (!Array.isArray(axis)) continue
      const x: unknown[] = axis.flat(Infinity)
      if (
        !x.length ||
        !x.every((value) => typeof value === 'number' && Number.isFinite(value))
      )
        continue
      const tensor = record(resolve(data[definition.field]))?.[
        definition.component
      ]
      if (!Array.isArray(tensor)) continue

      const traces: GreensFunctionTrace[] = []
      tensor.forEach((atom, atomIndex) => {
        if (!Array.isArray(atom)) return
        atom.forEach((spin, spinIndex) => {
          if (!Array.isArray(spin) || (paramagnetic && spinIndex !== 0)) return
          spin.forEach((orbital, orbitalIndex) => {
            if (!Array.isArray(orbital) || orbital.length !== x.length) return
            if (!orbital.every((v) => v === null || typeof v === 'number'))
              return
            if (
              !orbital.some((v) => typeof v === 'number' && Number.isFinite(v))
            )
              return
            traces.push({
              x: x as number[],
              y: orbital.map((v) => (Number.isFinite(v) ? v : null)),
              name: [
                `Atom ${atomIndex + 1}`,
                `orbital ${orbitalIndex + 1}`,
                ...(!paramagnetic ? [`spin ${spinIndex + 1}`] : []),
              ].join(' · '),
              atomIndex,
              spinIndex,
              orbitalIndex,
            })
          })
        })
      })
      if (traces.length)
        plots.push({
          key: `${sectionIndex}-${definition.field}`,
          title: label ? `${definition.title} — ${label}` : definition.title,
          xLabel: definition.xLabel,
          yLabel: definition.yLabel,
          traces,
        })
    }
    return plots
  })
}
