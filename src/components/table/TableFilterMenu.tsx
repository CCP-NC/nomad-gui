import {
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
} from '@mui/material'
import {useCallback, useMemo} from 'react'

import useRoute from '../routing/useRoute'

export interface FilterMenuOption {
  label: string
  value: string
}

interface FilterMenuProps {
  title: string
  labels: Record<string, string>
  searchKey: string
}

export default function TableFilterMenu(props: FilterMenuProps) {
  const {title, labels, searchKey} = props
  const {navigate, search} = useRoute()
  const value = search[searchKey] as string

  const filterOptions = useMemo(() => {
    const options: FilterMenuOption[] = []

    for (const [value, label] of Object.entries(labels)) {
      options.push({
        label,
        value,
      })
    }

    return options
  }, [labels])

  const handleChange = useCallback(
    (event: SelectChangeEvent) => {
      const newValue = event.target.value as string
      navigate({
        searchUpdates: {
          [searchKey]: value === newValue ? undefined : newValue,
        },
      })
    },
    [navigate, searchKey, value],
  )

  return (
    <FormControl sx={{mr: 1, mb: 1, width: '200px'}} size='small'>
      <InputLabel>{title}</InputLabel>
      <Select
        value={value || ''}
        renderValue={(value) => labels[value]}
        onChange={handleChange}
        input={<OutlinedInput label={title} />}
        variant='outlined'
      >
        <MenuItem value=''>
          <em>None</em>
        </MenuItem>
        {filterOptions.map((option, index) => (
          <MenuItem key={index} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
