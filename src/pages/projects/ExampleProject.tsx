import {Box, Button, Typography} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useMemo} from 'react'

import {useCreateExampleProject} from '../../api/mutations'
import Markdown from '../../components/markdown/Markdown'
import {isUploadLimitExceededError} from '../../components/upload/uploadErrors'
import {UploadProcData} from '../../models/UploadProcDataQueryResponse'

type ExampleProjectProps = {
  id: string
  title: string
  description: string
  close: () => void
  onLimitExceeded: () => void
}

const ExampleProject = ({
  id,
  title,
  description,
  close,
  onLimitExceeded,
}: ExampleProjectProps) => {
  const createExampleProjectMutation = useCreateExampleProject(id)
  const navigate = useNavigate()
  const normalizedDescription = useMemo(
    () =>
      description
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => line.replace(/^\s{4,}/, ''))
        .join('\n')
        .trim(),
    [description],
  )

  const handleAdd = async () => {
    try {
      const data = (await createExampleProjectMutation.mutateAsync(undefined, {
        onSuccess: () => {
          close()
        },
      })) as UploadProcData
      navigate({to: `/projects/${data.upload_id}`})
    } catch (error) {
      if (isUploadLimitExceededError(error)) onLimitExceeded()
    }
  }

  return (
    <>
      <Typography variant='h3'>{title}</Typography>
      <Box
        display='flex'
        flexDirection='row'
        width='100%'
        marginBottom={2}
        alignItems='flex-start'
      >
        <Box flex={1} minWidth={0} marginRight={2}>
          <Markdown content={normalizedDescription} />
        </Box>
        <Button
          variant='contained'
          color='primary'
          size='small'
          sx={{flexShrink: 0, marginLeft: 'auto'}}
          onClick={handleAdd}
        >
          add
        </Button>
      </Box>
    </>
  )
}

export default ExampleProject
