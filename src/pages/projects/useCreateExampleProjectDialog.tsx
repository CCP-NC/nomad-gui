import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {ReactNode, useState} from 'react'

import {useCreateExampleProject} from '../../api/mutations'
import GridView from '../../components/grid/GridView'
import SearchField from '../../components/misc/SearchField'
import TableFilterChip from '../../components/misc/TableFilterChip'
import UploadLimitExceededDialog from '../../components/upload/UploadLimitExceededDialog'
import {isUploadLimitExceededError} from '../../components/upload/uploadErrors'
import {useInfo} from '../../hooks/useInfo'
import {useUploadLimit} from '../../hooks/useUploadLimit'
import ExampleProject from './ExampleProject'

type ExampleProjectEntry = {
  id: string
  category: string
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
  const [selectedProjectId, setSelectedProjectId] = useState<string>()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const navigate = useNavigate()

  const open = () => {
    if (isAtLimit) {
      setIsLimitExceededOpen(true)
      return
    }
    setIsOpen(true)
  }
  const close = () => {
    setIsOpen(false)
    setSelectedProjectId(undefined)
    setSearchTerm('')
    setSelectedCategories([])
  }
  const handleLimitExceeded = () => {
    close()
    setIsLimitExceededOpen(true)
  }

  const exampleProjects = (data?.plugin_entry_points || []).filter(
    (entry_point) => entry_point.entry_point_type === 'example_upload',
  ) as ExampleProjectEntry[]

  const hasExampleProjects = exampleProjects.length > 0
  const categoryCounts = (() => {
    const counts = new Map<string, number>()
    exampleProjects.forEach(({category}) => {
      if (category) counts.set(category, (counts.get(category) ?? 0) + 1)
    })
    return Array.from(counts).sort(([a], [b]) => a.localeCompare(b))
  })()
  const needle = searchTerm.trim().toLowerCase()
  const filteredExampleProjects = exampleProjects.filter(
    (exampleProject) =>
      (selectedCategories.length === 0 ||
        selectedCategories.includes(exampleProject.category)) &&
      (!needle ||
        [exampleProject.title, exampleProject.description].some((text) =>
          text.toLowerCase().includes(needle),
        )),
  )
  const selectedExampleProject = exampleProjects.find(
    (exampleProject) => exampleProject.id === selectedProjectId,
  )
  const createExampleProjectMutation = useCreateExampleProject(
    selectedProjectId ?? '',
  )

  const handleAdd = async () => {
    if (!selectedProjectId) return

    try {
      const data = await createExampleProjectMutation.mutateAsync()
      close()
      navigate({to: `/projects/${data.upload_id}`})
    } catch (error) {
      if (isUploadLimitExceededError(error)) handleLimitExceeded()
    }
  }

  return {
    open,
    hasExampleProjects,
    dialog: (
      <>
        <Dialog
          open={isOpen}
          onClose={close}
          fullWidth
          maxWidth='md'
          aria-labelledby='Uploads-dialogBox'
        >
          <DialogTitle id='Uploads-dialogBox' sx={{pb: 1.5}}>
            Select an example
            <Typography
              component='span'
              variant='body2'
              color='text.secondary'
              sx={{display: 'block', mt: 0.5}}
            >
              Pre-built uploads you can add to your projects to explore how
              NOMAD works.
            </Typography>
          </DialogTitle>
          <Divider />
          <DialogContent
            sx={{
              height: '70vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              pt: 2,
              pb: 0,
            }}
          >
            <SearchField
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value)
                setSelectedProjectId(undefined)
              }}
              onClear={() => {
                setSearchTerm('')
                setSelectedProjectId(undefined)
              }}
              placeholder='Search example by name or description'
              sx={{mb: 1.5}}
            />
            {categoryCounts.length > 0 && (
              <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5}}>
                {categoryCounts.map(([category, count]) => (
                  <TableFilterChip
                    key={category}
                    label={category}
                    value={count}
                    selected={selectedCategories.includes(category)}
                    onClick={() => {
                      setSelectedProjectId(undefined)
                      setSelectedCategories((current) =>
                        current.includes(category)
                          ? current.filter((item) => item !== category)
                          : [...current, category],
                      )
                    }}
                  />
                ))}
              </Box>
            )}
            <Divider sx={{mx: -3, mb: 1.5}} />
            <Box sx={{flex: 1, minHeight: 0, overflowY: 'auto', pr: 1}}>
              <GridView
                data={filteredExampleProjects}
                getKey={(exampleProject) => exampleProject.id}
                size={{xs: 12, sm: 6}}
                placeholder='No matching example projects'
                render={(exampleProject) => (
                  <ExampleProject
                    title={exampleProject.title}
                    description={exampleProject.description}
                    selected={selectedProjectId === exampleProject.id}
                    onSelect={() => setSelectedProjectId(exampleProject.id)}
                  />
                )}
              />
            </Box>
            <Divider sx={{mx: -3, mt: 2}} />
          </DialogContent>
          <DialogActions sx={{px: 3}}>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{mr: 'auto', fontStyle: 'italic', overflowWrap: 'anywhere'}}
            >
              {selectedExampleProject
                ? `Selected: ${selectedExampleProject.title}`
                : 'None selected'}
            </Typography>
            <Button variant='text' onClick={close}>
              Cancel
            </Button>
            <Button
              variant='contained'
              onClick={handleAdd}
              disabled={
                !selectedProjectId || createExampleProjectMutation.isPending
              }
            >
              Add example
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
