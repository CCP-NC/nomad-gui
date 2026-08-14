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

export interface HelpButtonProps extends Omit<IconButtonProps, 'content'> {
  /** Title shown in the help dialog. Defaults to 'Help'. */
  heading?: string
  /** Markdown content shown in the help dialog. Ignored if content is provided. */
  text?: string
  /** Custom ReactNode content shown in the help dialog. */
  content?: React.ReactNode
  /** Maximum width of the help dialog. */
  maxWidth?: DialogProps['maxWidth']
  /** Stretch the dialog to `maxWidth`. Defaults to false. */
  fullWidth?: boolean
  /** Props forwarded to the default help icon. Ignored if children are given. */
  IconProps?: SvgIconProps
}

/**
 * Button that opens a dialog with markdown-formatted or custom help content.
 */
const HelpButton = forwardRef<HTMLButtonElement, HelpButtonProps>(
  function HelpButton(
    {
      heading,
      text,
      content,
      maxWidth,
      fullWidth,
      IconProps,
      children,
      onClick,
      ...iconButtonProps
    },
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
          content={content}
          open={open}
          onClose={handleClose}
          maxWidth={maxWidth}
          fullWidth={fullWidth}
        />
      </>
    )
  },
)

interface HelpDialogProps {
  heading?: string
  text?: string
  content?: React.ReactNode
  maxWidth?: DialogProps['maxWidth']
  fullWidth?: boolean
  open: boolean
  onClose: () => void
}

const HelpDialog = ({
  heading,
  text,
  content,
  maxWidth,
  fullWidth,
  open,
  onClose,
}: HelpDialogProps) => {
  return (
    <Dialog
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      onClose={onClose}
      open={open}
    >
      <DialogTitle>{heading || 'Help'}</DialogTitle>
      <DialogContent>
        {content ?? <Markdown content={text ?? ''} />}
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
