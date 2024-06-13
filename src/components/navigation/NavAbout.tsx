import ArrowBackIcon from '@mui/icons-material/ChevronLeft'
import {Box, Button, Typography} from '@mui/material'
import {PropsWithChildren} from 'react'

import Link from '../../components/routing/Link'
import Text from '../values/primitives/Text'

export type NavAboutProps = {
  label: string
  title: string
  overviewUrl?: string
} & PropsWithChildren

export default function NavAbout({
  label,
  title,
  overviewUrl,
  children,
}: NavAboutProps) {
  return (
    <Box
      sx={{
        paddingY: 1,
        paddingX: 2,
        marginX: 1,
        backgroundColor: (theme) => theme.palette.background.focus,
        borderRadius: 2,
      }}
    >
      <Typography variant='overline'>{label}</Typography>
      <Box sx={{marginBottom: 1, marginTop: 0.5}}>
        <Text
          value={title}
          fullWidth
          sx={{
            color: (theme) => theme.palette.primary.main,
            fontWeight: 'bold',
            fontSize: '1.2rem',
          }}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 1,
        }}
      >
        {children}
      </Box>
      {overviewUrl && (
        <Button
          sx={{marginTop: 2}}
          startIcon={<ArrowBackIcon />}
          component={Link}
          to={overviewUrl}
          variant='contained'
        >{`go to ${label} overview`}</Button>
      )}
    </Box>
  )
}
