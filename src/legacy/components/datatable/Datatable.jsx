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
import {isEmpty, isNil} from 'lodash-es'

/**
 * Combines a pagination request object with an reponse object. This allows to create
 * pagination object as they are expected by Datatable.
 *
 * @param {object} request The request pagination object (i.e. without total, next_page_afte_value, etc.)
 * @param {object} response The response pagination object (returned by NOMAD API)
 * @returns The combined pagination object.
 */
export function combinePagination(request, response) {
  const result = {
    page_size: request.page_size || response?.page_size,
    order_by: response.order_by || request?.order_by,
    order: request.order || response?.order,
    page: request.page || response?.page,
    total: response?.total,
  }

  if (!result.page) {
    result.page_after_value =
      request.page_after_value || response?.page_after_value
    result.next_page_after_value = response?.next_page_after_value
  }

  return result
}

/**
 * Ensures that all given columns have default values for necessary keys.
 * @param {array} columns An array of columns to extend/check.
 * @param {object} moreDefaults Object containing additional default values
 * @param {object} filterData Object that contains quantity/Filter pairs
 */
export function addColumnDefaults(columns, moreDefaults, filterData) {
  columns.forEach((column) => {
    if (moreDefaults) {
      Object.keys(moreDefaults)
        .filter((key) => !column[key])
        .forEach((key) => {
          column[key] = moreDefaults[key]
        })
    }
    if (!column.label) {
      const keySegments = column.key.split('.')
      const name = keySegments[keySegments.length - 1]
      column.label = name.replace(/_/g, ' ')
      column.label = column.label[0].toUpperCase() + column.label.slice(1)
    }
    if (!column.render) {
      const segments = column.key.split('.')
      column.render = (row) =>
        segments.reduce((current, segment) => current && current[segment], row)
    }
    if (column.sortable !== false) {
      column.sortable = true
    }
    const multiple = !isEmpty(filterData?.[column.key]?.shape)
    if (multiple) {
      column.sortable = false
    } else if (isNil(column.sortable)) {
      column.sortable = !multiple
    }
    if (!column.align) {
      column.align = 'center'
    }
    if (!column.description) {
      column.description = filterData?.[column.key]?.description
    }
  })
}
