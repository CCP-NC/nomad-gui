import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {memo, useCallback, useEffect, useState} from 'react'

import {useEditProjectIncludedEntries} from '../../api/mutations'
import {ProjectsResponse, getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import IncludedProjectsTable from '../projectSettings/IncludedProjectsTable'
import {useSnackbar} from '../snackbar/useSnackbar'
import SearchProject from './SearchProject'

export interface SimpleIncludedEntriesQuery {
  upload_id?: {any?: string[]}
}

export interface IncludedEntriesDialogProps {
  open: boolean
  onClose: () => void
  projectId: string
}

const IncludedEntriesDialog = memo(
  ({open, onClose, projectId}: IncludedEntriesDialogProps) => {
    const api = useApi()
    const {data: rootProject} = useSuspenseQuery(
      getProjectOptions(api!, projectId),
    )
    const [includedProjects, setIncludedProjects] = useState<ProjectResponse[]>(
      [],
    )
    const {mutateAsync: editProjectIncludedEntries, isPending: isSaving} =
      useEditProjectIncludedEntries()
    const [selectedIncludedProject, setSelectedIncludedProject] =
      useState<ProjectResponse | null>(null)
    const {showError} = useSnackbar()

    const [isValidating, setIsValidating] = useState(false)
    const [numUnpublished, setNumUnpublished] = useState(null)
    const [numIncluded, setNumIncluded] = useState(null)
    const [activeStep, setActiveStep] = useState(0)
    const [validationError, setValidationError] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(false)

    const nSteps = 2
    const nextDisabled = activeStep >= nSteps - 1
    const backDisabled = activeStep <= 0

    useEffect(() => {
      if (!open || !api || !rootProject?.included_entries?.query) return

      resetForm()
      const includedEntriesQuery = rootProject.included_entries
        .query as SimpleIncludedEntriesQuery
      const includedProjectIds = (
        includedEntriesQuery?.upload_id?.any || []
      ).filter((id) => id != rootProject.upload_id)
      if (includedProjectIds.length > 0) {
        setIsLoading(true)
        api
          .get<ProjectsResponse>('uploads', {
            params: {
              upload_id: includedProjectIds,
              page_size: includedProjectIds.length,
            },
            paramsSerializer: {indexes: null},
          })
          .then((response) => setIncludedProjects(response.data))
          .catch((e) => {
            showError(`An error occurred while loading the projects: ${e}`)
          })
          .finally(() => setIsLoading(false))
      } else {
        setIncludedProjects([])
      }
    }, [open, api, rootProject?.included_entries?.query])

    const handleBack = () => {
      setValidationError(null)
      setActiveStep((step) => step - 1)
    }

    const handleNext = () => {
      setActiveStep((step) => step + 1)
    }

    const resetForm = useCallback(() => {
      setActiveStep(0)
      setNumUnpublished(null)
      setNumIncluded(null)
      setSelectedIncludedProject(null)
      setValidationError(null)
      setIsLoading(false)
    }, [])

    const handleClose = () => {
      resetForm()
      onClose()
    }

    const handleValidate = () => {
      setIsValidating(true)
      handleNext()

      const newExtraQueryObject = {
        ...(rootProject?.included_entries?.query || []),
        upload_id: {
          any: includedProjects.map((p) => p.upload_id),
        },
      }

      api
        .post(
          `uploads/${projectId}/included-entries/validate`,
          {query: newExtraQueryObject},
          undefined,
        )
        .then((validationResponse: any) => {
          setNumUnpublished(validationResponse.n_unpublished)
          setNumIncluded(validationResponse.pagination.total)
        })
        .catch(setValidationError)
        .finally(() => setIsValidating(false))
    }

    const handleSave = () => {
      const newExtraQueryObject = {
        ...(rootProject?.included_entries?.query || []),
        ['upload_id']: {
          ['any']: includedProjects.map((p) => p.upload_id),
        },
      }
      editProjectIncludedEntries({
        projectId,
        edit: {query: newExtraQueryObject},
      })
        .then(handleClose)
        .catch((e) => showError('An error occurred while submitting: ${e}'))
    }

    const handleProjectSelected = (newProject: ProjectResponse) => {
      if (includedProjects.some((p) => p.upload_id === newProject.upload_id)) {
        setSelectedIncludedProject(null)
        return
      }
      setIncludedProjects((prev) => [...prev, newProject])
      setSelectedIncludedProject(null)
    }

    return (
      <Dialog open={open} fullWidth={true} maxWidth='md' onClose={handleClose}>
        <DialogTitle>Include entries from other projects</DialogTitle>
        <DialogContent>
          {activeStep === 0 && (
            <Stack sx={{gap: 2}}>
              <Typography>
                Entries from the projects you add here also appear in this
                project's Entries list.
              </Typography>
              <SearchProject
                selectedProject={selectedIncludedProject}
                onProjectSelected={handleProjectSelected}
                filter={[...includedProjects, rootProject]}
                label='Add a project'
                placeholder='Search by project id'
              />
              <Stack sx={{gap: 1}}>
                <Typography sx={{fontSize: 'small'}}>
                  Included projects ({includedProjects.length})
                </Typography>
                <IncludedProjectsTable
                  includedProjects={includedProjects}
                  onChange={setIncludedProjects}
                />
              </Stack>
            </Stack>
          )}
          {activeStep === 1 && (
            <Stack sx={{gap: 2}}>
              {(isValidating && (
                <Stack sx={{gap: 1}}>
                  <Typography>Validation in progess. Please wait …</Typography>
                  <Box display='flex' justifyContent='center' sx={{mt: 2}}>
                    <CircularProgress size={30} />
                  </Box>
                </Stack>
              )) || (
                <Stack sx={{gap: 1}}>
                  {(!!validationError && (
                    <Alert severity='error'>
                      {!validationError.detail &&
                        'An error occurred during validation.'}
                    </Alert>
                  )) || (
                    <>
                      <Typography>
                        The
                        {numIncluded === 1
                          ? ' one included entry has '
                          : ` ${numIncluded} included entries have `}
                        been validated.
                      </Typography>
                      {(!!numUnpublished && (
                        <Alert severity='warning'>
                          There
                          {numUnpublished === 1
                            ? ' is one unpublished entry '
                            : ` are ${numUnpublished} unpublished entries `}
                          in your selection. You can proceed to save, but you
                          will not be able to publish this project until
                          {numUnpublished === 1
                            ? ' that entry is '
                            : ' those entries are '}
                          published.
                        </Alert>
                      )) || (
                        <Alert severity='success'>
                          Validation successful. Press save to store your
                          selection.
                        </Alert>
                      )}
                    </>
                  )}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isValidating || isSaving}>
            Cancel
          </Button>
          <Button disabled={backDisabled} onClick={handleBack}>
            Back
          </Button>
          {nextDisabled ? (
            <Button
              onClick={() => handleSave()}
              variant='contained'
              disabled={isValidating || isSaving || validationError}
            >
              {isSaving ? 'Saving …' : 'Save'}
            </Button>
          ) : (
            <Button onClick={handleValidate} disabled={isLoading}>
              Next
            </Button>
          )}
        </DialogActions>
      </Dialog>
    )
  },
)

export default IncludedEntriesDialog
