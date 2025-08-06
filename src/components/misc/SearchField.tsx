import {TextField, TextFieldProps} from '@mui/material'

import {SearchIcon} from '../../components/misc/icons'

export const SearchField = (props: TextFieldProps) => {
  return (
    <TextField
      size='small'
      fullWidth
      variant='outlined'
      slotProps={{
        input: {
          startAdornment: <SearchIcon sx={{marginRight: 1}} />,
        },
      }}
      {...props}
    />
  )
}

export default SearchField
