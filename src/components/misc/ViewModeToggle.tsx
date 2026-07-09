import {
  ToggleButton,
  ToggleButtonGroup,
  ToggleButtonGroupProps,
  Tooltip,
} from '@mui/material'
import {SxProps, Theme} from '@mui/material/styles'

import {AppIcon, ViewListIcon} from '../../components/misc/icons'

export type ViewMode = 'grid' | 'list'

interface ViewModeToggleProps extends Omit<
  ToggleButtonGroupProps,
  'value' | 'onChange' | 'exclusive'
> {
  value: ViewMode
  onChange: (value: ViewMode) => void
  sx?: SxProps<Theme>
}

export const ViewModeToggle = (props: ViewModeToggleProps) => {
  const {value, onChange, sx, ...groupProps} = props

  return (
    <ToggleButtonGroup
      size='small'
      value={value}
      exclusive
      onChange={(_, next: ViewMode | null) => {
        if (next) onChange(next)
      }}
      sx={{
        '& .MuiToggleButton-root': {
          backgroundColor: 'background.paper',
        },
        '& .MuiToggleButton-root.Mui-selected': {
          backgroundColor: 'background.highlight',
        },
        ...sx,
      }}
      aria-label='View mode'
      {...groupProps}
    >
      <ToggleButton value='grid' aria-label='Grid view'>
        <Tooltip title='Grid view'>
          <AppIcon fontSize='small' />
        </Tooltip>
      </ToggleButton>
      <ToggleButton value='list' aria-label='List view'>
        <Tooltip title='List view'>
          <ViewListIcon fontSize='small' />
        </Tooltip>
      </ToggleButton>
    </ToggleButtonGroup>
  )
}

export default ViewModeToggle
