import {Container} from '@mui/material'
import {SxProps, Theme} from '@mui/system'
import {PropsWithChildren} from 'react'

import {mainMenuWidth, navigationWidth} from '../../constants'
import {PAGE_MARGIN_LEFT, PAGE_MARGIN_RIGHT} from './constants'
import usePage from './usePage'

const marginWidth = 1920 - navigationWidth - mainMenuWidth

export default function PageContainer({
  fullHeight,
  maxWidth: maxWidthProp,
  navigation,
  children,
  sx,
}: {
  fullHeight?: boolean
  maxWidth?: string | number
  navigation?: boolean
  sx?: SxProps
} & PropsWithChildren) {
  const {maxWidth: maxWidthContext} = usePage()
  const maxWidth = maxWidthProp ?? maxWidthContext

  return (
    <Container
      disableGutters
      maxWidth={false}
      sx={(theme: Theme) => ({
        maxWidth: maxWidth,
        paddingLeft: PAGE_MARGIN_LEFT,
        paddingRight: PAGE_MARGIN_RIGHT,
        flexGrow: 1,
        ...(fullHeight && {
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }),
        // Margin adjusted when navigation is present
        ...(navigation &&
          maxWidth && {
            marginLeft: '0px',
            [theme.breakpoints.up(1920)]: {
              marginRight: 'auto',
              marginLeft: `max(0px, (100% - ${marginWidth}px) / 2)`,
            },
          }),
        ...sx,
      })}
    >
      {children}
    </Container>
  )
}
