import ArrowBackIcon from '@mui/icons-material/ChevronLeft'
import {Box, Button, Stack, Typography} from '@mui/material'
import {PropsWithChildren, ReactNode} from 'react'

import Link from '../../components/routing/Link'
import Text from '../values/primitives/Text'
import useSelect from './useSelect'

export type NavAboutProps = {
  label: string
  title?: string
  overviewUrl?: string
  selectUrl?: string
  icon?: ReactNode
} & PropsWithChildren

export default function NavAbout({
  label,
  title,
  overviewUrl,
  selectUrl,
  children,
  icon,
}: NavAboutProps) {
  const {isPage} = useSelect()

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
      {overviewUrl && selectUrl && (
        <Button
          sx={{marginTop: 2}}
          startIcon={<ArrowBackIcon />}
          component={Link}
          to={isPage ? overviewUrl : selectUrl}
          variant='text'
        >{`go to ${label}${isPage ? ' overview' : ''}`}</Button>
      )}
    </Box>
  )
}
