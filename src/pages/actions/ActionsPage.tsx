import {useSuspenseQuery} from '@tanstack/react-query'
import {memo} from 'react'

import ActionNewButton from '../../components/actions/ActionNewButton'
import ActionsInstanceTable from '../../components/actions/ActionsInstanceTable'
import SearchField from '../../components/misc/SearchField'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {getActionsQuery} from '../../hooks/useActions'
import useApi from '../../hooks/useApi'

const ActionsPage = memo(function AppsPage() {
  const api = useApi()
  const {data: actionResponse} = useSuspenseQuery(getActionsQuery(api))

  return (
    <Page
      title='NOMAD Actions'
      subtitle='NOMAD Actions are a powerful tool to automate tasks and workflows. You
        can create new actions, view the existing ones, and manage their
        execution.'
    >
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
    </Page>
  )
})

export default ActionsPage
