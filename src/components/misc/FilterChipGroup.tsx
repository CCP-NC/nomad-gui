import {Box, Chip} from '@mui/material'
import {SxProps, Theme} from '@mui/material/styles'
import {ReactNode, createContext, useContext} from 'react'

interface FilterChipGroupContextValue {
  value?: string
  onChange: (value: string) => void
}

const FilterChipGroupContext =
  createContext<FilterChipGroupContextValue | null>(null)

function useFilterChipGroupContext() {
  const context = useContext(FilterChipGroupContext)
  if (!context) {
    throw new Error('FilterChip must be rendered within a FilterChipGroup')
  }
  return context
}

export interface FilterChipGroupProps {
  /** Value of the currently selected chip, or undefined if none is selected. */
  value?: string
  /** Called with the value of the chip that was clicked. */
  onChange: (value: string) => void
  /** FilterChip elements. */
  children: ReactNode
  sx?: SxProps<Theme>
}

export function FilterChipGroup(props: FilterChipGroupProps) {
  const {value, onChange, children, sx} = props

  return (
    <FilterChipGroupContext.Provider value={{value, onChange}}>
      <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap', ...sx}}>
        {children}
      </Box>
    </FilterChipGroupContext.Provider>
  )
}

export interface FilterChipProps {
  /** Value reported to the group's `onChange` when this chip is clicked. */
  value: string
  label: string
}

export function FilterChip(props: FilterChipProps) {
  const {value, label} = props
  const {value: activeValue, onChange} = useFilterChipGroupContext()
  const selected = activeValue === value

  return (
    <Chip
      label={label}
      onClick={() => onChange(value)}
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'filled' : 'outlined'}
      sx={{borderRadius: 10}}
    />
  )
}

export default FilterChipGroup
