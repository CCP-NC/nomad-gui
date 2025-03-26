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
import {elementData} from '../../elementData'
import {getSuggestions} from '../../utils'
import {DType, parseQuantityName} from '../../utils'
import {Filter} from './Filter'

const searchQuantities = {}

// Containers for filter information
export const defaultFilterData = {} // Stores data for each registered filter

/**
 * This function is used to register a new filter within the SearchContext.
 * Filters are entities that can be searched through the filter panel and the
 * search bar, and can be encoded in the URL. Notice that a filter in this
 * context does not necessarily have to correspond to a quantity in the
 * metainfo, altought typically this is preferrable.
 *
 * Only registered filters may be searched for. The registration must happen
 * before any components use the filters. This is because:
 *  - The initial aggregation results must be fetched before any components
 *  using the filter values are rendered.
 *  - Several components need to know the list of available filters (e.g. the
 *  search bar and the search panel). If filters are only registered during
 *  component initialization, it may already be too late to update other
 *  components.
 *
 * @param {string} name Name of the filter.
 * @param {obj} config Data object containing options for the filter.
 */
function saveFilter(name, config, parent) {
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
function registerFilter(name, config, subQuantities) {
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
function registerFilterOptions(name, target, label, description, options) {
  const keys = Object.keys(options)
  registerFilter(name, {
    aggs: {
      terms: {
        set: ((target) => (config) => ({
          quantity: target,
          include: keys,
          ...config,
        }))(target),
        get: (
          () => (agg) =>
            agg
        )(target),
      },
    },
    value: {
      set: (newQuery, oldQuery, value) => {
        const data = newQuery[target] || new Set()
        value.forEach((item) => {
          data.add(item)
        })
        newQuery[`${target}:all`] = data
      },
    },
    dtype: DType.Enum,
    multiple: true,
    repeats: true,
    exclusive: false,
    queryMode: 'all',
    options: options,
    label: label,
    description: description,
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

// // Exclusive: controls the way elements search is done.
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
    scale: 'log',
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
    set: (newQuery, oldQuery, value) => {
      if (oldQuery.exclusive) {
        if (value.size !== 0) {
          newQuery['results.material.elements_exclusive'] = setToArray(value)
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
 * Creates static suggestion for all metainfo quantities that have an enum
 * value. Also provides suggestions for quantity names.
 */
export const quantityNameSearch = 'quantity name'
export function getStaticSuggestions(quantities, filterData) {
  const suggestions = {}
  const filters = quantities ? [...quantities] : Object.keys(filterData)

  // Add suggestions from metainfo
  for (const quantity of filters) {
    const data = filterData[quantity]
    const isEnum = data?.type?.type_kind?.toLowerCase() === 'enum'
    if (isEnum) {
      const options = data.type.type_data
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
