import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {MouseEvent, ReactNode, useState} from 'react'

import {Section} from '../../utils/metainfo'
import JsonViewer from '../fileviewer/JsonViewer'
import {CodeIcon, MoreVertIcon, SchemaIcon} from '../misc/icons'
import {useSchemaDrawer} from './SchemaDrawerContext'
import {useArchiveProperty} from './useArchive'

export type SectionInspectActionsProps = {
  path: string
  definition?: Section
  sourceOverride?: unknown
  variant?: 'icons' | 'menu' | 'responsive'
  menuActions?: {label: string; icon?: ReactNode; onClick: () => void}[]
}

/** Section inspection tools, with optional actions before the mobile menu items. */
export default function SectionInspectActions({
  path,
  definition,
  sourceOverride,
  variant = 'responsive',
  menuActions = [],
}: SectionInspectActionsProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const useMenu = variant === 'menu' || (variant === 'responsive' && isMobile)
  const {source} = useArchiveProperty(path)
  const schemaDrawer = useSchemaDrawer()
  const [jsonOpen, setJsonOpen] = useState(false)
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null)
  const menuOpen = Boolean(menuAnchorEl)

  const handleMenuClick = (event: MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setMenuAnchorEl(null)
  }

  const handleOpenJson = () => {
    handleMenuClose()
    setJsonOpen(true)
  }

  const handleOpenSchema = () => {
    handleMenuClose()
    if (definition && schemaDrawer) {
      schemaDrawer.openSchemaDrawer(definition)
    }
  }

  const hasSchema = Boolean(definition && schemaDrawer)

  return (
    <>
      {useMenu ? (
        <>
          <Tooltip title='More options'>
            <IconButton
              size='small'
              aria-label='More options'
              aria-haspopup='true'
              aria-expanded={menuOpen}
              onClick={handleMenuClick}
            >
              <MoreVertIcon fontSize='small' />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={menuAnchorEl}
            open={menuOpen}
            onClose={handleMenuClose}
            anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
            transformOrigin={{vertical: 'top', horizontal: 'right'}}
          >
            {menuActions.map(({label, icon, onClick}) => (
              <MenuItem
                key={label}
                onClick={() => {
                  handleMenuClose()
                  onClick()
                }}
              >
                {icon && <ListItemIcon>{icon}</ListItemIcon>}
                <ListItemText>{label}</ListItemText>
              </MenuItem>
            ))}
            <MenuItem onClick={handleOpenJson}>
              <ListItemIcon>
                <CodeIcon fontSize='small' />
              </ListItemIcon>
              <ListItemText>View JSON</ListItemText>
            </MenuItem>
            {hasSchema && (
              <MenuItem onClick={handleOpenSchema}>
                <ListItemIcon>
                  <SchemaIcon fontSize='small' />
                </ListItemIcon>
                <ListItemText>View section schema</ListItemText>
              </MenuItem>
            )}
          </Menu>
        </>
      ) : (
        <Box
          role='group'
          aria-label='Section inspection'
          sx={{display: 'flex', alignItems: 'center', gap: 0.5}}
        >
          <Tooltip title='View JSON'>
            <IconButton
              size='small'
              aria-label='View JSON'
              tabIndex={0}
              onClick={() => setJsonOpen(true)}
            >
              <CodeIcon />
            </IconButton>
          </Tooltip>
          {hasSchema && (
            <Tooltip title='View section schema'>
              <IconButton
                size='small'
                aria-label='View section schema'
                tabIndex={0}
                onClick={handleOpenSchema}
              >
                <SchemaIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )}
      <Dialog
        open={jsonOpen}
        onClose={() => setJsonOpen(false)}
        maxWidth='md'
        fullWidth
      >
        <DialogTitle>JSON Source</DialogTitle>
        <DialogContent>
          <JsonViewer
            value={sourceOverride ?? source}
            defaultInspectDepth={1}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJsonOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
