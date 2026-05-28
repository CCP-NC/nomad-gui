import {Typography} from '@mui/material'

type ChangelogTitleProps = {
  title: string
}

export const ChangelogTitle = ({title}: ChangelogTitleProps) => {
  return (
    <Typography variant='button' color='primary'>
      {title}
    </Typography>
  )
}
