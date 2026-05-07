import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material'
import {ReactNode, useCallback, useMemo, useState} from 'react'

import ExampleProject from './ExampleProject'
import {useInfo} from '../../hooks/useInfo'

type ExampleProjectEntry = {
  id: string
  entry_point_type: string
  category: string
  name: string
  description: string
  title: string
}

export function useCreateExampleProjectDialog(): {
  open: () => void
  dialog: ReactNode
  hasExampleProjects: boolean
} {
  const {data} = useInfo()
  const [isOpen, setIsOpen] = useState(false)

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])

  const exampleProjects = useMemo(() => {
    return (data?.plugin_entry_points || []).filter(
      (entry_point) => entry_point.entry_point_type === 'example_upload',
    ) as ExampleProjectEntry[]
  }, [data])

  const hasExampleProjects = exampleProjects.length > 0

  return {
    open,
    hasExampleProjects,
    dialog: (
      <Dialog open={isOpen} onClose={close}>
        <DialogTitle id='Uploads-dialogBox'>Select an example</DialogTitle>
        <DialogContent>
          <Stack spacing={4} maxHeight={800}>
            {exampleProjects.map((exampleProject) => (
              <ExampleProject
                key={exampleProject.id}
                id={exampleProject.id}
                title={exampleProject.title}
                description={exampleProject.description}
                close={close}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant='contained' color='primary' onClick={close}>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    ),
  }
}
