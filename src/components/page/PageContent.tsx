import {PropsWithChildren} from 'react'

import {SxProps} from '../../utils/types'
import PageContainer from './PageContainer'

type PageContentProps = PropsWithChildren<{
  fullHeight?: boolean
  disablePadding?: boolean
}>

export const PageContent = ({
  children,
  fullHeight,
  disablePadding,
  sx,
}: PageContentProps & SxProps) => (
  <PageContainer
    sx={{
      height: '100%',
      p: disablePadding ? 0 : undefined,
      ...(sx as object),
    }}
    fullHeight={fullHeight}
  >
    {children}
  </PageContainer>
)
