import {
  IconButton,
  InputAdornment,
  TextField,
  TextFieldProps,
} from '@mui/material'

import {ClearIcon, SearchIcon} from '../../components/misc/icons'

interface SearchFieldProps extends Omit<TextFieldProps, 'size' | 'variant'> {
  onClear?: () => void
}

export const SearchField = (props: SearchFieldProps) => {
  const {onClear, ...textFieldProps} = props

  return (
    <TextField
      size='small'
      fullWidth
      variant='outlined'
      slotProps={{
        input: {
          startAdornment: <SearchIcon sx={{marginRight: 1}} />,
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton onClick={onClear} edge='end' size='small'>
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      {...textFieldProps}
    />
  )
}

export default SearchField
