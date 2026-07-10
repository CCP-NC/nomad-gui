import {Checkbox, FormControlLabel, Tooltip} from '@mui/material'

export default function TechnicalViewToggle({
  technicalView,
  onToggle,
}: {
  technicalView: boolean
  onToggle: () => void
}) {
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
