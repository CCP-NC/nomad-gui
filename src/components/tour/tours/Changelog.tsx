import {Box, Divider, Theme, Typography} from '@mui/material'

import {ChangelogList} from './ChangelogList'
import {ChangelogTitle} from './ChangelogTitle'

type ChangelogProps = {
  title?: string
  description?: string
  items?: string[]
}

export const Changelog = ({
  title = 'What changed',
  description,
  items,
}: ChangelogProps) => {
  return (
    <Box
      sx={(theme: Theme) => ({
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.info.backgroundText,
        borderRadius: theme.spacing(1),
      })}
    >
      <Box sx={{px: 2, py: 1}}>
        <ChangelogTitle title={title} />
      </Box>
      <Divider />
      <Box sx={{px: 2, py: 1}}>
        {description && <Typography color='primary'>{description}</Typography>}
        <ChangelogList items={items} />
      </Box>
    </Box>
  )
}
