import {
  Divider,
  FormControl,
  InputLabel,
  ListSubheader,
  MenuItem,
  Select,
} from '@mui/material'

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

/** The layout choice as a group of items for an overflow menu. */
export function EntryLayoutMenuItems() {
  const {layout, setLayout, matchingLayouts} = useEntry()

  return (
    <>
      <ListSubheader>Layout</ListSubheader>
      {matchingLayouts.map((matchingLayout) => (
        <MenuItem
          key={matchingLayout.id}
          selected={matchingLayout.id === layout.id}
          onClick={() => setLayout(matchingLayout.id)}
        >
          {matchingLayout.label}
        </MenuItem>
      ))}
      <Divider />
    </>
  )
}
