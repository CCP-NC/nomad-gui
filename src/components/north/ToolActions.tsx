import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link,
  Tooltip,
  Typography,
} from '@mui/material'
import React from 'react'
import {useToggle} from 'react-use'

import {Tool} from '../../hooks/useNorthTools'
import Markdown from '../markdown/Markdown'
import {HelpIcon, PinIcon} from '../misc/icons'

export function ToolDescriptionAction({tool}: {tool: Tool}) {
  const [isDescriptionOpen, toggleDescription] = useToggle(false)

  return (
    <>
      <Tooltip title={'About this tool'}>
        <span>
          <IconButton
            size='small'
            aria-label='about'
            onClick={toggleDescription}
          >
            <HelpIcon />
          </IconButton>
        </span>
      </Tooltip>

      {isDescriptionOpen && (
        <Dialog open onClose={toggleDescription} maxWidth='md' fullWidth>
          <DialogTitle>About {tool.title || tool.name}</DialogTitle>
          <DialogContent>
            <Typography sx={{mb: 2}}>
              {tool.short_description as string}
            </Typography>
            <Markdown content={tool.description as string} />
            {tool.maintainer && (
              <Typography variant='body1'>
                <b>Maintainer: </b>
                {tool.maintainer.map((m, index) => (
                  <>
                    {index > 0 && ', '}
                    <Link key={index} href={`mailto:${m.email}`}>
                      {m.name}
                    </Link>
                  </>
                ))}
              </Typography>
            )}
            {tool.file_extensions && tool.file_extensions.length > 0 && (
              <Typography variant='body1'>
                <b>File extensions: </b>
                <span>{tool.file_extensions.join(', ')}</span>
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button aria-label='close' onClick={toggleDescription}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}

export function ToolPinAction({onPin}: {onPin?: () => void}) {
  return (
    <Tooltip title={'Unpin app'}>
      <IconButton
        size='small'
        aria-label='pin'
        color={'primary'}
        onClick={() => onPin?.()}
      >
        <PinIcon />
      </IconButton>
    </Tooltip>
  )
}
