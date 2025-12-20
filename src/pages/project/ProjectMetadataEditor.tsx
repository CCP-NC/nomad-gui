import {Card, Grid} from '@mui/material'

import Value from '../../components/values/containers/Value'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {assert} from '../../utils/utils'

function AuthorList({data}: {data: ProjectResponse}) {
  assert(data.main_author !== undefined, 'project main_author is required')
  assert(data.coauthors !== undefined, 'project coauthors are required')
  const authors = [data.main_author, ...data.coauthors]
  return (
    <Value
      value={authors.map((author) => author.name).join(', ')}
      label='Authors'
      fullWidth
    >
      <Text />
    </Value>
  )
}

export default function ProjectMetadataEditor({
  data,
}: {
  data?: ProjectResponse
}) {
  return data === undefined ? null : (
    <Card sx={{py: 1.5, px: 2}}>
      <Grid container rowSpacing={2} columnSpacing={2}>
        <Grid size={6}>
          <Value value={data.upload_name} label='Project name' fullWidth>
            <Text />
          </Value>
        </Grid>
        <Grid size={6}>
          <AuthorList data={data} />
        </Grid>
      </Grid>
    </Card>
  )
}
