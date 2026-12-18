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
import {Box, Chip, Typography} from '@mui/material'
import React, {useMemo} from 'react'

import {useSearchContext} from '../SearchContext'

export type NmrSiteElementPickerProps = {
  quantity: string
  visible?: boolean
}

const AGG_CONFIG = {
  type: 'terms',
  size: 30,
  exclude_from_search: true,
}

/**
 * Single-select element chip picker for an NMR Site filter group.
 * An atomic site has a single element species, so clicking an element selects
 * only that species (clicking again or clicking "Any" clears it).
 */
export const NmrSiteElementPicker: React.FC<NmrSiteElementPickerProps> = ({
  quantity,
  visible = true,
}) => {
  const {useFilterState, useAgg} = useSearchContext()
  const [filterValue, setFilter] = useFilterState(quantity)
  const agg = useAgg(quantity, visible, 'nmr_site_element_picker', AGG_CONFIG)

  const selectedElement = useMemo(() => {
    if (!filterValue) return null
    if (filterValue instanceof Set) {
      const first = Array.from(filterValue)[0]
      return first ? String(first) : null
    }
    if (Array.isArray(filterValue)) {
      return filterValue[0] ? String(filterValue[0]) : null
    }
    return String(filterValue)
  }, [filterValue])

  const options = useMemo(() => {
    const items: Array<{value: string; count?: number}> = []
    const seen = new Set<string>()
    const rawData = agg?.data || []
    for (const item of rawData) {
      if (item?.value != null) {
        const sym = String(item.value)
        seen.add(sym)
        items.push({value: sym, count: item.count})
      }
    }
    if (selectedElement && !seen.has(selectedElement)) {
      items.unshift({value: selectedElement})
    }
    return items
  }, [agg, selectedElement])

  const handleSelect = (el: string | null) => {
    if (!el || el === selectedElement) {
      setFilter(undefined)
    } else {
      setFilter(new Set([el]))
    }
  }

  return (
    <Box sx={{width: '100%', mb: 1}}>
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{display: 'block', mb: 0.75, fontWeight: 600}}
      >
        Element (single species per site)
      </Typography>
      <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
        <Chip
          size='small'
          label='Any'
          color={selectedElement === null ? 'primary' : 'default'}
          variant={selectedElement === null ? 'filled' : 'outlined'}
          onClick={() => handleSelect(null)}
        />
        {options.map(({value, count}) => {
          const active = selectedElement === value
          return (
            <Chip
              key={value}
              size='small'
              label={count !== undefined ? `${value} (${count})` : value}
              color={active ? 'primary' : 'default'}
              variant={active ? 'filled' : 'outlined'}
              onClick={() => handleSelect(value)}
            />
          )
        })}
      </Box>
    </Box>
  )
}
