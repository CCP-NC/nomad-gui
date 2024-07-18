import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogProps,
  DialogTitle,
} from '@mui/material'
import {PropsWithChildren, useCallback, useState} from 'react'

import {filesRoute} from '../../pages/upload/uploadRoute'
import uploadsRoute from '../../pages/uploads/uploadsRoute'
import {assert} from '../../utils/utils'
import {LoadingIndicator} from '../app/App'
import ErrorMessage from '../app/ErrorMessage'
import Page from '../page/Page'
import MemoryRouter from '../routing/MemoryRouter'
import Outlet from '../routing/Outlet'
import loader from '../routing/loader'
import {RouteData} from '../routing/types'
import {
  SelectOptions,
  createSelectContextValue,
  selectContext,
} from './useSelect'

const rootRoute = {
  path: '',
  component: function Component() {
    return (
      <Box sx={{height: '70vh', position: 'relative'}}>
        <LoadingIndicator />
        <Outlet />
      </Box>
    )
  },
  errorCcomponent: function Component() {
    return (
      <Box sx={{height: '70vh', position: 'relative'}}>
        <Page fullwidth variant='dialog'>
          <ErrorMessage />
        </Page>
      </Box>
    )
  },
  children: [uploadsRoute],
}

export type SelectDialogButtonProps<T extends React.ComponentType> = {
  component: T
} & Omit<React.ComponentProps<T>, 'onSelect'> &
  PropsWithChildren &
  Omit<SelectDialogProps, 'onCancel' | 'open'>

/**
 * A button that opens a `SelectDialog` when clicked.
 */
export function SelectDialogButton<T extends React.ComponentType>({
  children,
  component,
  entity,
  initialPath,
  title,
  description,
  selectButtonLabel,
  onSelect,
  ...buttonProps
}: SelectDialogButtonProps<T>) {
  const Component = component as React.ComponentType<
    PropsWithChildren<typeof buttonProps> & {onClick: () => void}
  >
  const [open, setOpen] = useState(false)
  const handleClick = useCallback(() => setOpen(true), [setOpen])
  const handleClose = useCallback(() => setOpen(false), [setOpen])
  const handleSelect = useCallback(
    (path: string) => {
      setOpen(false)
      onSelect?.(path)
    },
    [setOpen, onSelect],
  )
  return (
    <>
      <Component {...buttonProps} title={title} onClick={handleClick}>
        {children}
      </Component>
      <SelectDialog
        open={open}
        onCancel={handleClose}
        onSelect={handleSelect}
        entity={entity}
        initialPath={initialPath}
        title={title}
        description={description}
        selectButtonLabel={selectButtonLabel}
      />
    </>
  )
}

export type SelectDialogProps = {
  initialPath: string

  title?: string
  description?: string
  selectButtonLabel?: string
  onSelect?: (selectedPath: string) => void
  onCancel?: () => void
} & SelectOptions &
  Omit<DialogProps, 'onSelect' | 'onClose'>

/**
 * A MUI dialog that allows to browse NOMAD entities and select a path to
 * a specific entity like a file, directory, entry, section, etc. Think
 * of it as the file picker dialog on your os.
 *
 * This component is ment to be composed in specialized components for
 * selecting specific entities.
 */
export function SelectDialog({
  entity,
  initialPath,
  title,
  description,
  selectButtonLabel = 'Select',
  onSelect,
  onCancel,
  open,
  ...dialogProps
}: SelectDialogProps) {
  const [selectedPath, setSelectedPath] = useState<string | undefined>(
    undefined,
  )
  const handleClose = useCallback(() => {
    onCancel?.()
  }, [onCancel])

  const handleSelect = useCallback(() => {
    assert(
      selectedPath !== undefined,
      'SelectedPath must be defined when select button is clicked.',
    )
    onSelect?.(selectedPath)
  }, [onSelect, selectedPath])

  // Force unmount the dialog when it is closed, Otherwise the
  // select state will be preserved when the dialog is reopened, what we
  // do not want.
  if (!open) {
    return null
  }

  return (
    <Dialog
      open={true}
      onClose={handleClose}
      fullWidth
      maxWidth='xl'
      {...dialogProps}
    >
      {title && <DialogTitle>{title}</DialogTitle>}
      {description && (
        <DialogContent>
          <DialogContentText>{description}</DialogContentText>
        </DialogContent>
      )}
      <DialogContent
        sx={(theme) => ({
          padding: 0,
          borderWidth: 1,
          borderStyle: 'solid',
          borderColor: theme.palette.divider,
          borderLeft: 'none',
          borderRight: 'none',
          backgroundColor: theme.palette.background.default,
        })}
      >
        <Select
          entity={entity}
          initialPath={initialPath}
          onChange={setSelectedPath}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} title='Cancel'>
          Cancel
        </Button>
        <Button onClick={handleSelect} disabled={!selectedPath} title='Select'>
          {selectButtonLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export type SelectProps = {
  initialPath: string
  onChange?: (selectedPath: string | undefined) => void
} & SelectOptions

/**
 * A component that allows to browse NOMAD entities and select a path to
 * a specific entity like a file, directory, entry, section, etc.
 */
export default function Select({entity, initialPath, onChange}: SelectProps) {
  const [path, setPath] = useState(initialPath)
  const selectContextValue = createSelectContextValue({entity})

  const handleNavigate = useCallback(
    ({location, fullMatch}: Pick<RouteData, 'location' | 'fullMatch'>) => {
      const leafMatch = fullMatch[fullMatch.length - 1]
      setPath(location)
      let matchesEntity = false
      if (entity === 'file') {
        matchesEntity = leafMatch.route.routeId === filesRoute.routeId
        matchesEntity &&= leafMatch.response?.m_is === 'File'
      } else if (entity === 'directory') {
        matchesEntity = leafMatch.route.routeId === filesRoute.routeId
        matchesEntity &&= leafMatch.response?.m_is === 'Directory'
      }

      onChange?.(matchesEntity ? location : undefined)
    },
    [setPath, onChange, entity],
  )

  return (
    <selectContext.Provider value={selectContextValue}>
      <MemoryRouter
        route={rootRoute}
        loader={loader}
        url={path}
        onNavigate={handleNavigate}
      />
    </selectContext.Provider>
  )
}
