import {Card, CardContent, Divider, Stack} from '@mui/material'

import Value from '../values/containers/Value'
import Id from '../values/primitives/Id'
import Text from '../values/primitives/Text'

type ProjectInfoCardProps = {
  owner: string
  projectId: string
  projectName: string
  onProjectNameChange: (name: string) => void
  onDescriptionChange: (description: string) => void
  description?: string
}

export default function ProjectInfo({
  owner,
  projectId,
  projectName,
  onProjectNameChange,
  onDescriptionChange,
  description,
}: ProjectInfoCardProps) {
  return (
    <Card>
      <CardContent>
        <Stack
          direction={{xs: 'column', md: 'row'}}
          spacing={3}
          alignItems='stretch'
          sx={{flexGrow: 1}}
        >
          <Stack spacing={2} sx={{flex: 2, minWidth: 0}}>
            <Value
              label='Project Name'
              value={projectName}
              onChange={onProjectNameChange}
              editable={true}
              fullWidth
              placeholder='Unnamed Project'
            >
              <Text />
            </Value>
            <Value
              label='Description'
              value={description || ''}
              onChange={onDescriptionChange}
              editable={true}
              fullWidth
            >
              <Text inputProps={{multiline: true, minRows: 3}} />
            </Value>
          </Stack>
          <Divider
            orientation='vertical'
            flexItem
            sx={{display: {xs: 'none', md: 'block'}}}
          />
          <Stack
            spacing={2}
            sx={{
              flex: 1,
              minWidth: 0,
              pl: {xs: 0, md: 3},
            }}
          >
            <Value label='Owner' editable={false} value={owner}>
              <Text />
            </Value>
            <Value label='Project ID' editable={false} value={projectId}>
              {/* Wrap instead of truncating, the column can be narrow. */}
              <Id copyable displayStringProps={{lines: 2}} />
            </Value>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
