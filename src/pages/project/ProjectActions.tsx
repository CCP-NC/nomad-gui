import {Tooltip, styled} from '@mui/material'
import {PropsWithChildren, useCallback, useState} from 'react'

import ErrorBoundary from '../../components/misc/ErrorBoundary'
import SearchField from '../../components/misc/SearchField'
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
}: SxProps &
  PropsWithChildren & {title?: React.ReactNode; projectId?: string}) {
  const {isPage} = useSelect()
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >()
  const [globalFilter, setGlobalFilter] = useState('')
  const {rawFileUrl} = useRoute()
  const entityData = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const entityType =
    entityData.m_is === 'File'
      ? 'file'
      : rawFileUrl === 'raw/'
        ? 'project'
        : 'folder'
  const {upload_id} = useRouteData(projectRoute)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const {handleFileUpload} = useFileUpload(
    `uploads/${upload_id}/${rawFileUrl}`,
    setUploadProgress,
  )

  const handleClickCreateEntry = useCallback(() => {
    setPlaceholderDescription(`
      This will provide several options to create a new entry. It starts
      with a dialog to choose basic metadata, like a file name. By default
      it will create a very basic ELN entry from a simple generic schema
      (title, description, authors, tags, timestamp, etc.). Or, users can
      choose to create an entry from a plugin schema, uploaded schema, or
      existing entry (template).`)
  }, [setPlaceholderDescription])

  const handleClickUploadFiles = useCallback(() => {
    setPlaceholderDescription(`
      This will either open the browser file upload or explain how to
      upload and create files through the API.`)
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
              <SplitButton
                key='create-entry'
                variant='contained'
                color='primary'
                buttons={[
                  {children: 'Create entry', onClick: handleClickCreateEntry},
                  {
                    children: 'Create entry from template',
                    onClick: handleClickCreateEntry,
                  },
                  {
                    children: 'Create entry from schema',
                    onClick: handleClickCreateEntry,
                  },
                ]}
              />
              <SplitButton
                key='upload'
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
                  {
                    children: 'Create empty text file',
                    onClick: handleClickUploadFiles,
                  },
                ]}
              />
              <OpenInNorthButton key='north' />
              <ProjectActionsButton key='actions' projectId={projectId} />
            </>
          )
        }
        search={
          <SearchField
            placeholder='Search file'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
        secondaryActions={
          <>
            <Tooltip title={`Download ${entityType}`}>
              <ProjectFilesDownload />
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
