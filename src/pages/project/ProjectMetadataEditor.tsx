import {Card, CardContent, Grid2} from '@mui/material'
import {useMemo} from 'react'

import {useAvailableRouteData} from '../../components/routing/useRouteData'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import List from '../../components/values/containers/List'
import Value from '../../components/values/containers/Value'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {assert} from '../../utils/utils'
import projectRoute from './projectRoute'

function AuthorList({data}: {data: ProjectResponse}) {
  assert(data.main_author !== undefined, 'project main_author is required')
  assert(data.coauthors !== undefined, 'project coauthors are required')
  const authors = [data.main_author, ...data.coauthors]
  // TODO: It might be better to use a special comma separated list layout
  // instead of a custom component. Especially, if this should be editable
  // as some point.
  return (
    <List
      direction='horizontal'
      label='Authors'
      value={authors.map((author) => author.name)}
      renderValue={() => <Text />}
    />
  )
}

export default function ProjectMetadataEditor() {
  const availableData = useAvailableRouteData(projectRoute)
  const data = useMemo(() => availableData || {}, [availableData])

  return availableData === undefined ? null : (
    <Card>
      <CardContent>
        <Grid2 container rowSpacing={2} columnSpacing={2}>
          <Grid2 size={6}>
            <Value value={data.upload_name} label='Project name' fullWidth>
              <Text />
              <CopyToClipboard />
            </Value>
          </Grid2>
          <Grid2 size={6}>
            <AuthorList data={data} />
          </Grid2>
        </Grid2>
      </CardContent>
    </Card>
  )
}
