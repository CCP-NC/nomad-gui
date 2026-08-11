import {Box, Card, CardContent, Stack, TextField} from '@mui/material'
import React, {useCallback} from 'react'

import CopyToClipboardAction from '../values/actions/CopyToClipboardAction'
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
  const handleNameChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onProjectNameChange(event.target.value)
    },
    [onProjectNameChange],
  )
  const handleDescriptionChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onDescriptionChange(event.target.value)
    },
    [onDescriptionChange],
  )

  return (
    <Card>
      <CardContent>
        <Stack gap={2}>
          <Box>
            <TextField
              label='Project Name'
              placeholder='Enter your project name'
              fullWidth
              variant='outlined'
              value={projectName}
              onChange={handleNameChange}
            />
          </Box>

          <Box>
            <TextField
              label='Description'
              fullWidth
              multiline
              minRows={5}
              maxRows={10}
              value={description || ''}
              onChange={handleDescriptionChange}
            />
          </Box>

          <Box>
            <Value value={owner} label='Owner'>
              <Text />
            </Value>
          </Box>

          <Box>
            <Value
              value={projectId}
              label='Project ID'
              labelActions={
                <CopyToClipboardAction
                  tooltipProps={{enterDelay: 0, leaveDelay: 0}}
                />
              }
            >
              <Id abbreviated />
            </Value>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
