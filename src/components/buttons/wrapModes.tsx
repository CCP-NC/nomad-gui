export const wrapModes: Record<
  string,
  {key: string; label: string; description: string}
> = {
  original: {
    key: 'original',
    label: 'Original',
    description: 'Original positions',
  },
  wrap: {
    key: 'wrap',
    label: 'Wrap',
    description:
      'Positions are wrapped to be inside the cell respecting periodic boundary conditions',
  },
  unwrap: {
    key: 'unwrap',
    label: 'Unwrap',
    description: `Positions are reconstructed so that the structure is not split
    by periodic cell boundaries. Note that this produces meaningful results only
    if the system dimensions are smaller than the unit cell.`,
  },
}
