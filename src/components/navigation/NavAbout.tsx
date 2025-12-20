import {Box, Button, Stack, Typography} from '@mui/material'
import {Link} from '@tanstack/react-router'
import {PropsWithChildren, ReactNode} from 'react'

import {ArrowBackIcon} from '../misc/icons'
import Text from '../values/primitives/Text'

export type NavAboutProps = {
  label: string
  title?: string
  to?: string
  icon?: ReactNode
} & PropsWithChildren

export default function NavAbout({
  label,
  title,
  to,
  children,
  icon,
}: NavAboutProps) {
  return (
    <Box
      sx={{
        padding: 0.5,
        paddingLeft: 2,
        paddingRight: 2,
        marginLeft: 1,
        marginRight: 1,
      }}
    >
      <Stack direction='row' sx={{justifyContent: 'space-between'}}>
        <Typography variant='button'>{label}</Typography>
        {icon || null}
      </Stack>
      {title && (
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
      )}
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
      {to && (
        <Button
          sx={{marginTop: 2}}
          startIcon={<ArrowBackIcon />}
          component={Link}
          to={to}
          variant='text'
        >{`go to ${label}`}</Button>
      )}
    </Box>
  )
}
