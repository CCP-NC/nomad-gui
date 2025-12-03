import {Button, Tooltip, styled} from '@mui/material'
import {PropsWithChildren, useCallback, useState} from 'react'

import ErrorBoundary from '../../components/misc/ErrorBoundary'
import SplitButton from '../../components/misc/SplitButton'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import useFileUpload from '../../hooks/useFileUpload'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'
import {SxProps} from '../../utils/types'
import OpenInNorthButton from './OpenInNorthButton'
import ProjectActionsButton from './ProjectActionsButton'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectProcessingActions from './ProjectProcessingActions'
import UploadProgressDialog from './UploadProgressDialog'
import projectRoute from './projectRoute'

// cf. https://mui.com/material-ui/react-button/#file-upload
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
})

export default function ProjectActions({
  title,
  sx,
  children,
  projectId,
  canWrite,
}: SxProps &
  PropsWithChildren & {
    title?: React.ReactNode
    projectId?: string
    canWrite?: boolean
  }) {
  const {isPage} = useSelect()
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >()
  const {rawFileUrl} = useRoute()
  const entityData = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const entityType =
    entityData.m_is === 'File'
      ? 'file'
      : rawFileUrl === 'raw/'
        ? 'project'
        : 'folder'
  const {upload_id, published, process_running} = useRouteData(projectRoute)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const {handleFileUpload} = useFileUpload(
    `uploads/${upload_id}/${rawFileUrl}`,
    setUploadProgress,
  )

  const handleClickCreateEntry = useCallback(() => {
    setPlaceholderDescription(`
      This will allow the user to create a new entry using a schema.`)
  }, [setPlaceholderDescription])

  const handleClickUploadFiles = useCallback(() => {
    setPlaceholderDescription(`
      This will explain how to upload and create files through the API.`)
  }, [setPlaceholderDescription])

  const handleClosePlaceholderDialog = useCallback(() => {
    setPlaceholderDescription(null)
  }, [setPlaceholderDescription])

  return (
    <ErrorBoundary>
      <UploadProgressDialog progress={uploadProgress} />
      <TableActions
        title={title}
        sx={sx}
        primaryActions={
          isPage && (
            <>
              <Button
                variant='contained'
                disabled={!canWrite}
                color='primary'
                onClick={handleClickCreateEntry}
              >
                New Entry
              </Button>
              <SplitButton
                disabled={!canWrite}
                variant={'contained' as unknown as 'contained'}
                color={'primary' as unknown as 'primary'}
                buttons={[
                  {
                    component: 'label',
                    children: [
                      'Upload files',
                      <VisuallyHiddenInput
                        key='projectKey'
                        type='file'
                        onChange={(event) =>
                          handleFileUpload(event.target.files)
                        }
                        multiple
                      />,
                    ],
                  },
                  {
                    children: 'Upload via API',
                    onClick: handleClickUploadFiles,
                  },
                ]}
              />
              <OpenInNorthButton disabled={!canWrite} />
              <ProjectActionsButton
                projectId={projectId}
                disabled={!canWrite}
              />
            </>
          )
        }
        secondaryActions={
          <>
            <ProjectProcessingActions
              project={{
                upload_id: upload_id,
                process_running: process_running,
                published: published,
              }}
              disabled={!canWrite}
            />
            <Tooltip title={`Download ${entityType}`}>
              <ProjectFilesDownload data-testid='download-file-or-folder' />
            </Tooltip>
            {isPage && (
              <>
                {children}
                {placeholderDescription && (
                  <PlaceholderDialog
                    description={placeholderDescription}
                    open
                    onClose={handleClosePlaceholderDialog}
                  />
                )}
              </>
            )}
          </>
        }
      />
    </ErrorBoundary>
  )
}
