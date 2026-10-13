import {Box, IconButton, InputBase} from '@mui/material'
import {ChangeEvent} from 'react'

import {AddIcon, MuiRemoveIcon} from '../../misc/icons'

function FontSize({
  fontSize,
  onChange,
}: {
  fontSize: number | undefined
  onChange: (fontSize: number | undefined) => void
}) {
  const handleIncrease = () => {
    onChange(Math.min(72, (fontSize || 15) + 1))
  }

  const handleDecrease = () => {
    onChange(Math.max(8, (fontSize || 15) - 1))
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(event.target.value, 10)
    if (!isNaN(newValue)) {
      onChange(newValue)
    } else {
      onChange(undefined)
    }
  }

  return (
    <Box display='flex' alignItems='center'>
      <IconButton
        size={'small'}
        onClick={handleDecrease}
        aria-label='Decrease font size'
      >
        <MuiRemoveIcon />
      </IconButton>
      <InputBase
        value={fontSize || 15}
        onChange={handleChange}
        inputProps={{
          min: 8,
          max: 72,
          type: 'tel',
          'aria-label': 'Font size',
        }}
        sx={{width: 20, textAlign: 'center'}}
        endAdornment={null}
      />
      <IconButton
        size={'small'}
        onClick={handleIncrease}
        aria-label='Increase font size'
      >
        <AddIcon />
      </IconButton>
    </Box>
  )
}

export default FontSize
