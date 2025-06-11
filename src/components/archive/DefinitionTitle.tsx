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
import {Tooltip, Typography, TypographyProps} from '@mui/material'
import {Variant} from '@mui/material/styles/createTypography'
import React from 'react'

import Ellipsis from '../../legacy/components/visualization/Ellipsis'
import {SxProps} from '../../utils/types'

export type DefinitionTitleProps = SxProps & {
  quantity: string
  label: string
  description?: string | React.ReactNode
  variant?: Variant
  className?: string
  classes?: string
  rotation?: 'up' | 'right' | 'down'
  TooltipProps?: Record<string, unknown>
  onMouseDown?: React.MouseEventHandler
  onMouseUp?: React.MouseEventHandler
  placement?: string
  noWrap?: boolean
  section?: string
}

/**
 * Simple component for displaying titles and corresponding tooltips for
 * metainfo definitions.
 */
export const DefinitionTitle = ({
  label,
  description,
  variant = 'body2',
  TooltipProps,
  onMouseDown,
  onMouseUp,
  sx,
  rotation = 'right',
  noWrap = true,
}: DefinitionTitleProps) => {
  return (
    <Tooltip
      title={description || ''}
      enterDelay={400}
      enterNextDelay={400}
      {...(TooltipProps || {})}
    >
      <Typography
        noWrap={noWrap}
        variant={variant as TypographyProps['variant']}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        sx={{
          overflow: 'visible',
          ...(rotation === 'right' && {}),
          ...(rotation === 'down' && {
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
          }),
          ...(rotation === 'up' && {
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            transform: 'rotate(-180deg)',
          }),
          ...(sx || {}),
        }}
      >
        <Ellipsis>{label}</Ellipsis>
      </Typography>
    </Tooltip>
  )
}
