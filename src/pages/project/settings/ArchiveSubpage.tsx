import {useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {PublishIcon} from '../../../components/misc/icons'
import {PageActions} from '../../../components/page/PageActions'
import ArchiveProjectCard from '../../../components/projectSettings/ArchiveProject'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function ArchiveSubpage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const [, setError] = useState<string | null>(null)

  const {viewer_groups} = data
  const isVisibleForAll = viewer_groups?.includes('all') ?? false

  const handlePublishComplete = (error: string | null) => {
    setError(error)
    if (!error) {
      window.location.reload()
    }
  }

  return (
    <>
      <PageActions title='Archive' icon={<PublishIcon color='primary' />} />
      <ArchiveProjectCard
        project={data}
        isVisibleForAll={isVisibleForAll}
        onPublishComplete={handlePublishComplete}
      />
    </>
  )
}
