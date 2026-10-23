import {
  Box,
  Button,
  Collapse,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {useMediaQuery, useTheme} from '@mui/system'
import {Resizable} from 're-resizable'
import {
  Dispatch,
  PropsWithChildren,
  ReactNode,
  SetStateAction,
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'

import {FileTreeIcon} from '../../components/misc/icons'
import {SIDEBAR_WIDTH} from '../../components/page/constants'
import useFillScrollport from '../../components/page/useFillScrollport'

/*
 * The frame of the archive tree, shared by the tree and its loading states so
 * that the archive page keeps the same layout while it loads.
 */

const MIN_TREE_WIDTH = 200
const MAX_TREE_WIDTH = 480

export const ARCHIVE_TREE_TITLE = 'Archive'

/**
 * Whether the tree is shown in a drawer. Evaluated on the first render
 * (`noSsr`), so that the layout does not change after mounting.
 */
export function useArchiveTreeDrawerMode() {
  const theme = useTheme()
  const isMobileSmall = useMediaQuery(theme.breakpoints.down('sm'), {
    noSsr: true,
  })
  const isMobileMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'), {
    noSsr: true,
  })
  return {
    isDrawerMode: isMobileSmall || isMobileMedium,
    isMobileSmall,
    isMobileMedium,
  }
}

type ArchiveTreeToggle = {
  /** Whether the tree column is expanded on larger screens. */
  isTreeExpanded: boolean
  setIsTreeExpanded: Dispatch<SetStateAction<boolean>>
  /** Whether the tree drawer is open on small screens. */
  isDrawerOpen: boolean
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>
}

const ArchiveTreeToggleContext = createContext<ArchiveTreeToggle | null>(null)

/**
 * Holds whether the tree is shown, so that the tree and the button that
 * expands it can live in different parts of the page.
 */
export function ArchiveTreeToggleProvider({children}: PropsWithChildren) {
  const [isTreeExpanded, setIsTreeExpanded] = useState(true)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const value = useMemo(
    () => ({isTreeExpanded, setIsTreeExpanded, isDrawerOpen, setIsDrawerOpen}),
    [isTreeExpanded, isDrawerOpen],
  )
  return (
    <ArchiveTreeToggleContext.Provider value={value}>
      {children}
    </ArchiveTreeToggleContext.Provider>
  )
}

export function useArchiveTreeToggle() {
  const toggle = useContext(ArchiveTreeToggleContext)
  if (!toggle) {
    throw new Error(
      'useArchiveTreeToggle must be used within an ArchiveTreeToggleProvider',
    )
  }
  return toggle
}

type ArchiveTreeFrameProps = PropsWithChildren<{
  width?: number
  onResize?: (delta: number) => void
}>

/**
 * The resizable, sticky column that holds the tree on larger screens. It
 * collapses away, including its spacing, when the tree is not expanded.
 */
export function ArchiveTreeFrame({
  width = SIDEBAR_WIDTH,
  onResize,
  children,
}: ArchiveTreeFrameProps) {
  const {isTreeExpanded} = useArchiveTreeToggle()
  const treeRef = useRef<HTMLDivElement>(null)
  useFillScrollport(treeRef)
  return (
    <Collapse
      in={isTreeExpanded}
      // the default collapsed size, `0px`, hides the collapsed tree; MUI does
      // not hide it for the number 0
      orientation='horizontal'
      sx={{
        flexShrink: 0,
        alignSelf: 'flex-start',
        position: 'sticky',
        top: 0,
        // The tree reaches down to the bottom of the screen without taking up
        // vertical space, see `useFillScrollport`.
        height: 0,
        overflowX: 'clip',
        overflowY: 'visible',
      }}
    >
      <Box sx={{pr: 2}}>
        <Box
          ref={treeRef}
          data-testid='archive-tree'
          sx={{
            display: 'flex',
            borderRight: 1,
            borderBottom: 1,
            mb: 2,
            borderColor: 'divider',
          }}
        >
          <Resizable
            size={{width, height: 'auto'}}
            minWidth={MIN_TREE_WIDTH}
            maxWidth={MAX_TREE_WIDTH}
            enable={{
              top: false,
              right: !!onResize,
              bottom: false,
              left: false,
              topRight: false,
              bottomRight: false,
              bottomLeft: false,
              topLeft: false,
            }}
            onResizeStop={(_event, _direction, _ref, d) => onResize?.(d.width)}
            handleStyles={{
              right: {width: 8, right: -4, cursor: 'col-resize'},
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {children}
          </Resizable>
        </Box>
      </Box>
    </Collapse>
  )
}

/**
 * The button that shows the tree, placed next to the page title: it opens the
 * tree drawer on small screens, and expands the collapsed tree on larger
 * screens. It is hidden while the tree column is expanded.
 */
export function ArchiveTreeExpandButton({disabled}: {disabled?: boolean}) {
  const {isDrawerMode} = useArchiveTreeDrawerMode()
  const {isTreeExpanded, setIsTreeExpanded, setIsDrawerOpen} =
    useArchiveTreeToggle()
  if (!isDrawerMode && isTreeExpanded) return null
  const button = (
    <Button
      variant='outlined'
      size='small'
      sx={{minWidth: 32, width: 32, height: 32, p: 0.5}}
      onClick={() =>
        isDrawerMode ? setIsDrawerOpen(true) : setIsTreeExpanded(true)
      }
      disabled={disabled}
      aria-label='Expand archive tree'
    >
      <FileTreeIcon />
    </Button>
  )
  return disabled ? (
    button
  ) : (
    <Tooltip title='Expand archive tree'>{button}</Tooltip>
  )
}

/** A row with the expand button of the tree before the page actions. */
export function ArchiveTreeActionsRow({
  disabled,
  children,
}: PropsWithChildren<{disabled?: boolean}>) {
  return (
    <Box sx={{display: 'flex', alignItems: 'center', gap: {xs: 1, sm: 2}}}>
      <ArchiveTreeExpandButton disabled={disabled} />
      <Box sx={{flex: 1, minWidth: 0}}>{children}</Box>
    </Box>
  )
}

/** The button in the tree header that collapses the tree. */
export function ArchiveTreeCollapseButton({disabled}: {disabled?: boolean}) {
  const {setIsTreeExpanded} = useArchiveTreeToggle()
  const button = (
    <IconButton
      onClick={() => setIsTreeExpanded(false)}
      disabled={disabled}
      aria-label='Collapse archive tree'
    >
      <FileTreeIcon />
    </IconButton>
  )
  return disabled ? (
    button
  ) : (
    <Tooltip title='Collapse archive tree'>{button}</Tooltip>
  )
}

/**
 * Tree content shown while the tree is not loaded. It has the same header as
 * the loaded tree (see `FilesTreeContent`), so that nothing moves once it loads.
 */
export function ArchiveTreeLoadingContent({
  message,
  headerAction,
}: {
  message?: ReactNode
  headerAction?: ReactNode
}) {
  return (
    <Box sx={{width: '100%'}}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          px: 2,
          py: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant='h4'>{ARCHIVE_TREE_TITLE}</Typography>
        {headerAction}
      </Box>
      {message ? (
        <Box sx={{p: 2, color: 'text.secondary'}}>{message}</Box>
      ) : (
        <Stack
          spacing={0.5}
          sx={{mt: 1, px: 2}}
          data-testid='archive-tree-loading'
        >
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} variant='text' height={28} />
          ))}
        </Stack>
      )}
    </Box>
  )
}

/** The archive tree while the page itself is loading. */
export function ArchiveTreeSkeleton() {
  const {isDrawerMode} = useArchiveTreeDrawerMode()
  if (isDrawerMode) return null
  return (
    <ArchiveTreeFrame>
      <ArchiveTreeLoadingContent
        headerAction={<ArchiveTreeCollapseButton disabled />}
      />
    </ArchiveTreeFrame>
  )
}
