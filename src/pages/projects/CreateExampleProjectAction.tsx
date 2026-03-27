import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

import {useCreateExampleProject} from '../../api/mutations'
import Markdown from '../../components/markdown/Markdown'
import {useInfo} from '../../hooks/useInfo'
import {UploadProcData} from '../../models/UploadProcDataQueryResponse'

type Props = {
  id: string
  title: string
  description: string
  close: () => void
}

const ExampleProject = ({id, title, description, close}: Props) => {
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

  const handleAdd = useCallback(async () => {
    const data = (await createExampleProjectMutation.mutateAsync(undefined, {
      onSuccess: () => {
        close()
      },
    })) as UploadProcData
    navigate({to: `/projects/${data.upload_id}`})
  }, [createExampleProjectMutation, navigate, close])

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

export default function CreateExampleProjectAction() {
  const {data} = useInfo()
  const [openDialog, setOpenDialog] = useState(false)

  const handleClick = useCallback(() => {
    setOpenDialog(true)
  }, [])

  const handleClose = useCallback(() => {
    setOpenDialog(false)
  }, [])

  type ExampleProject = {
    id: string
    entry_point_type: string
    category: string
    name: string
    description: string
    title: string
  }

  const exampleProjects = useMemo(() => {
    return (data?.plugin_entry_points || []).filter(
      (entry_point) => entry_point.entry_point_type === 'example_upload',
    ) as ExampleProject[]
  }, [data])

  const hasExampleProjects = exampleProjects.length > 0

  return (
    <>
      <Tooltip
        title={hasExampleProjects ? null : 'No example projects available'}
      >
        <span>
          <Button
            variant='outlined'
            color='primary'
            onClick={handleClick}
            disabled={!hasExampleProjects}
          >
            Add Example Project
          </Button>
        </span>
      </Tooltip>
      <Dialog open={openDialog} onClose={handleClose}>
        <DialogTitle id='Uploads-dialogBox'>Select an example</DialogTitle>
        <DialogContent>
          <Stack spacing={4} maxHeight={800}>
            {exampleProjects.map((exampleProject) => (
              <ExampleProject
                key={exampleProject.id}
                id={exampleProject.id}
                title={exampleProject.title}
                description={exampleProject.description}
                close={handleClose}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant='contained' color='primary' onClick={handleClose}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
