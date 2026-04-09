import {Box, Typography, useTheme} from '@mui/material'
import {isArray} from 'lodash-es'
import {PropsWithChildren, ReactNode, useMemo} from 'react'

import {SxProps} from '../../utils/types'

interface PageActionProps extends PropsWithChildren {
  /** Title for the actions. Can often replace the page title completely.*/
  title?: string | ReactNode
  /** Icon for the actions.*/
  icon?: ReactNode
  /** Node rendered immediately after the title, e.g. an info button. */
  titleAdornment?: ReactNode
  /** Primary actions shown on the left, e.g. create. */
  primaryActions?: ReactNode | ReactNode[]
  /** Search field. */
  search?: ReactNode
  /** Secondary actions shown on the right, e.g. download. */
  secondaryActions?: ReactNode | ReactNode[]
}

/**
 * Actions shown in a page. Automatically handles responsive layout for primary
 * actions, secondary actions, and search field.
 */
export function PageActions({
  icon,
  title,
  titleAdornment,
  search,
  primaryActions,
  secondaryActions,
  children,
  sx = [],
}: PageActionProps & SxProps) {
  const theme = useTheme()
  const nPrimaryActions = useMemo(() => {
    if (!primaryActions) return 0
    return isArray(primaryActions) ? primaryActions.length : 1
  }, [primaryActions])

  return (
    <>
      {children}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          flexWrap: 'wrap',
          mt: 1.5,
          mb: 1.5,
          gap: 1,
          rowGap: 1.5,
          columnGap: 1,
          ...sx,
        }}
      >
        {title && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {icon}
            <Typography variant='h3' color='primary'>
              {title}
            </Typography>
            {titleAdornment}
          </Box>
        )}
        <Box sx={{flexGrow: 1}} />
        {search && (
          <Box
            sx={{
              flexGrow: 0,
              [theme.breakpoints.down(nPrimaryActions > 1 ? 'xl' : 'lg')]: {
                width: '100%',
                order: 1,
              },
            }}
          >
            {search}
          </Box>
        )}
        {secondaryActions || null}
        {primaryActions || null}
      </Box>
    </>
  )
}
