import {useQueryClient} from '@tanstack/react-query'
import {useEffect, useMemo, useState} from 'react'

import {getArchiveOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Property, Section} from '../../utils/metainfo'
import useArchive, {
  getArchiveChild,
  getSectionDefinition,
  isIndexSegment,
  isInternalReference,
  normalizeArchivePath,
  resolveArchiveIndex,
  tryGetDefinition,
  useArchiveProperty,
} from '../archive/useArchive'

/**
 * Resolves definitions for paths relative to the section that holds the
 * figures (e.g. `runs/0/energy`).
 */
export type PlotDefinitionResolver = {
  property: (path: string) => Property | undefined
  section: (path: string) => Section | undefined
}

export function createPlotDefinitionResolver(
  archive: MSectionResponse,
  holderPath: string,
): PlotDefinitionResolver {
  const toArchivePath = (path: string) =>
    [holderPath, ...path.split('/')]
      .filter((part) => part !== '' && part !== '.')
      .join('/')
  return {
    property: (path) => tryGetDefinition(archive, toArchivePath(path))?.[1],
    section: (path) => {
      try {
        return getSectionDefinition(archive, toArchivePath(path))
      } catch {
        return undefined
      }
    },
  }
}

const hexColor = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/

/**
 * Whether a figure value is a reference to archive data (e.g. `#wavelength`)
 * and not a hex color code.
 */
export function isFigureReference(value: unknown): value is string {
  return (
    typeof value === 'string' && value.startsWith('#') && !hexColor.test(value)
  )
}

/**
 * Returns the `[start, stop)` range of indices that a slice segment in Python
 * notation (e.g. `1:3`, `-2:` or `:`) selects in a list of the given length,
 * or `undefined` if the segment is not a valid slice.
 */
export function resolveSliceRange(
  part: string,
  length: number,
): [number, number] | undefined {
  const [startPoint, stopPoint, rest] = part
    .split(':')
    .map((x) => (x === '' ? undefined : parseInt(x)))
  if (
    Number.isNaN(startPoint) ||
    Number.isNaN(stopPoint) ||
    rest !== undefined
  ) {
    return undefined
  }
  let start = startPoint
  let stop = stopPoint
  if (start === undefined || start < -length) {
    start = 0
  } else {
    start = start < 0 ? start + length : start
  }
  if (stop === undefined || stop > length) {
    stop = length
  } else {
    stop = stop < 0 ? stop + length : stop
  }
  return [start, stop]
}

function collectReferences(value: unknown, references: string[]) {
  if (typeof value === 'string') {
    if (isFigureReference(value)) {
      references.push(value.slice(1))
    }
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectReferences(item, references))
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectReferences(item, references))
  }
}

/**
 * Whether the archive holds data for a value that the raw response gave as an
 * `__INTERNAL__` reference. Before the response is merged, such references
 * are replaced with empty placeholders (`{}`, `[]` or a section with only an
 * `m_def`), or the value is left out.
 */
function hasData(value: unknown) {
  if (value === undefined || value === null) {
    return false
  }
  if (Array.isArray(value)) {
    return value.length > 0
  }
  if (typeof value === 'object') {
    return Object.keys(value).some((key) => !key.startsWith('m_'))
  }
  return true
}

/**
 * Returns the paths of the sections that hold data for the references in the
 * figure, but were not loaded yet. Paths are relative to the section that
 * holds the figures.
 *
 * Sections deeper than the requested depth, and their array quantities, come
 * as `__INTERNAL__` references in the raw response (`source`). The archive
 * (`section`) only has empty placeholders for them. For a quantity, the
 * section that contains it is returned, as only sections can be loaded.
 */
export function getUnloadedReferenceSections(
  section: MSectionResponse | undefined,
  source: MSectionResponse | undefined,
  figure: unknown,
): string[] {
  const references: string[] = []
  collectReferences(figure, references)
  const result = new Set<string>()

  const visit = (
    value: unknown,
    sourceValue: unknown,
    parts: string[],
    path: string[],
  ) => {
    if (isInternalReference(sourceValue)) {
      const sectionPath = parts.length === 0 ? path.slice(0, -1) : path
      if (!hasData(value) && sectionPath.length > 0) {
        result.add(sectionPath.join('/'))
      }
      return
    }
    if (parts.length === 0) {
      return
    }
    const [part, ...rest] = parts
    const list = Array.isArray(sourceValue) ? sourceValue : value
    if (Array.isArray(list)) {
      if (part.includes(':')) {
        // An invalid slice is reported when the figure is rendered.
        const [start, stop] = resolveSliceRange(part, list.length) ?? [0, 0]
        for (let index = start; index < stop; index++) {
          const key = String(index)
          visit(
            getArchiveChild(value, key),
            getArchiveChild(sourceValue, key),
            rest,
            [...path, key],
          )
        }
      } else if (isIndexSegment(part)) {
        const key = String(resolveArchiveIndex(list, part))
        visit(
          getArchiveChild(value, key),
          getArchiveChild(sourceValue, key),
          rest,
          [...path, key],
        )
      }
      return
    }
    visit(
      getArchiveChild(value, part),
      getArchiveChild(sourceValue, part),
      rest,
      [...path, part],
    )
  }

  references.forEach((reference) => {
    const parts = reference
      .split('/')
      .filter((part) => part !== '' && part !== '.')
    visit(section, source, parts, [])
  })
  return [...result]
}

/**
 * Loads the sections that the references of the figure need. Returns `true`
 * while some of them are not loaded yet.
 */
function useLoadReferencedSections(
  holderPath: string,
  section: MSectionResponse | undefined,
  figure: unknown,
  version: number,
) {
  const api = useApi()
  const queryClient = useQueryClient()
  const archive = useArchive()
  const entryId = archive.entry.entry_id
  const pathsKey = useMemo(
    () =>
      getUnloadedReferenceSections(
        section,
        archive.getSourceValue<MSectionResponse>(holderPath),
        figure,
      )
        .map((path) => (holderPath ? `${holderPath}/${path}` : path))
        .join('\n'),
    // The archive is changed in place, the version tracks its changes.
    [archive, holderPath, section, figure, version],
  )

  useEffect(() => {
    if (!entryId || !pathsKey) {
      return
    }
    pathsKey.split('\n').forEach((path) => {
      queryClient
        .fetchQuery(getArchiveOptions(api, entryId, path))
        .catch(() => {
          // The plot stays empty, the error is reported by the API.
        })
    })
  }, [api, entryId, pathsKey, queryClient])

  return pathsKey !== ''
}

/**
 * Returns the value of the section that holds the figures at the given path
 * (e.g. `data/figures` or `data/figures/0`) and a resolver for the definitions
 * of figure references. References in a figure (e.g. `#wavelength`) are
 * relative to this section.
 *
 * Data that the references of the given figure need, but that was not loaded
 * with the section, is loaded. Until then, the value is `undefined`.
 */
export default function usePlotSection(path: string, figure?: unknown) {
  const parts = normalizeArchivePath(path)
  while (parts.length > 0 && isIndexSegment(parts[parts.length - 1])) {
    parts.pop()
  }
  parts.pop()
  const holderPath = parts.join('/')
  const archive = useArchive()
  const {value} = useArchiveProperty<MSectionResponse>(holderPath)
  // Changes are applied in place and only dispatched to the changed path,
  // but references can point anywhere below the section. A new resolver for
  // each change causes figures to be resolved again.
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const update = () => setVersion((version) => version + 1)
    const unregisterChange = archive.registerChangeListener(update)
    const unregisterUpdate = archive.registerUpdateListener(update)
    return () => {
      unregisterChange()
      unregisterUpdate()
    }
  }, [archive])
  const definitions = useMemo(
    () => createPlotDefinitionResolver(archive.archive, holderPath),
    [archive, holderPath, version],
  )
  const loading = useLoadReferencedSections(holderPath, value, figure, version)
  return {value: loading ? undefined : value, definitions}
}
