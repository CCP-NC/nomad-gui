import {Alert, Box, CircularProgress, Grid2 as Grid} from '@mui/material'
import {memo, useMemo, useState} from 'react'

import {ActionCard} from '../../components/actions/ActionCard'
import ActionDialog from '../../components/actions/ActionDialog'
import ActionsTable from '../../components/actions/ActionsTable'
import PinPlaceholder from '../../components/misc/PinPlaceholder'
import SearchField from '../../components/misc/SearchField'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {useActionSchemas} from '../../hooks/useActions'
import {ActionSchema} from '../../hooks/useActions'
import usePinned from '../../hooks/usePinned'

type PinnedActionsProps = {
  pinnedActions: ActionSchema[]
  togglePinnedAction: (id: string) => void
  onClick: (id: string) => void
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
  const {data: schemas, isLoading, isError, error} = useActionSchemas()
  const [pinnedActionsIds, togglePinnedAction] = usePinned('actions')
  const [globalFilter, setGlobalFilter] = useState('')
  const [selectedAction, setSelectedAction] = useState<ActionSchema>()
  const handleClose = () => setSelectedAction(undefined)

  const pinnedActions = useMemo(() => {
    return (
      schemas?.filter((schema) =>
        pinnedActionsIds.includes(schema.action_id),
      ) || []
    )
  }, [schemas, pinnedActionsIds])

  return (
    <Page
      title='New Action'
      subtitle='To create a new action instance, please select one of the available actions below
        and fill out the form. The schema defines the inputs and parameters of
        the action.
      '
    >
      {isLoading ? (
        <CircularProgress />
      ) : (
        <>
          <PageTitle variant='h2' sx={{mt: 2}}>
            Pinned Actions
          </PageTitle>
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
                setSelectedAction(
                  schemas?.find((schema) => schema.action_id === action_id),
                )
              }}
            />
          )}
          {isError && <Alert severity='error'>{error.message}</Alert>}
          <TableActions
            sx={{mt: 2}}
            title={
              <PageTitle variant='h2' sx={{mt: 0, mb: 0}}>
                Available Actions
              </PageTitle>
            }
            search={
              <SearchField
                placeholder='Search actions'
                value={globalFilter}
                onChange={(event) => setGlobalFilter(event.target.value)}
                onClear={() => setGlobalFilter('')}
              />
            }
          />

          <Box sx={{mt: 2}}>
            {schemas && (
              <ActionsTable
                pinnedActionIds={pinnedActionsIds}
                togglePinnedAction={togglePinnedAction}
                schemas={schemas}
                globalFilter={globalFilter}
                onSelect={setSelectedAction}
              />
            )}
          </Box>
        </>
      )}
      <ActionDialog
        open={!!selectedAction}
        action={selectedAction as ActionSchema}
        onClose={handleClose}
      />
    </Page>
  )
})

export default CreateActionsPage
