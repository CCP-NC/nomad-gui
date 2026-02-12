import {
  Box,
  DialogActions,
  Menu,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import React, {useCallback, useState} from 'react'

import {useErrors} from '../../legacy/components/errors'
import {download} from '../../legacy/utils'
import {ENV} from '../../utils/env'
import LoadingButton from './LoadingButton'
import {WrapModeRadio} from './WrapModeRadio'

// TODO: The available options could be passed down to the GUI via pydantic
// model serialization.
const formats: Record<string, {label: string}> = {
  cif: {
    label: 'CIF',
  },
  xyz: {
    label: 'XYZ',
  },
  pdb: {
    label: 'PDB',
  },
}

interface DownloadSystemMenuProps {
  entryId: string
  path: string
  anchorEl: HTMLElement | null
  onClose: () => void
}

/*
 * Menu for downloading a specific system.
 */
export const DownloadSystemMenu = React.memo(
  React.forwardRef<HTMLDivElement, DownloadSystemMenuProps>(
    ({entryId, path, anchorEl, onClose, ...rest}, ref) => {
      const {raiseError} = useErrors()
      const [format, setFormat] = useState('cif')
      const [wrapMode, setWrapMode] = useState('original')
      const [loading, setLoading] = useState(false)
      const open = Boolean(anchorEl)

      const handleChangeFormat = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
          setFormat(event.target.value)
        },
        [],
      )

      const handleChangeWrapMode = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
          setWrapMode(event.target.value)
        },
        [],
      )

      const handleClickDownload = useCallback(() => {
        setLoading(true)
        fetch(
          `${ENV.API_URL}/systems/${entryId}?path=${encodeURIComponent(path)}&format=${encodeURIComponent(format)}&wrap_mode=${encodeURIComponent(wrapMode)}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/octet-stream',
            },
          },
        )
          .then((response) => {
            const contentDisposition = response.headers.get(
              'content-disposition',
            )
            const fileName =
              contentDisposition?.split('"')[1] || `system.${format}`
            const blob = response.blob()
            return {blob, fileName}
          })
          .then(({blob, fileName}) => {
            download(fileName, blob)
          })
          .finally(() => setLoading(false))
          .catch(raiseError)
      }, [entryId, path, format, wrapMode, raiseError])

      return (
        <Menu
          ref={ref}
          anchorEl={anchorEl}
          anchorOrigin={{vertical: 'bottom', horizontal: 'right'}}
          transformOrigin={{vertical: 'top', horizontal: 'right'}}
          keepMounted
          open={open}
          onClose={onClose}
          {...rest}
        >
          <Box sx={{minWidth: '13rem', pl: 2, pr: 2, pt: 1}}>
            <Typography variant='h6' fontSize='0.9rem'>
              Download system
            </Typography>
            <Box sx={{mt: 1}} />
            <TextField
              select
              value={format}
              onChange={handleChangeFormat}
              size='small'
              variant='filled'
              label='Format'
              fullWidth
            >
              {Object.entries(formats).map(([key, value]) => {
                return (
                  <MenuItem key={key} value={key}>
                    {value.label}
                  </MenuItem>
                )
              })}
            </TextField>
            <Box sx={{mt: 2}} />
            <WrapModeRadio value={wrapMode} onChange={handleChangeWrapMode} />
            <Box sx={{mr: -1, mb: -1}}>
              <DialogActions>
                <LoadingButton
                  onClick={handleClickDownload}
                  color='primary'
                  loading={loading}
                >
                  Download
                </LoadingButton>
              </DialogActions>
            </Box>
          </Box>
        </Menu>
      )
    },
  ),
)
