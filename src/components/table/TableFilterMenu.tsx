import React, {useMemo} from 'react'
import {
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
} from '@mui/material'

import {Link} from 'wouter'
import {useURLNavigation} from '../../hooks/useURLNavigation'
import useSearch from '../../hooks/useSearch'

export interface FilterMenuOption {
  label: string
  to: string
  selected?: boolean
}

interface FilterMenuProps {
  title: string
  labels: Record<string, string>
  searchKey: string
}

export default function TableFilterMenu(props: FilterMenuProps) {
  const {title, labels, searchKey} = props

  const search = useSearch() as Record<string, string>
  const updateURL = useURLNavigation()

  const filterOptions = useMemo(() => {
    const options: FilterMenuOption[] = []

    for (const [label, value] of Object.entries(labels)) {
      options.push({
        label,
        to: updateURL({
          // Update the URL based on the selected value
          [searchKey]: search[searchKey] === value ? null : value,
        }),
        // Check if this option is currently selected
        selected: search[searchKey] === value,
      })
    }

    return options
  }, [search, updateURL, labels, searchKey])

  return (
    <FormControl sx={{mr: 1, mb: 1, width: '200px'}} size='small'>
      <InputLabel>{title}</InputLabel>
      <Select
        value={
          filterOptions.filter((option) => option.selected)[0]?.label || ''
        }
        input={<OutlinedInput label={title} />}
        renderValue={(selected) => selected}
        variant='outlined'
      >
        {filterOptions.map((option, index) => (
          <MenuItem
            key={index}
            component={Link}
            to={option.to}
            disableRipple
            value={option.label}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Checkbox checked={option.selected} />
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
