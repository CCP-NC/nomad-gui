import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material'
import React from 'react'

import {Section} from '../../utils/metainfo'
import {WarningListBox} from '../WarningListBox'
import {getDefinitionChoiceLabel} from './utils'

interface SubSectionSchemaSwitcherProps {
  schemaMenuAnchor: HTMLElement | null
  onSchemaMenuClose: () => void
  inheritingSectionChoices: Section[]
  selectedDefinitionRef: string
  onSubtypeChoice: (definition: Section) => void
  pendingDefinition: Section | null
  isPendingBrowsing: boolean
  onCloseDialog: () => void
  onConfirmBrowsing: () => void
  onApplyChange: (definition: Section) => void
}

export function SubSectionSchemaSwitcher({
  schemaMenuAnchor,
  onSchemaMenuClose,
  inheritingSectionChoices,
  selectedDefinitionRef,
  onSubtypeChoice,
  pendingDefinition,
  isPendingBrowsing,
  onCloseDialog,
  onConfirmBrowsing,
  onApplyChange,
}: SubSectionSchemaSwitcherProps) {
  return (
    <>
      <Menu
        anchorEl={schemaMenuAnchor}
        open={!!schemaMenuAnchor}
        onClose={onSchemaMenuClose}
      >
        {inheritingSectionChoices.map((choice) => (
          <MenuItem
            key={choice.m_def}
            selected={choice.m_def === selectedDefinitionRef}
            onClick={() => onSubtypeChoice(choice)}
          >
            {getDefinitionChoiceLabel(choice)}
          </MenuItem>
        ))}
      </Menu>

      <Dialog
        open={!!pendingDefinition || isPendingBrowsing}
        onClose={onCloseDialog}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Change subsection?</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>
              This action is permanent and cannot be undone.
            </Typography>
            <WarningListBox
              texts={[
                "Switching subsections will discard all data you've entered",
                'This cannot be undone',
              ]}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onCloseDialog} variant='outlined'>
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={() => {
              if (pendingDefinition) {
                onApplyChange(pendingDefinition)
                return
              }
              onConfirmBrowsing()
            }}
          >
            {pendingDefinition ? 'Discard & switch' : 'Continue'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
