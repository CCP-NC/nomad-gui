import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useLocation, useNavigate} from '@tanstack/react-router'
import {memo, useCallback, useMemo, useState} from 'react'

import {getActionSchemasQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {ActionCard} from '../../components/actions/ActionCard'
import ActionDialog from '../../components/actions/ActionDialog'
import ActionsTable from '../../components/actions/ActionsTable'
import PinPlaceholder from '../../components/misc/PinPlaceholder'
import {ActionsIcon, PinIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {useUserStorage} from '../../components/userStorage/useUserStorage'
import {ActionSchema} from '../../hooks/useActions'
import {Route} from '../../routes/actions/new'
import {JSONObject} from '../../utils/types'

type PinnedActionsProps = {
  pinnedActions: ActionSchema[]
  togglePinnedAction: (id: string) => void
  onClick: (id: string) => void
}

type NewActionLocationState = {
  recreateFormData?: JSONObject
}

function PinnedActions({
  pinnedActions,
  togglePinnedAction,
  onClick,
}: PinnedActionsProps) {
  return (
    <Grid container spacing={2}>
      {pinnedActions.map((action) => (
        <Grid key={action.action_id} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
          <ActionCard
            action={action}
            onPin={() => togglePinnedAction(action.action_id)}
            onClick={onClick}
          />
        </Grid>
      ))}
    </Grid>
  )
}

const CreateActionsPage = memo(function CreateActionsPage() {
  const api = useApi()
  const navigate = useNavigate()
  const location = useLocation()
  const {data: schemas} = useSuspenseQuery(getActionSchemasQuery(api!))
  const [pinnedActionsIdsRaw, setPinnedActionsIds] =
    useUserStorage<string[]>('actions.pinned')
  const pinnedActionsIds = useMemo(
    () => pinnedActionsIdsRaw ?? [],
    [pinnedActionsIdsRaw],
  )
  const togglePinnedAction = useCallback(
    (id: string) => {
      setPinnedActionsIds((prev) => {
        const arr = prev ?? []
        const index = arr.indexOf(id)
        return index >= 0
          ? [...arr.slice(0, index), ...arr.slice(index + 1)]
          : [...arr, id]
      })
    },
    [setPinnedActionsIds],
  )
  const {actionId} = Route.useSearch()
  const recreateFormData = (
    location.state as
      | (typeof location.state & NewActionLocationState)
      | undefined
  )?.recreateFormData
  const [selectedAction, setSelectedAction] = useState<
    ActionSchema | undefined
  >(schemas?.find((schema) => schema.action_id === actionId))

  const clearRecreateState = useCallback(() => {
    navigate({
      to: '/actions/new',
      search: {},
      replace: true,
      state: (prev) => {
        const next = {
          ...(prev as typeof prev & NewActionLocationState),
        }
        delete next.recreateFormData
        return next
      },
    })
  }, [navigate])

  const handleClose = useCallback(() => {
    setSelectedAction(undefined)
    if (actionId || recreateFormData) {
      clearRecreateState()
    }
  }, [actionId, clearRecreateState, recreateFormData])

  const handleSelectAction = useCallback(
    (action: ActionSchema) => {
      setSelectedAction(action)
      if (
        (actionId && action.action_id !== actionId) ||
        (recreateFormData && action.action_id !== actionId)
      ) {
        clearRecreateState()
      }
    },
    [actionId, clearRecreateState, recreateFormData],
  )

  const pinnedActions = useMemo(() => {
    return (
      schemas?.filter((schema) =>
        pinnedActionsIds.includes(schema.action_id),
      ) || []
    )
  }, [schemas, pinnedActionsIds])

  return (
    <Page>
      <PageHeader
        value='New Action'
        subtitle='To create a new action instance, please select one of the available actions below
            and fill out the form. The schema defines the inputs and parameters of
            the action.
          '
      />
      <PageContent>
        <PageActions
          icon={<PinIcon color='primary' />}
          title='Pinned Actions'
        />
        {pinnedActions?.length === 0 ? (
          <PinPlaceholder
            height={195}
            title='Pinned actions will appear here'
          />
        ) : (
          <PinnedActions
            pinnedActions={pinnedActions as ActionSchema[]}
            togglePinnedAction={togglePinnedAction}
            onClick={(action_id: string) => {
              const action = schemas?.find(
                (schema) => schema.action_id === action_id,
              )
              if (action) {
                handleSelectAction(action)
              }
            }}
          />
        )}
        <PageActions
          icon={<ActionsIcon color='primary' />}
          title='All Actions'
        />

        <Box sx={{mt: 2}}>
          {schemas && (
            <ActionsTable
              pinnedActionIds={pinnedActionsIds}
              togglePinnedAction={togglePinnedAction}
              schemas={schemas}
              onSelect={handleSelectAction}
            />
          )}
        </Box>
        <ActionDialog
          open={!!selectedAction}
          action={selectedAction as ActionSchema}
          onClose={handleClose}
          formData={
            selectedAction?.action_id === actionId
              ? recreateFormData
              : undefined
          }
        />
      </PageContent>
    </Page>
  )
})

export default CreateActionsPage
