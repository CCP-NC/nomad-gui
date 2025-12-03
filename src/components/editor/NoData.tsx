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
import {Box, Typography} from '@mui/material'
import {SxProps, Theme} from '@mui/material/styles'

/**
 * Component that is used as a replacement for data that is not available. Notice that
 * this is different from invalid data.
 */
type NoDataProps = {
  sx?: SxProps<Theme>
}

export default function NoData({sx = []}: NoDataProps) {
  return (
    <Box
      sx={[
        {
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography
        sx={(theme: Theme) => ({
          color: theme.palette.primary.main,
          fontStyle: 'italic',
          opacity: 0.75,
          userSelect: 'none',
        })}
      >
        no data
      </Typography>
    </Box>
  )
}
