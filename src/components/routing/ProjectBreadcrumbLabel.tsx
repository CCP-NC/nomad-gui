import {Skeleton} from '@mui/material'
import {useQuery} from '@tanstack/react-query'

import {getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'

export default function ProjectBreadcrumbLabel({
  projectId,
}: {
  projectId: string
}) {
  const api = useApi()
  const {data, isError, isFetched} = useQuery({
    ...getProjectOptions(api!, projectId, true),
    enabled: Boolean(api),
  })

  const name = data?.upload_name
  if (name) {
    return name
  }

  if (!api || isError || isFetched) {
    return projectId
  }

  return (
    <Skeleton
      variant='text'
      width='10ch'
      sx={{display: 'inline-block', fontSize: 'inherit'}}
    />
  )
}
