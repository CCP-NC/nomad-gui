import {Box} from '@mui/material'
import {cloneDeep, merge} from 'lodash'
import Plotly from 'plotly.js-dist-min'
import {forwardRef, useMemo} from 'react'

import Plot from '../../legacy/components/plotting/Plot'
import {Quantity as Q} from '../../legacy/components/units/Quantity'
import {resolveInternalRef, titleCase} from '../../legacy/utils'
import {Units} from '../../models/configModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section} from '../../utils/metainfo'
import useUnitContext from '../units/useUnitContext'

export type GraphObject = {
  data?: Plotly.Data[] | null
  layout?: Partial<Plotly.Layout>
  config?: Partial<Plotly.Config>
}

type YAxis =
  | 'yaxis'
  | 'yaxis2'
  | 'yaxis3'
  | 'yaxis4'
  | 'yaxis5'
  | 'yaxis6'
  | 'yaxis7'
  | 'yaxis8'
  | 'yaxis9'

type Scene =
  | 'scene'
  | 'scene2'
  | 'scene3'
  | 'scene4'
  | 'scene5'
  | 'scene6'
  | 'scene7'
  | 'scene8'
  | 'scene9'

type PlotProps = {
  value: MSectionResponse
  definition: Section
  title?: string
}

class PlotlyFigureError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PlotlyFigureError'
  }
}

/**
 * Component for rendering a Plotly figure defined in a PlotlyFigure section.
 */
const PlotSectionFigure = forwardRef<HTMLDivElement, PlotProps>(
  function PlotSectionFigure({value, definition, title}, ref) {
    const {units} = useUnitContext()

    const plotlyGraphObj: GraphObject = useMemo(() => {
      const xUnits: string[] = []
      const xLabels: string[] = []
      const yUnits: string[] = []
      const yLabels: string[] = []
      const zUnits: string[] = []
      const zLabels: string[] = []

      const resolveRef = createReferenceResolver(value, definition, units)

      const collectResolved = (
        result: ResolvedReference | null,
        unitList: string[],
        labels: string[],
      ) => {
        if (result) {
          unitList.push(result.unit)
          labels.push(result.label)
        }
      }

      const plotlyGraphObj = cloneDeep(value.figure as GraphObject)
      const isDataArray =
        plotlyGraphObj?.data && Array.isArray(plotlyGraphObj.data)
      const dataArray = isDataArray
        ? plotlyGraphObj.data
        : ([plotlyGraphObj.data] as Plotly.Data[])
      ;(dataArray as Plotly.Data[]).forEach(
        (data: {[key: string | number]: unknown}) => {
          collectResolved(resolveRef(data, 'x'), xUnits, xLabels)
          collectResolved(resolveRef(data, 'y'), yUnits, yLabels)
          collectResolved(resolveRef(data, 'z'), zUnits, zLabels)
          collectResolved(resolveRef(data, 'u'), xUnits, xLabels)
          collectResolved(resolveRef(data, 'v'), yUnits, yLabels)
          collectResolved(resolveRef(data, 'w'), zUnits, zLabels)
          collectResolved(resolveRef(data, 'value'), xUnits, xLabels)
          collectResolved(
            resolveRef(data.header as {[key: string]: unknown}, 'values'),
            xUnits,
            xLabels,
          )
          collectResolved(
            resolveRef(data.cells as {[key: string]: unknown}, 'values'),
            xUnits,
            xLabels,
          )
        },
      )

      traverse(plotlyGraphObj.data, (data, key, val) => {
        if (key === 'color') {
          if (typeof val === 'string' && val.startsWith('#')) {
            // Check if it's a hex color code (not a reference)
            if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(val)) {
              return
            }
            const result = resolveRef(data as {[key: string]: unknown}, key)
            if (!result) {
              throw new PlotlyFigureError(
                `Could not resolve color reference: ${val}`,
              )
            }
          }
        }
      })

      const layout: Partial<Plotly.Layout> = {}
      if (xLabels.length > 0) {
        layout.xaxis = {
          title: {
            text: xUnits[0] ? `${xLabels[0]} (${xUnits[0]})` : xLabels[0],
          },
        }
      }
      yLabels.forEach((yLabel, index) => {
        layout[index === 0 ? 'yaxis' : (`yaxis${index + 1}` as YAxis)] = {
          title: {
            text: yUnits[index] ? `${yLabel} (${yUnits[index]})` : yLabel,
          },
        }
      })
      zLabels.forEach((zLabel, index) => {
        layout[index === 0 ? 'scene' : (`scene${index + 1}` as Scene)] = {
          zaxis: {
            title: {
              text: zUnits[index] ? `${zLabel} (${zUnits[index]})` : zLabel,
            },
          },
        }
      })

      plotlyGraphObj.layout = merge({}, layout, plotlyGraphObj.layout)
      return plotlyGraphObj
    }, [value, units, definition])

    return (
      <Box
        sx={{
          height:
            plotlyGraphObj?.layout?.height ||
            plotlyGraphObj?.layout?.template?.layout?.height ||
            500,
          maxHeight: '100%',
          minHeight: 0,
        }}
      >
        <Plot
          /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
          data={plotlyGraphObj.data}
          layout={plotlyGraphObj.layout}
          floatTitle={title}
          fixedMargins={true}
          config={plotlyGraphObj.config}
          data-testid={'plotly-figure'}
          ref={ref}
        />
      </Box>
    )
  },
)

export default PlotSectionFigure

const traverse = (
  value: unknown,
  callback: (value: unknown, key: string, parent: unknown) => void,
  parent: unknown = null,
  key: string | number | null = null,
) => {
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([k, v]) => {
      traverse(v, callback, value, k)
    })
  } else if (value && Array.isArray(value)) {
    value.forEach((item, index) => {
      traverse(item, callback, value, index)
    })
  } else {
    callback(parent, key as string, value)
  }
}

const toUnit = (
  path: string,
  section: MSectionResponse,
  definition: Section,
  units: Units,
) => {
  const relativePath = '/' + path.replace('./', '')
  const resolvedQuantityDef = resolveInternalRef(relativePath, definition)
  if (resolvedQuantityDef === undefined || resolvedQuantityDef === null) {
    throw new PlotlyFigureError(`Could not resolve the path ${path}`)
  }
  let value
  try {
    value = resolveInternalRef(relativePath, section)
  } catch (err) {
    if (!(err as Error).message.startsWith('Path does not exist:')) {
      throw new PlotlyFigureError((err as Error).message)
    }
  }
  if (value === undefined || value === null) {
    // there is not data yet
    return [undefined, undefined]
  }
  const unit = resolvedQuantityDef?.unit
  if (unit) {
    const displayUnit = (
      resolvedQuantityDef?.m_annotations as {
        eln: {defaultDisplayUnit: unknown}[]
      }
    )?.eln?.[0]?.defaultDisplayUnit
    const quantity = displayUnit
      ? new Q(value, unit).to(displayUnit)
      : new Q(value, unit).toSystem(units)
    return [quantity.value(), quantity.label()]
  } else {
    return [value, unit]
  }
}

/**
 * Recursively splits a path containing slice notation (`start:stop`)
 * @param {String} path The path which should be split at repeating sections
 * @param {Boolean} isScalar Whether the quantity at the end of the path is scalar
 * @returns {Array} The paths and names of the new paths
 */
function resolveSlice(
  path: string,
  isScalar: boolean,
  value: MSectionResponse,
  definition: Section,
): [string[], string[]] {
  const pathArr = path.split('/')
  for (let i = 0; i < pathArr.length; i++) {
    const pathSection = pathArr[i]
    if (pathSection.includes(':')) {
      const repeatPath = pathArr.slice(0, i).join('/')
      const repeat = resolveInternalRef(
        '/' + repeatPath.replace('./', ''),
        value,
      )
      if (repeat === undefined) {
        return [[], []]
      }
      // Get start and stop from python slice notation
      const [startPoint, stopPoint, rest] = pathSection
        .split(':')
        .map((x) => (x === '' ? undefined : parseInt(x)))
      if (
        Number.isNaN(startPoint) ||
        Number.isNaN(stopPoint) ||
        rest !== undefined
      ) {
        throw new PlotlyFigureError(`Invalid slice notation: "${pathSection}"`)
      }
      const length: number = repeat.length as number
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
      // If there are initialized sections in this range
      if (stop > start) {
        const remainPath = pathArr.slice(i + 1).join('/')
        const allPaths: string[] = []
        const allNames: string[] = []
        for (let j = start; j < stop; j++) {
          const repeatDef = resolveInternalRef(
            '/' + repeatPath.replace('./', '') + `/${j}/sub_section`,
            definition,
          )
          const label = isScalar
            ? undefined
            : ((repeat[j] as {[key: string]: unknown})[
                repeatDef?.more?.label_quantity
              ] ?? (repeat[j] as {name: unknown}).name)
          const [paths, names] = resolveSlice(
            `${repeatPath}/${j}/${remainPath}`,
            isScalar,
            value,
            definition,
          )
          const subSectionName =
            label ?? `${titleCase(pathArr[i - 1])}${isScalar ? '' : ` ${j}`}`
          names.forEach((name) => {
            allNames.push(`${subSectionName}, ${name}`)
          })
          allPaths.push(...paths)
        }
        return [allPaths, allNames]
      }
      return [[], []]
    }
  }
  return [[path], [titleCase(pathArr[pathArr.length - 1])]]
}

/**
 * Function for getting all the paths for an array of paths that may contain slice
 * notation. The function also returns names to be used as labels if withNames is true.
 * @param {Array} slicedPaths The array of paths that may contatin slice notation
 * @param {Boolean} withNames Whether or not the functiion should return names
 * @returns Array of paths or Array of Array of paths and names
 */
function getSlicedPaths(
  path: string,
  withNames: boolean,
  value: MSectionResponse,
  definition: Section,
) {
  const slicedPaths = Array.isArray(path) ? path : [path]
  const allPaths: (string | string[])[] = []
  const Names: string[] = []
  slicedPaths.forEach((slicedPath) => {
    const pathRelative = '/' + slicedPath.replace('./', '')
    // Removes the index in the path and resolve the shape of the quantity
    const isScalar =
      resolveInternalRef(
        pathRelative.replace(/\/-?\d*:-?\d*/gm, '/0') + '/shape',
        definition,
      )?.length === 0
    const [paths, names] = resolveSlice(
      pathRelative,
      isScalar,
      value,
      definition,
    )
    // If the quanitity is a scalar an Array of paths is added otherwise the paths are added one by one
    allPaths.push(...(isScalar ? [paths] : paths))
    if (withNames) {
      // For scalar quantities the name is taken as the first one
      Names.push(...(isScalar ? [names[0]] : names))
    }
  })
  return withNames ? [allPaths, Names] : allPaths
}

/**
 * Gets the value array, unit and split path for:
 * 1. A path to an array quanitity
 * or
 * 2. An array of paths to a scalar quantity
 * @param {*} path String path or Array of string paths
 * @returns Array of [value, unit, split path]
 */
function getValues(
  path: string,
  value: MSectionResponse,
  definition: Section,
  units: Units,
) {
  let Values = []
  let Unit = ''
  let pathArray: string | string[] = ''
  if (Array.isArray(path)) {
    // If path is an Array of paths the quantity is scalar and Values is build from all of them
    path.forEach((Point) => {
      const [Value, PointUnit] = toUnit(Point, value, definition, units)
      Values.push(Value)
      Unit = PointUnit
      pathArray = Point.split('/')
    })
  } else {
    ;[Values, Unit] = toUnit(path, value, definition, units)
    pathArray = path.split('/')
  }
  return [Values, Unit, pathArray]
}

type ResolvedReference = {
  values: unknown
  unit: string
  label: string
}

/**
 * Creates a resolver function bound to a specific section context.
 * Returns a function that can resolve reference strings in data objects.
 */
const createReferenceResolver = (
  section: MSectionResponse,
  definition: Section,
  units: Units,
) => {
  /**
   * Resolves a reference string (starting with '#') in a data object.
   * If the value at the given key is a reference, it replaces it with the resolved value
   * and returns the resolved reference metadata. Otherwise returns null.
   */
  return (
    data: {[key: string | number]: unknown} | undefined,
    key: string | number,
  ): ResolvedReference | null => {
    const value = data?.[key]
    if (!value || typeof value !== 'string' || !value.startsWith('#')) {
      return null
    }

    const [paths, names] = getSlicedPaths(
      value.slice(1),
      true,
      section,
      definition,
    )
    const [values, unit, path] = getValues(
      paths[0] as string,
      section,
      definition,
      units,
    )
    const label = names[0] || titleCase(path[path.length - 1])

    data[key] = values

    return {values, unit, label}
  }
}
