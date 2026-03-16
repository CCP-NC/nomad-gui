import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useState} from 'react'

import useApi from '../../api/useApi'
import ActionNewButton from '../../components/actions/ActionNewButton'
import ActionsInstanceTable from '../../components/actions/ActionsInstanceTable'
import {HistoryIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {PageHeader} from '../../components/page/PageHeader'
import {getActionsQuery} from '../../hooks/useActions'
import ActionInstancePreviewDrawer from './ActionInstancePreviewDrawer'

const ActionsPage = memo(function AppsPage() {
  const api = useApi()
  const {data: actionResponse} = useSuspenseQuery(getActionsQuery(api))
  const [selectedActionInstanceId, setSelectedActionInstanceId] = useState<
    string | undefined
  >(undefined)

  const handleClosePreview = () => setSelectedActionInstanceId(undefined)

  return (
    <Page>
      <PageHeader
        value='NOMAD Actions'
        subtitle='NOMAD Actions are a powerful tool to automate tasks and workflows. You
            can create new actions, view the existing ones, and manage their
            execution.'
      />
      <PageContent>
        <PageActions
          icon={<HistoryIcon color='primary' />}
          title='Action History'
          primaryActions={<ActionNewButton />}
        />
        <ActionsInstanceTable
          actions={actionResponse}
          selectedActionInstanceId={selectedActionInstanceId}
          onSelectActionInstance={setSelectedActionInstanceId}
        />
      </PageContent>
      <ActionInstancePreviewDrawer
        instanceId={selectedActionInstanceId}
        open={!!selectedActionInstanceId}
        onClose={handleClosePreview}
      />
    </Page>
  )
})

export default ActionsPage
