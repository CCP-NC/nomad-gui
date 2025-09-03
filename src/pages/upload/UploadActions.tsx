import {PropsWithChildren, useCallback, useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import SplitButton from '../../components/misc/SplitButton'
import useSelect from '../../components/navigation/useSelect'
import {TableActions} from '../../components/table/TableActions'
import {PlaceholderDialog} from '../../utils/PlaceholderAction'
import {SxProps} from '../../utils/types'
import UploadFilesDownload from './UploadFilesDownload'

export default function UploadActions({
  title,
  sx,
  children,
}: SxProps & PropsWithChildren & {title?: React.ReactNode}) {
  const {isPage} = useSelect()
  const [placeholderDescription, setPlaceholderDescription] = useState<
    string | null
  >()
  const [globalFilter, setGlobalFilter] = useState('')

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

  const handleClickLaunch = useCallback(() => {
    setPlaceholderDescription(`
      This opens the current directory in the selected tool. By default
      this will be the basic JupyterLab.`)
  }, [setPlaceholderDescription])

  const handleClosePlaceholderDialog = useCallback(() => {
    setPlaceholderDescription(null)
  }, [setPlaceholderDescription])

  return (
    <TableActions
      title={title}
      sx={sx}
      primaryActions={
        isPage && [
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
          />,
          <SplitButton
            key='upload'
            variant={'contained' as unknown as 'contained'}
            color={'primary' as unknown as 'primary'}
            buttons={[
              {children: 'Upload files', onClick: handleClickUploadFiles},
              {children: 'Upload via API', onClick: handleClickUploadFiles},
              {
                children: 'Create empty text file',
                onClick: handleClickUploadFiles,
              },
            ]}
          />,
          <SplitButton
            key='north'
            variant={'outlined' as unknown as 'outlined'}
            color={'primary' as unknown as 'primary'}
            buttons={[
              {children: 'Open in Jupyterlab', onClick: handleClickLaunch},
              {children: 'Open in VS Code', onClick: handleClickLaunch},
              {children: 'Open in another tool', disabled: true},
            ]}
          />,
        ]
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
          <UploadFilesDownload />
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
  )
}
