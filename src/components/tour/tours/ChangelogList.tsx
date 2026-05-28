import {Box, Theme} from '@mui/material'

type ChangelogListsProps = {
  items?: string[]
}

export const ChangelogList = ({items}: ChangelogListsProps) => {
  return (
    <Box
      component='ul'
      sx={(theme: Theme) => ({
        listStyle: 'none',
        paddingLeft: 0,
        margin: 0,
        '& li': {
          position: 'relative',
          paddingLeft: theme.spacing(3),
          marginTop: theme.spacing(0.5),
        },
        '& li::before': {
          content: '""',
          position: 'absolute',
          left: theme.spacing(1),
          top: '0.7em',
          width: '0.35em',
          height: '0.35em',
          backgroundColor: theme.palette.primary.main,
        },
      })}
    >
      {items?.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Box>
  )
}
