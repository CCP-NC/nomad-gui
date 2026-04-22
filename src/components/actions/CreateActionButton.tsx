import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  FormLabel,
  Grid,
  IconButton,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import {useEffect, useState} from 'react'

import {ActionSchema, useActionSchemas} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'
import ConfirmDialogTitle from '../dialogs/ConfirmDialogTitle'
import {ActionsIcon, ClearIcon} from '../misc/icons'
import PinnedItems from '../navigation/PinnedItems'
import {RecentItemProps} from '../navigation/RecentItems'
import RecentItems from '../navigation/RecentItems'
import {reorderableListItemHeight} from '../navigation/common'
import {PageActions} from '../page/PageActions'
import {useSnackbar} from '../snackbar/useSnackbar'
import {useUserStorage} from '../userStorage/useUserStorage'
import useRecent from '../userStorage/useUserStorageRecent'
import ActionForm from './ActionForm'
import ActionsTable from './ActionsTable'

type ActionSelectionItemProps = {
  id: string
  title: string
  onClick?: (id: string) => void
}

function ActionSelectionItem({id, title, onClick}: ActionSelectionItemProps) {
  const content = (
    <Typography
      variant='body2'
      sx={{
        fontWeight: 700,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {title}
    </Typography>
  )

  if (!onClick) {
    return (
      <Box
        sx={{display: 'flex', alignItems: 'center', px: 1.5, height: '100%'}}
      >
        {content}
      </Box>
    )
  }

  return (
    <Button
      fullWidth
      color='inherit'
      sx={{
        justifyContent: 'flex-start',
        textTransform: 'none',
        borderRadius: 0,
        p: 1.5,
      }}
      onClick={() => onClick(id)}
    >
      {content}
    </Button>
  )
}

function CreateActionButton({
  disabled = false,
  buttonLabel = 'Run action',
  hideTrigger = false,
  open: controlledOpen,
  onOpenChange,
  initialActionId,
  initialFormData,
  uploadId,
}: {
  disabled?: boolean
  buttonLabel?: string
  hideTrigger?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  initialActionId?: string
  initialFormData?: JSONObject
  uploadId?: string
}) {
  const actionFormId = 'create-action-form'
  const {data: schemas, isLoading} = useActionSchemas()
  const {showSnackbar} = useSnackbar()
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const [activeStep, setActiveStep] = useState(0)
  const [search, setSearch] = useState('')
  const [selectedAction, setSelectedAction] = useState<ActionSchema>()
  const [pinnedActionIdsRaw, setPinnedActionIds] =
    useUserStorage<string[]>('actions.pinned')
  const pinnedActionIds = pinnedActionIdsRaw ?? []
  const {
    recent: recentActions,
    add: addRecentAction,
    remove: removeRecentAction,
    reset: clearRecentActions,
  } = useRecent<RecentItemProps>('actions.recent')

  const nSteps = 2
  const selectableSchemas = schemas ?? []

  const setOpen = (nextOpen: boolean) => {
    if (controlledOpen === undefined) {
      setInternalOpen(nextOpen)
    }
    onOpenChange?.(nextOpen)
  }

  const togglePinnedAction = (id: string) => {
    setPinnedActionIds((prev) => {
      const arr = prev ?? []
      const index = arr.indexOf(id)
      return index >= 0
        ? [...arr.slice(0, index), ...arr.slice(index + 1)]
        : [...arr, id]
    })
  }

  const handleClose = () => {
    setOpen(false)
  }

  const resetForm = () => {
    setActiveStep(0)
    setSearch('')
    setSelectedAction(undefined)
  }

  useEffect(() => {
    if (!open || !schemas || !initialActionId) return
    const action = schemas.find(
      (schema) => schema.action_id === initialActionId,
    )
    if (action) {
      setSelectedAction(action)
      setActiveStep(1)
    }
  }, [open, schemas, initialActionId])

  const handleActionSelect = (action: ActionSchema) => {
    setSelectedAction(action)
  }

  const handleActionSelectById = (actionId: string) => {
    const action = selectableSchemas.find(
      (schema) => schema.action_id === actionId,
    )
    if (action) {
      handleActionSelect(action)
    }
  }

  const pinnedActions = selectableSchemas
    .filter((schema) => pinnedActionIds.includes(schema.action_id))
    .map((schema) => ({
      id: schema.action_id,
      title: schema.name || schema.action_id,
    }))

  const visibleRecentActions = recentActions.filter((item) =>
    selectableSchemas.some((schema) => schema.action_id === item.id),
  )

  const handleReorderPinnedActions = (items: {id: string}[]) => {
    setPinnedActionIds(items.map((item) => item.id))
  }

  const handleFormSuccess = (result: {action_instance_id: string}) => {
    if (selectedAction) {
      addRecentAction(selectedAction.action_id, {
        id: selectedAction.action_id,
        title: selectedAction.name || selectedAction.action_id,
        path: '',
        lastVisited: new Date(),
      })
    }
    showSnackbar(
      <>
        Action created.{' '}
        <Link
          href={`/actions/${result.action_instance_id}`}
          underline='always'
          color='inherit'
        >
          View action
        </Link>
      </>,
      {
      variant: 'success',
        duration: 9000,
      },
    )
    handleClose()
  }

  const handleFormError = (error: Error) => {
    showSnackbar(error.message, {variant: 'error', duration: 8000})
  }

  return (
    <>
      {!hideTrigger && (
        <Button
          variant='contained'
          disabled={disabled || isLoading || selectableSchemas.length === 0}
          onClick={() => setOpen(true)}
        >
          {buttonLabel}
        </Button>
      )}
      <Dialog
        open={open}
        fullWidth
        maxWidth='md'
        onClose={handleClose}
        slotProps={{transition: {onExited: resetForm}}}
      >
        <ConfirmDialogTitle
          title='Run action'
          subtitle={
            activeStep === 0
              ? 'Select an action to run'
              : 'Fill the action input to run.'
          }
          step={activeStep + 1}
          nSteps={nSteps}
        />
        <Divider />
        <DialogContent>
          {activeStep === 0 && (
            <>
              <FormControl required fullWidth sx={{mb: 2}}>
                <FormLabel>Selected action</FormLabel>
                <Box
                  sx={{
                    border: 1,
                    mt: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    height: reorderableListItemHeight,
                  }}
                >
                  {selectedAction ? (
                    <>
                      <Box sx={{flex: 1, overflow: 'hidden'}}>
                        <ActionSelectionItem
                          id={selectedAction.action_id}
                          title={
                            selectedAction.name || selectedAction.action_id
                          }
                        />
                      </Box>
                      <IconButton
                        size='small'
                        onClick={() => setSelectedAction(undefined)}
                        aria-label='Clear selection'
                      >
                        <ClearIcon fontSize='small' />
                      </IconButton>
                    </>
                  ) : (
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{px: 2, textAlign: 'center'}}
                    >
                      None selected
                    </Typography>
                  )}
                </Box>
              </FormControl>
              <Grid container spacing={2} sx={{mb: 2}}>
                <Grid size={{xs: 12, md: 6}}>
                  <PinnedItems
                    items={pinnedActions}
                    onUnpin={(item) => togglePinnedAction(item.id)}
                    onReorder={handleReorderPinnedActions}
                    onClearAll={() =>
                      pinnedActions.forEach((item) =>
                        togglePinnedAction(item.id),
                      )
                    }
                    itemLabel='actions'
                    renderItem={(item) => (
                      <ActionSelectionItem
                        id={item.id}
                        title={item.title}
                        onClick={handleActionSelectById}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{xs: 12, md: 6}}>
                  <RecentItems
                    items={visibleRecentActions}
                    onRemove={removeRecentAction}
                    onClear={clearRecentActions}
                    itemLabel='actions'
                    renderItem={(item) => (
                      <ActionSelectionItem
                        id={item.id}
                        title={item.title}
                        onClick={handleActionSelectById}
                      />
                    )}
                  />
                </Grid>
              </Grid>
              <PageActions
                icon={<ActionsIcon color='primary' />}
                title='All Actions'
              />
              <TextField
                fullWidth
                size='small'
                sx={{mb: 2}}
                placeholder='Search actions...'
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {selectableSchemas && (
                <ActionsTable
                  schemas={selectableSchemas}
                  pinnedActionIds={pinnedActionIds}
                  togglePinnedAction={togglePinnedAction}
                  globalFilter={search}
                  onSelect={handleActionSelect}
                  showGlobalFilter={false}
                  enableTopToolbar={false}
                />
              )}
            </>
          )}
          {activeStep === 1 && selectedAction && (
            <ActionForm
              formId={actionFormId}
              showFormActions={false}
              schema={selectedAction.json_schema}
              uiSchema={selectedAction.uiSchema}
              actionId={selectedAction.action_id}
              onCancel={handleClose}
              onSuccess={handleFormSuccess}
              onError={handleFormError}
              showSubmissionFeedback={false}
              formData={
                selectedAction.action_id === initialActionId
                  ? initialFormData
                  : uploadId && selectedAction.json_schema.properties?.upload_id
                    ? ({upload_id: uploadId} as JSONObject)
                    : undefined
              }
            />
          )}
        </DialogContent>
        {activeStep === 0 && (
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button disabled={!selectedAction} onClick={() => setActiveStep(1)}>
              Next
            </Button>
          </DialogActions>
        )}
        {activeStep === 1 && (
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={() => setActiveStep(0)}>Back</Button>
            <Button type='submit' form={actionFormId} variant='contained'>
              Run
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </>
  )
}

export default CreateActionButton
