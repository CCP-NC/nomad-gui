import {
  IconButton,
  InputAdornment,
  TextField,
  TextFieldProps,
} from '@mui/material'

import {ClearIcon, SearchIcon} from '../../components/misc/icons'

interface SearchFieldProps extends Omit<TextFieldProps, 'size' | 'variant'> {
  onClear?: () => void
  clearLabel?: string
}

export const SearchField = (props: SearchFieldProps) => {
  const {onClear, clearLabel = 'Clear search', ...textFieldProps} = props

  return (
    <TextField
      size='small'
      fullWidth
      variant='outlined'
      slotProps={{
        input: {
          startAdornment: <SearchIcon sx={{marginRight: 1}} />,
          endAdornment: onClear ? (
            <InputAdornment position='end'>
              <IconButton
                onClick={onClear}
                aria-label={clearLabel}
                edge='end'
                size='small'
              >
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
      {...textFieldProps}
    />
  )
}

export default SearchField
