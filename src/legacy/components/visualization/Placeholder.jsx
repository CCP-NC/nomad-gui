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
import {Box, Skeleton} from '@mui/material'
import {useTheme} from '@mui/material/styles'
import {isArray} from 'lodash-es'
import PropTypes from 'prop-types'
import React, {useMemo} from 'react'

/**
 * Component that is used as a placeholder while loading data. Implemented as a
 * simple wrapper around the MUI Skeleton component.
 *
 * Override the 'placeholder' CSS-class to control the size of the placeholder
 * with respect to the root component.
 */

const Placeholder = React.memo(
  ({className, 'data-testid': testID, margin = [0, 1, 0, 1]}) => {
    const theme = useTheme()
    const margins = useMemo(() => {
      let marginTop, marginRight, marginBottom, marginLeft
      if (isArray(margin)) {
        marginTop = margin[0]
        marginRight = margin[1]
        marginBottom = margin[2]
        marginLeft = margin[3]
      } else {
        marginTop = margin
        marginRight = margin
        marginBottom = margin
        marginLeft = margin
      }
      return {
        position: 'absolute',
        top: theme.spacing(marginTop),
        left: theme.spacing(marginLeft),
        right: theme.spacing(marginRight),
        bottom: theme.spacing(marginBottom),
      }
    }, [theme, margin])

    return (
      <Box
        className={className}
        data-testid={testID}
        sx={{width: '100%', height: '100%', position: 'relative'}}
      >
        <Box sx={margins}>
          <Skeleton
            variant='rectangular'
            sx={{width: '100%', height: '100%'}}
          />
        </Box>
      </Box>
    )
  },
)

Placeholder.propTypes = {
  className: PropTypes.string,
  /**
   * Margin with respect to the parent in theme spacing units.
   */
  margin: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.arrayOf(PropTypes.number),
  ]),
  'data-testid': PropTypes.string,
}

export default Placeholder
