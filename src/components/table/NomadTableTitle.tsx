import {Box, Typography} from '@mui/material'

type NomadTableTitleProps = {
  title?: string
  subtitle?: string
}

export default function NomadTableTitle({
  title,
  subtitle,
}: NomadTableTitleProps) {
  return (
    <Box sx={{paddingBottom: (theme) => theme.spacing(2)}}>
      {title && (
        <Typography
          variant='h6'
          color='primary'
          sx={{
            paddingBottom: (theme) => theme.spacing(1),
            fontWeight: 'bold',
          }}
        >
          {title}
        </Typography>
      )}
      {subtitle && (
        <Typography
          variant='subtitle1'
          color='text.secondary'
          sx={{paddingBottom: (theme) => theme.spacing(1)}}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  )
}
