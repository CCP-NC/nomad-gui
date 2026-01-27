import {Button, Tooltip, styled} from '@mui/material'
import {PropsWithChildren, useCallback, useState} from 'react'

import {useFileUpload} from '../../api/mutations'
import SplitButton from '../../components/misc/SplitButton'
import useSelect from '../../components/navigation/useSelect'
import {getRawFileUrl} from '../../components/routing/utils'
import {TableActions} from '../../components/table/TableActions'
import {
  DirectoryResponse,
  FileResponse,
  UploadResponse,
} from '../../models/graphResponseModels'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'
import {SxProps} from '../../utils/types'
import OpenInNorthButton from './OpenInNorthButton'
import ProjectActionsButton from './ProjectActionsButton'
import ProjectFilesCreateNewFolder from './ProjectFilesCreateNewFolder'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectProcessingActions from './ProjectProcessingActions'
import UploadProgressDialog from './UploadProgressDialog'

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

type ProjectActionsProps = SxProps &
  PropsWithChildren & {
    path: string
    project: UploadResponse
    files: DirectoryResponse | FileResponse
    projectId: string
    title?: React.ReactNode
    canWrite?: boolean
  }

export default function ProjectActions({
  path,
  project,
  files,
  projectId,
  title,
  sx,
  children,
  canWrite,
}: ProjectActionsProps) {
  const {isPage} = useSelect()
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >()
  const rawFileUrl = getRawFileUrl(path)
  const {m_is} = files
  const entityType =
    m_is === 'File' ? 'file' : rawFileUrl === 'raw/' ? 'project' : 'folder'
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const {mutateAsync: uploadFiles} = useFileUpload(projectId, rawFileUrl)

  const handleFileUpload = useCallback(
    async (files: FileList | File[] | null) => {
      if (!files) throw Error('No files found for file upload.')
      setUploadProgress(0)
      try {
        await uploadFiles({
          files,
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return
            setUploadProgress(
              (progressEvent.loaded * 100) / progressEvent.total,
            )
          },
        })
        setUploadProgress(100)
      } finally {
        setUploadProgress(null)
      }
    },
    [uploadFiles],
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
    <>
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
              <OpenInNorthButton
                path={path}
                projectId={projectId}
                data={files}
                disabled={!canWrite}
              />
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
              processRunning={project.process_running!}
              projectId={projectId}
              disabled={!canWrite}
            />
            <Tooltip title={`Download ${entityType}`}>
              <ProjectFilesDownload
                path={path}
                type={m_is!}
                data-testid='download-file-or-folder'
              />
            </Tooltip>
            <Tooltip title='Create a new folder'>
              <ProjectFilesCreateNewFolder
                targetPath={rawFileUrl}
                projectId={projectId}
              />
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
    </>
  )
}
