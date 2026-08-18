import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material'
import {ReactNode, useCallback, useMemo, useState} from 'react'

import UploadLimitExceededDialog from '../../components/upload/UploadLimitExceededDialog'
import {useInfo} from '../../hooks/useInfo'
import {useUploadLimit} from '../../hooks/useUploadLimit'
import ExampleProject from './ExampleProject'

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
  const {isAtLimit} = useUploadLimit()
  const [isOpen, setIsOpen] = useState(false)
  const [isLimitExceededOpen, setIsLimitExceededOpen] = useState(false)

  const open = () => {
    if (isAtLimit) {
      setIsLimitExceededOpen(true)
      return
    }
    setIsOpen(true)
  }
  const close = useCallback(() => setIsOpen(false), [])
  const handleLimitExceeded = () => {
    close()
    setIsLimitExceededOpen(true)
  }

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
      <>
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
                  onLimitExceeded={handleLimitExceeded}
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
        <UploadLimitExceededDialog
          open={isLimitExceededOpen}
          onClose={() => setIsLimitExceededOpen(false)}
        />
      </>
    ),
  }
}
