import {FormControl, InputLabel, MenuItem, Select} from '@mui/material'

import useEntry from './EntryContext'

export default function EntryLayoutSelector() {
  const {layout, setLayout, matchingLayouts} = useEntry()

  return (
    <FormControl
      key='layout'
      size='small'
      sx={{m: 1, minWidth: 120, height: 32}}
    >
      <InputLabel>Layout</InputLabel>
      <Select
        value={layout.id}
        label='Layout'
        onChange={(event) => setLayout(event.target.value)}
      >
        {matchingLayouts.map((layout) => (
          <MenuItem key={layout.id} value={layout.id}>
            {layout.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
