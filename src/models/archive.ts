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
      geometry_optimization: {
        energies?: string
        trajectory?: string[]
        system_optimized?: string
      }
    }
  },
  m_ref_archives: Record<string, Archive>
}
