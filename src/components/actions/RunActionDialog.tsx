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
  Link,
} from '@mui/material'
import {useRouter} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import {ActionSchema, useActionSchemas} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'
import ConfirmDialogTitle from '../dialogs/ConfirmDialogTitle'
import {ActionsIcon} from '../misc/icons'
import {RecentItemProps} from '../navigation/RecentItems'
import {reorderableListItemHeight} from '../navigation/common'
import {PageActions} from '../page/PageActions'
import {useSnackbar} from '../snackbar/useSnackbar'
import {useUserStoragePinned} from '../userStorage/useUserStoragePinned'
import useRecent from '../userStorage/useUserStorageRecent'
import ActionForm from './ActionForm'
import ActionsList from './ActionsList'
import PinnedAction, {PinnedActionProps} from './PinnedAction'
import PinnedActions from './PinnedActions'
import RecentActions from './RecentActions'

export interface RunActionDialogProps {
  open: boolean
  onClose: () => void
  initialActionId?: string
  initialFormData?: JSONObject
  initialActionInstanceId?: string
  uploadId?: string
}

export default function RunActionDialog({
  open,
  onClose,
  initialActionId,
  initialFormData,
  initialActionInstanceId,
  uploadId,
}: RunActionDialogProps) {
  const router = useRouter()
  const actionFormId = 'create-action-form'
  const {data: schemas} = useActionSchemas()
  const {showSnackbar, showError} = useSnackbar()
  const [activeStep, setActiveStep] = useState(0)
  const [selectedAction, setSelectedAction] = useState<ActionSchema>()
  const [pinnedActions, togglePinnedAction] =
    useUserStoragePinned<PinnedActionProps>('actions.pinned')
  const {add: addRecentAction} = useRecent<RecentItemProps>('actions.recent')

  const nSteps = 2
  const selectableSchemas = schemas ?? []

  const resetForm = () => {
    setActiveStep(0)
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

  const handleBack = () => {
    setActiveStep((step) => step - 1)
  }

  const handleNext = () => {
    setActiveStep((step) => step + 1)
  }

  const handleActionSelect = (action: ActionSchema) => {
    setSelectedAction(action)
    handleNext()
  }

  const handleActionSelectById = ({id}: {id: string}) => {
    const action = selectableSchemas.find((schema) => schema.action_id === id)
    if (action) {
      handleActionSelect(action)
    } else {
      showError(
        'The selected action could not be found. It may have been deleted or renamed.',
      )
    }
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
    const actionUrl = router.buildLocation({
      to: '/actions/$instanceId',
      params: {instanceId: result.action_instance_id},
    }).href
    showSnackbar(
      <>
        Action created.{' '}
        <Link
          href={actionUrl}
          underline='always'
          color='inherit'
          onClick={(event: React.MouseEvent) => {
            event.preventDefault()
            void router.navigate({
              to: '/actions/$instanceId',
              params: {instanceId: result.action_instance_id},
            })
          }}
        >
          View action
        </Link>
      </>,
      {
        variant: 'success',
        duration: 9000,
      },
    )
    onClose()
  }

  const handleFormError = (error: Error) => {
    showSnackbar(error.message, {variant: 'error', duration: 8000})
  }

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth='md'
      onClose={onClose}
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
            <Grid container columnSpacing={2}>
              <Grid size={{xs: 12, md: 6}}>
                <PinnedActions onSelect={handleActionSelectById} />
              </Grid>
              <Grid size={{xs: 12, md: 6}}>
                <RecentActions onSelect={handleActionSelectById} />
              </Grid>
            </Grid>
            <PageActions
              icon={<ActionsIcon color='primary' />}
              title='All Actions'
            />
            {selectableSchemas && (
              <ActionsList
                schemas={selectableSchemas}
                pinnedActionIds={pinnedActions.map((action) => action.id)}
                togglePinnedAction={(id) => {
                  const schema = selectableSchemas.find(
                    (candidate) => candidate.action_id === id,
                  )
                  togglePinnedAction({id, title: schema?.name || id})
                }}
                onSelect={handleActionSelect}
              />
            )}
          </>
        )}
        {activeStep === 1 && selectedAction && (
          <>
            <FormControl fullWidth sx={{mb: 2}}>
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
                <Box sx={{flex: 1, overflow: 'hidden'}}>
                  <PinnedAction
                    id={selectedAction.action_id}
                    title={selectedAction.name || selectedAction.action_id}
                  />
                </Box>
              </Box>
            </FormControl>
            <ActionForm
              formId={actionFormId}
              showFormActions={false}
              schema={selectedAction.json_schema}
              uiSchema={selectedAction.uiSchema}
              actionId={selectedAction.action_id}
              sourceActionInstanceId={
                selectedAction.action_id === initialActionId
                  ? initialActionInstanceId
                  : undefined
              }
              onCancel={onClose}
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
          </>
        )}
      </DialogContent>
      {activeStep === 0 && (
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={!selectedAction} onClick={handleNext}>
            Next
          </Button>
        </DialogActions>
      )}
      {activeStep === 1 && (
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={handleBack}>Back</Button>
          <Button type='submit' form={actionFormId} variant='contained'>
            Run
          </Button>
        </DialogActions>
      )}
    </Dialog>
  )
}
