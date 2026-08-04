/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  IconButton,
  IconButtonProps,
  SvgIconProps,
} from '@mui/material'
import React, {forwardRef, useCallback, useState} from 'react'

import Markdown from '../markdown/Markdown'
import {HelpIcon} from '../misc/icons'

export interface HelpButtonProps extends IconButtonProps {
  /** Title shown in the help dialog. Defaults to 'Help'. */
  heading?: string
  /** Markdown content shown in the help dialog. */
  text?: string
  /** Maximum width of the help dialog. */
  maxWidth?: DialogProps['maxWidth']
  /** Props forwarded to the default help icon. Ignored if children are given. */
  IconProps?: SvgIconProps
}

/**
 * Button that opens a dialog with markdown-formatted help content.
 */
const HelpButton = forwardRef<HTMLButtonElement, HelpButtonProps>(
  function HelpButton(
    {heading, text, maxWidth, IconProps, children, onClick, ...iconButtonProps},
    ref,
  ) {
    const [open, setOpen] = useState(false)

    const handleClick = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        setOpen((old) => !old)
        onClick?.(event)
      },
      [onClick],
    )
    const handleClose = useCallback(() => setOpen(false), [])

    return (
      <>
        <IconButton {...iconButtonProps} onClick={handleClick} ref={ref}>
          {children || <HelpIcon {...IconProps} />}
        </IconButton>
        <HelpDialog
          heading={heading}
          text={text}
          open={open}
          onClose={handleClose}
          maxWidth={maxWidth}
        />
      </>
    )
  },
)

interface HelpDialogProps {
  heading?: string
  text?: string
  maxWidth?: DialogProps['maxWidth']
  open: boolean
  onClose: () => void
}

const HelpDialog = ({
  heading,
  text,
  maxWidth,
  open,
  onClose,
}: HelpDialogProps) => {
  return (
    <Dialog maxWidth={maxWidth} onClose={onClose} open={open}>
      <DialogTitle>{heading || 'Help'}</DialogTitle>
      <DialogContent>
        <Markdown content={text ?? ''} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color='primary'>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default HelpButton
