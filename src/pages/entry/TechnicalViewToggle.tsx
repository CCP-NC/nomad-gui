import {
  Checkbox,
  FormControlLabel,
  ListItemText,
  MenuItem,
  Tooltip,
} from '@mui/material'

type TechnicalViewToggleProps = {
  technicalView: boolean
  onToggle: () => void
}

export default function TechnicalViewToggle({
  technicalView,
  onToggle,
}: TechnicalViewToggleProps) {
  return (
    <Tooltip
      title={`Switch to ${technicalView ? 'default' : 'technical'} view`}
    >
      <FormControlLabel
        sx={{m: 0}}
        control={
          <Checkbox size='small' checked={technicalView} onChange={onToggle} />
        }
        label='Technical view'
      />
    </Tooltip>
  )
}

/** The technical view toggle as an item for an overflow menu. */
export function TechnicalViewMenuItem({
  technicalView,
  onToggle,
}: TechnicalViewToggleProps) {
  return (
    <MenuItem onClick={onToggle}>
      <Checkbox
        size='small'
        checked={technicalView}
        readOnly
        tabIndex={-1}
        sx={{p: 0, mr: 1, pointerEvents: 'none'}}
      />
      <ListItemText>Technical view</ListItemText>
    </MenuItem>
  )
}
