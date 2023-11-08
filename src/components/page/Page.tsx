import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import MenuIcon from '@mui/icons-material/Menu'
import {
  Box,
  Container,
  Drawer,
  Fab,
  Fade,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import React, {PropsWithChildren, ReactNode, useRef, useState} from 'react'
import {useScroll} from 'react-use'

import {SxProps} from '../../utils/types'
import Breadcrumbs from '../app/Breadcrumbs'

interface ScrollTopProps {
  targetRef: React.RefObject<HTMLElement>
}

function ScrollTop({targetRef}: ScrollTopProps) {
  const {y} = useScroll(targetRef)
  const trigger = y !== 0

  const handleClick = () => {
    if (!targetRef.current) {
      return
    }
    targetRef.current.scrollTop = 0
  }

  return (
    <Fade in={trigger}>
      <Box
        onClick={handleClick}
        role='presentation'
        sx={{position: 'fixed', bottom: 16, right: 16}}
      >
        <Fab size='small'>
          <KeyboardArrowUpIcon />
        </Fab>
      </Box>
    </Fade>
  )
}

interface NavigationContainerProps {
  open?: boolean
  onClose?: () => void
}

function NavigationContainer({
  open,
  onClose,
  children,
}: NavigationContainerProps & PropsWithChildren) {
  const theme = useTheme()
  const showAsDrawer = useMediaQuery(theme.breakpoints.down('lg'))
  const maxWidth = theme.breakpoints.values.lg - theme.breakpoints.values.md

  if (showAsDrawer) {
    return (
      <Drawer anchor='left' open={open} onClose={onClose}>
        <Box
          sx={{
            maxWidth: maxWidth,
            padding: 2,
          }}
        >
          {children}
        </Box>
      </Drawer>
    )
  }
  return (
    <Box
      sx={{
        flexDirection: 'column',
        display: {
          xs: 'none',
          lg: 'flex',
        },
        height: '100%',
      }}
    >
      <Paper
        className='NomadPage-navigation'
        sx={{
          padding: 2,
          order: -1,
          maxWidth: maxWidth,
          width: 'inherit',
          flexGrow: 1,
          overflowY: 'auto',
          borderRadius: 0,
        }}
      >
        {children}
      </Paper>
    </Box>
  )
}

interface PageTitleProps {
  /** The subtitle of the page or part of the page, shown below the title. */
  subtitle?: string | ReactNode
  /** The title of the page or part of the page. */
  title?: string | ReactNode
}

/**
 * Component that creates a page title with subtitle. Can be used multiple times
 * on a `Page` to create multiple titles.
 */
export function PageTitle({
  children,
  subtitle,
  title,
}: PropsWithChildren & PageTitleProps) {
  return (
    <Box sx={{marginY: 2}}>
      {title ? (
        <Typography variant='h1' color='primary'>
          {title}
        </Typography>
      ) : (
        children && (
          <Typography variant='h1' color='primary'>
            {children}
          </Typography>
        )
      )}
      {subtitle && <Typography color='text.secondary'>{subtitle}</Typography>}
    </Box>
  )
}

/**
 * The page props.
 */
interface PageProps extends PropsWithChildren, PageTitleProps {
  /**
   * Additional *responsive* content that is displayed to the left. The navigation
   * scrolls independently and is visible all the time or hidden in a drawer,
   * depending on screen width.
   */
  navigation?: ReactNode
  /**
   * Additional responsive content that is displayed right to the page content
   * depending on screen width.
   */
  sidebar?: ReactNode
  /**
   * The page content will fill all available horizontal space instead of a
   * centered layout with a max width. */
  fullwidth?: boolean
}

/**
 * Component that creates a page layout based on the passed content (`children`),
 * `navigation`, `sidebar` content, page `title`, `subtitle`, etc. Adds breadcrumbs and scroll aids.
 * Creates consistent layout for all pages in the app.
 *
 * Exposed classes that can be used for styling the component:
 *   NomadPage-navigation: the direct container for the passed `navigation` elements.
 */
export default function Page({
  navigation,
  sidebar,
  fullwidth,
  children,
  title,
  subtitle,
  sx = [],
}: PageProps & SxProps) {
  const theme = useTheme()
  const scrollRef = useRef<HTMLElement>(null)
  const showNavigationAsDrawer = useMediaQuery(theme.breakpoints.down('lg'))
  const [navigationOpen, setNavigationOpen] = useState(false)
  const handleOpenNavigation = () => setNavigationOpen(true)
  const handleCloseNavigation = () => setNavigationOpen(false)

  return (
    <Box
      sx={[
        {
          display: 'flex',
          flexDirection: 'row',
          height: '100%',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {navigation && (
        <NavigationContainer
          open={navigationOpen}
          onClose={handleCloseNavigation}
        >
          {navigation}
        </NavigationContainer>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          flexGrow: 1,
        }}
      >
        <Box
          data-testid='scroll-container'
          ref={scrollRef}
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            width: '100%',
          }}
        >
          <Container
            disableGutters
            sx={{padding: 2}}
            maxWidth={fullwidth ? false : 'lg'}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                gap: 2,
                alignItems: 'center',
              }}
            >
              {navigation && showNavigationAsDrawer && (
                <IconButton
                  data-testid='navigation-button'
                  sx={{marginLeft: '-6px'}}
                  color='primary'
                  size='small'
                  onClick={handleOpenNavigation}
                >
                  <MenuIcon />
                </IconButton>
              )}
              <Breadcrumbs />
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  xl: 'row',
                },
                gap: 4,
                width: '100%',
              }}
            >
              <Box sx={{flexGrow: 1}}>
                {title && <PageTitle title={title} subtitle={subtitle} />}
                {children}
              </Box>
              {sidebar && (
                <Box
                  sx={(theme) => ({
                    maxWidth: {
                      xl:
                        theme.breakpoints.values.xl -
                        theme.breakpoints.values.lg,
                    },
                  })}
                >
                  {sidebar}
                </Box>
              )}
            </Box>
          </Container>
        </Box>
        <ScrollTop targetRef={scrollRef} />
      </Box>
    </Box>
  )
}
