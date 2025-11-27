import {Box, useTheme} from '@mui/material'
import {isArray} from 'lodash-es'
import {PropsWithChildren, ReactNode, useMemo} from 'react'

import {SxProps} from '../../utils/types'

interface TableActionProps extends PropsWithChildren {
  /** Title for the actions. Can often replace the page title completely.*/
  title?: string | ReactNode
  /** Primary actions shown on the left, e.g. create. */
  primaryActions?: ReactNode | ReactNode[]
  /** Search field. */
  search?: ReactNode
  /** Secondary actions shown on the right, e.g. download. */
  secondaryActions?: ReactNode | ReactNode[]
}

/**
 * Actions shown above a table. Automatically handles responsive layout for primary
 * actions, secondary actions, and search field.
 */
export function TableActions({
  title,
  search,
  primaryActions,
  secondaryActions,
  children,
  sx = [],
}: TableActionProps & SxProps) {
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
          mb: 2,
          gap: 1,
          rowGap: 2,
          columnGap: 1,
          ...sx,
        }}
      >
        {title && (
          <Box sx={nPrimaryActions !== 0 ? {width: '100%'} : {}}>{title}</Box>
        )}
        {primaryActions || null}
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
        {secondaryActions}
      </Box>
    </>
  )
}
