import {Box, Typography} from '@mui/material'
import {PropsWithChildren} from 'react'

import NavItem from '../../components/navigation/NavItem'
import Link from '../../components/routing/Link'
import Value from '../../components/values/Value/Value'
import Text from '../values/Formats/Text/Text'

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
    <div>
      <Box sx={{paddingY: 1, paddingX: 2}}>
        <Typography variant='overline'>{label}</Typography>
        <Box sx={{marginBottom: 1, marginTop: 0.5}}>
          <Value value={title} fullWidth>
            <Text
              sx={{
                color: (theme) => theme.palette.primary.main,
                fontWeight: 'bold',
                fontSize: '1.2rem',
              }}
            />
          </Value>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'row',
            gap: 2,
          }}
        >
          {children}
        </Box>
      </Box>
      {overviewUrl && (
        <NavItem
          label={`${label} overview`}
          component={Link}
          to={overviewUrl}
          sx={{
            paddingTop: 0,
          }}
        />
      )}
    </div>
  )
}
