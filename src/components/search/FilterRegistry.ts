/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {Filter} from '../../legacy/components/search/Filter'
import {elementData} from '../../legacy/elementData'
import {DType, getSuggestions, parseQuantityName} from '../../legacy/utils'

// Filter configurations are highly heterogeneous (each filter declares its own
// shape of `value`, `aggs`, `widget`, etc.) so the config bag is intentionally
// permissive.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FilterConfig = Record<string, any>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SearchQuantityDef = any

const searchQuantities: Record<string, SearchQuantityDef> = {}

/** Stores data for each registered filter. */
export const defaultFilterData: Record<string, Filter> = {}

/**
 * This function is used to register a new filter within the SearchContext.
 * Filters are entities that can be searched through the filter panel and the
 * search bar, and can be encoded in the URL. Notice that a filter in this
 * context does not necessarily have to correspond to a quantity in the
 * metainfo, although typically this is preferable.
 *
 * Only registered filters may be searched for. The registration must happen
 * before any components use the filters. This is because:
 *  - The initial aggregation results must be fetched before any components
 *    using the filter values are rendered.
 *  - Several components need to know the list of available filters (e.g. the
 *    search bar and the search panel). If filters are only registered during
 *    component initialization, it may already be too late to update other
 *    components.
 */
function saveFilter(
  name: string,
  config: FilterConfig | undefined,
  parent?: Filter,
): Filter {
  if (defaultFilterData[name]) {
    throw Error(`Trying to register filter "${name}"" multiple times.`)
  }
  const def = searchQuantities[name]
  const {path: quantity, schema} = parseQuantityName(name)
  const newConf = {
    ...(config || {}),
    quantity,
    schema,
    name: config?.name || def?.name || name,
    aggregatable: def?.aggregatable,
  }
  const data = defaultFilterData[name] || new Filter(def, newConf, parent)
  defaultFilterData[name] = data
  return data
}

/**
 * Used to register a filter value for an individual metainfo quantity or
 * section.
 */
function registerFilter(
  name: string,
  config: FilterConfig,
  subQuantities?: FilterConfig[],
): void {
  const parent = saveFilter(name, config)
  if (subQuantities) {
    for (const subConfig of subQuantities) {
      const subname = `${name}.${subConfig.name}`
      saveFilter(subname, subConfig, parent)
    }
  }
}

/**
 * Used to register a filter that is based on a subset of quantity values.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function registerFilterOptions(
  name: string,
  target: string,
  label: string,
  description: string,
  options: Record<string, unknown>,
): void {
  const keys = Object.keys(options)
  registerFilter(name, {
    aggs: {
      terms: {
        set: (config: FilterConfig) => ({
          quantity: target,
          include: keys,
          ...config,
        }),
        get: (agg: unknown) => agg,
      },
    },
    value: {
      set: (
        newQuery: Record<string, unknown>,
        _oldQuery: Record<string, unknown>,
        value: Iterable<unknown>,
      ) => {
        const data = (newQuery[target] as Set<unknown>) || new Set<unknown>()
        for (const item of value) {
          data.add(item)
        }
        newQuery[`${target}:all`] = data
      },
    },
    dtype: DType.Enum,
    multiple: true,
    repeats: true,
    exclusive: false,
    queryMode: 'all',
    options,
    label,
    description,
  })
}

const noQueryQuantity = {multiple: false, global: true}

// Visibility: controls the 'owner'-parameter in the API query, not part of the
// query itself.
registerFilter('visibility', {
  ...noQueryQuantity,
  default: 'visible',
  description: 'The visibility of the entry.',
})

// Combine: controls whether materials search combines data from several
// entries.
registerFilter('combine', {
  ...noQueryQuantity,
  default: true,
  description:
    'If selected, your filters may be matched from several entries that contain the same material. When unchecked, the material has to have a single entry that matches all your filters.',
})

// Exclusive: controls the way elements search is done.
registerFilter('exclusive', {
  ...noQueryQuantity,
  dtype: DType.Boolean,
  default: false,
  description:
    'Search for entries with compositions that only (exclusively) contain the selected atoms. The default is to return all entries that have at least (inclusively) the selected atoms.',
})

registerFilter('results.material.elements', {
  widget: {
    search_quantity: 'results.material.elements',
    type: 'periodic_table',
    scale: 'linear',
    layout: {
      sm: {w: 12, h: 8, minW: 12, minH: 8},
      md: {w: 12, h: 8, minW: 12, minH: 8},
      lg: {w: 12, h: 8, minW: 12, minH: 8},
      xl: {w: 12, h: 8, minW: 12, minH: 8},
      xxl: {w: 12, h: 8, minW: 12, minH: 8},
    },
  },
  aggs: {terms: {size: elementData.length}},
  value: {
    set: (
      newQuery: Record<string, unknown>,
      oldQuery: Record<string, unknown>,
      value: Set<string>,
    ) => {
      if (oldQuery.exclusive) {
        if (value.size !== 0) {
          newQuery['results.material.elements_exclusive'] = [...value]
            .sort()
            .join(' ')
        }
      } else {
        newQuery['results.material.elements'] = value
      }
    },
  },
  multiple: true,
  exclusive: false,
  queryMode: 'all',
})

/**
 * Creates static suggestions for all metainfo quantities that have an enum
 * value. Also provides suggestions for quantity names.
 */
export const quantityNameSearch = 'quantity name'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FilterDataMap = Record<string, any>
type Suggestions = ReturnType<typeof getSuggestions>

export function getStaticSuggestions(
  quantities: Set<string>,
  filterData: FilterDataMap,
): Record<string, Suggestions> {
  const suggestions: Record<string, Suggestions> = {}
  const filters = quantities ? [...quantities] : Object.keys(filterData)

  // Add suggestions from metainfo
  for (const quantity of filters) {
    const data = filterData[quantity]
    const isEnum = data?.type?.type_kind?.toLowerCase() === 'enum'
    if (isEnum) {
      const options: string[] = data.type.type_data
      const maxLength = Math.max(...options.map((option) => option.length))
      const minLength = maxLength <= 2 ? 1 : 2
      suggestions[quantity] = getSuggestions(options, minLength)
    }
  }

  // Add suggestions for quantity names
  if (quantities.has(quantityNameSearch)) {
    suggestions[quantityNameSearch] = getSuggestions(
      filters.filter(
        (value) => value !== quantityNameSearch && !filterData[value].section,
      ),
      2,
    )
  }
  return suggestions
}
