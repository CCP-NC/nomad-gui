import {Download as DownloadIcon} from '@mui/icons-material'
import {Box, IconButton} from '@mui/material'
import {PropsWithChildren} from 'react'

import SplitButton from '../../components/SplitButton'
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
      <SplitButton
        variant='contained'
        color='primary'
        buttons={[
          {children: 'Create entry'},
          {children: 'Create entry from template'},
          {children: 'Create entry from schema'},
        ]}
      />
      <SplitButton
        variant='contained'
        color='primary'
        buttons={[
          {children: 'Upload files'},
          {children: 'Upload via API'},
          {children: 'Create empty text file'},
        ]}
      />
      <SplitButton
        variant='outlined'
        color='primary'
        buttons={[
          {children: 'Open in Jupyterlab'},
          {children: 'Open in VS Code'},
          {children: 'Open in another tool', disabled: true},
        ]}
      />
      <Box sx={{flexGrow: 1}} />
      {children}
      <IconButton>
        <DownloadIcon />
      </IconButton>
    </Box>
  )
}
