import {Box, List, ListItem, ListItemIcon, useTheme} from '@mui/material'

import {ArrowForwardIcon} from './misc/icons'

type WarningListBoxProps = {
  texts: string[]
}

export function WarningListBox({texts}: WarningListBoxProps) {
  const theme = useTheme()

  return (
    <Box
      sx={{
        background: theme.palette.error.background,
        color: theme.palette.error.main,
        borderColor: theme.palette.error.main,
        border: 1,
        borderRadius: 3,
      }}
    >
      <List dense>
        {texts.map((item, index) => (
          <ListItem key={index}>
            <ListItemIcon
              sx={{
                color: theme.palette.error.main,
                minWidth: 0,
                mr: 1,
              }}
            >
              <ArrowForwardIcon />
            </ListItemIcon>
            {item}
          </ListItem>
        ))}
      </List>
    </Box>
  )
}
