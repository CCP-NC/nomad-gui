import {Box, Grid} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useMemo, useState} from 'react'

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
  const api = useApi()
  const {data: schemas} = useSuspenseQuery(getActionSchemasQuery(api!))
  const [pinnedActionsIds, togglePinnedAction] = usePinned('actions')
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
              setSelectedAction(
                schemas?.find((schema) => schema.action_id === action_id),
              )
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
              onSelect={setSelectedAction}
            />
          )}
        </Box>
        <ActionDialog
          open={!!selectedAction}
          action={selectedAction as ActionSchema}
          onClose={handleClose}
        />
      </PageContent>
    </Page>
  )
})

export default CreateActionsPage
