import {Box} from '@mui/material'
import {PropsWithChildren, ReactNode} from 'react'

import {PageContent} from '../../components/page/PageContent'
import {ArchiveTreeToggleProvider} from './ArchiveTreeFrame'

/**
 * The layout of the archive page: the tree next to the displayed section. It is
 * shared by the page and its loading state, so that loading does not shift it.
 */
export default function EntryArchiveLayout({
  tree,
  children,
}: PropsWithChildren<{tree: ReactNode}>) {
  return (
    <ArchiveTreeToggleProvider>
      <PageContent>
        <Box
          sx={{
            display: 'flex',
            flexDirection: {xs: 'column', md: 'row'},
            alignItems: {md: 'flex-start'},
          }}
        >
          {tree}
          <Box data-testid='archive-content' sx={{flex: 1, minWidth: 0}}>
            {children}
          </Box>
        </Box>
      </PageContent>
    </ArchiveTreeToggleProvider>
  )
}
