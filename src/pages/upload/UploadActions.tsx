import {Box} from '@mui/material'
import {PropsWithChildren} from 'react'

import SplitButton from '../../components/SplitButton'
import PlaceholderAction from '../../utils/PlaceholderAction'
import {SxProps} from '../../utils/types'

export default function UploadActions({
  sx,
  children,
}: SxProps & PropsWithChildren) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-start',
        flexWrap: 'wrap',
        gap: 1,
        ...sx,
      }}
    >
      <PlaceholderAction
        component={SplitButton}
        variant={'contained' as unknown as 'contained'}
        color={'primary' as unknown as 'primary'}
        buttons={[
          {children: 'Create entry'},
          {children: 'Create entry from template'},
          {children: 'Create entry from schema'},
        ]}
        description={
          <div>
            This will provide several options to create a new entry. It starts
            with a dialog to choose basic metadata, like a file name. By default
            it will create a very basic ELN entry from a simple generic schema
            (title, description, authors, tags, timestamp, etc.). Or, users can
            choose to create an entry from a plugin schema, uploaded schema, or
            existing entry (template).
          </div>
        }
      />
      <PlaceholderAction
        component={SplitButton}
        variant={'contained' as unknown as 'contained'}
        color={'primary' as unknown as 'primary'}
        buttons={[
          {children: 'Upload files'},
          {children: 'Upload via API'},
          {children: 'Create empty text file'},
        ]}
        description={
          <div>
            This will either open the browser file upload or explain how to
            upload and create files through the API.
          </div>
        }
      />
      <PlaceholderAction
        component={SplitButton}
        variant={'outlined' as unknown as 'outlined'}
        color={'primary' as unknown as 'primary'}
        buttons={[
          {children: 'Open in Jupyterlab'},
          {children: 'Open in VS Code'},
          {children: 'Open in another tool', disabled: true},
        ]}
        description={
          <div>
            This opens the current directory in the selected tool. By default
            this will be the basic JupyterLab.
          </div>
        }
      />
      <Box sx={{flexGrow: 1}} />
      {children}
    </Box>
  )
}
