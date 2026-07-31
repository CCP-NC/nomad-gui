import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogProps,
  DialogTitle,
  Tooltip,
} from '@mui/material'
import {PropsWithChildren, useCallback, useState} from 'react'

import {assert} from '../../utils/utils'
import {SelectOptions} from './useSelect'

export type SelectDialogButtonProps<
  T extends React.ComponentType,
  S extends SelectOptions = SelectOptions,
> = {
  component: T
} & Omit<React.ComponentProps<T>, 'onSelect'> &
  PropsWithChildren &
  Omit<SelectDialogProps<S>, 'onCancel' | 'open'>

/**
 * A button that opens a `SelectDialog` when clicked.
 */
export function SelectDialogButton<
  T extends React.ComponentType,
  S extends SelectOptions = SelectOptions,
>({
  children,
  component,
  initialPath,
  title,
  description,
  selectButtonLabel,
  onSelect,
  selectOptions,
  ...buttonProps
}: SelectDialogButtonProps<T, S>) {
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
      <Tooltip title={title}>
        <Component {...buttonProps} onClick={handleClick}>
          {children}
        </Component>
      </Tooltip>
      <SelectDialog
        open={open}
        onCancel={handleClose}
        onSelect={handleSelect}
        selectOptions={selectOptions}
        initialPath={initialPath}
        title={title}
        description={description}
        selectButtonLabel={selectButtonLabel}
      />
    </>
  )
}

export type SelectDialogProps<S extends SelectOptions = SelectOptions> = {
  selectOptions?: S
  initialPath: string
  title?: string
  description?: string
  selectButtonLabel?: string
  onSelect?: (selectedPath: string) => void
  onCancel?: () => void
} & Omit<DialogProps, 'onSelect' | 'onClose'>

/**
 * A MUI dialog that allows to browse NOMAD entities and select a path to
 * a specific entity like a file, directory, entry, section, etc. Think
 * of it as the file picker dialog on your os.
 *
 * This component is ment to be composed in specialized components for
 * selecting specific entities.
 */
export function SelectDialog<S extends SelectOptions = SelectOptions>({
  selectOptions,
  initialPath,
  title,
  description,
  selectButtonLabel = 'Select',
  onSelect,
  onCancel,
  open,
  ...dialogProps
}: SelectDialogProps<S>) {
  const selectedPath = useState<string | undefined>(undefined)[0]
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
        {/* TODO: Implement a selection component and add it here.*/}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} title='Cancel'>
          Cancel
        </Button>
        <Button
          onClick={handleSelect}
          disabled={selectedPath === undefined}
          title='Select'
        >
          {selectButtonLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
