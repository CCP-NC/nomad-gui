import {Alert, CircularProgress} from '@mui/material'
import {memo} from 'react'

import ActionNewButton from '../../components/actions/ActionNewButton'
import ActionsInstanceTable from '../../components/actions/ActionsInstanceTable'
import SearchField from '../../components/misc/SearchField'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {useActionResponse} from '../../hooks/useActions'

const ActionsPage = memo(function AppsPage() {
  const {data: actionResponse, isLoading, isError, error} = useActionResponse()

  return (
    <Page
      title='NOMAD Actions'
      subtitle='NOMAD Actions are a powerful tool to automate tasks and workflows. You
        can create new actions, view the existing ones, and manage their
        execution.'
    >
      {isLoading && <CircularProgress />}
      {isError && <Alert severity='error'>{error.message}</Alert>}
      {actionResponse && (
        <>
          <TableActions
            sx={{mt: 2}}
            title={
              <PageTitle variant='h2' sx={{mt: 0, mb: 0}}>
                Action History
              </PageTitle>
            }
            primaryActions={<ActionNewButton />}
            search={<SearchField placeholder='Search actions' />}
          />
          <ActionsInstanceTable actions={actionResponse} />
        </>
      )}
    </Page>
  )
})

export default ActionsPage
