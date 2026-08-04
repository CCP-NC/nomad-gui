export type BandGap = {
  energy_highest_occupied: number
}

export type Archive = {
  results: {
    properties: {
      electronic: {
        band_structure_electronic: {
          label: string
          reciprocal_cell?: string
          segment: string[]
          band_gap?: BandGap[]
        }[],
        dos_electronic?: object,
        dos_electronic_new?: object
      },
      vibrational: {
        band_structure_phonon: {
          label: string
          reciprocal_cell?: string
          segment: string[]
          band_gap?: BandGap[]
        },
        dos_phonon?: object,
        heat_capacity_constant_volume: {
          heat_capacities?: string
          temperatures?: string
        },
        energy_free_helmholtz: {
          energies?: string
          temperatures?: string
        }
      },
      structural: {
        radial_distribution_function: {
          type: string,
          label: string,
          bins: number[],
          value: number[],
          frame_start: number,
          frame_end: number
        }[],
        radius_of_gyration: {
          kind: string,
          label: string,
          time: number[],
          value: number[]
        }[]
      },
      geometry_optimization: {
        energies?: string
        trajectory?: string[]
        system_optimized?: string
      }
    }
  },
  workflow2: object,
  m_ref_archives: Record<string, Archive>
}
