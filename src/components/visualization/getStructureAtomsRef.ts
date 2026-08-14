/**
 * Returns the archive reference needed to load a structure when its atoms are
 * not already embedded in the topology response.
 *
 * This lives outside the NGL viewer module so callers can prefetch the small
 * structure archive request without loading the WebGL implementation.
 */
export default function getStructureAtomsRef(system?: {
  atoms?: unknown
  atoms_ref?: string
}) {
  return system?.atoms ? undefined : system?.atoms_ref
}
