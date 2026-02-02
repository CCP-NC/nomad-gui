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

import React, {useState, useMemo} from "react"
import PropTypes from "prop-types"
import Plot from "../plotting/Plot"
import {FormControl, Box, InputLabel, Select, MenuItem} from '@mui/material'
import { Unit } from "../units/Unit"
import { Quantity } from "../units/Quantity"
import useUnitContext from "../../../components/units/useUnitContext"
import { withErrorHandler } from "../ErrorHandler"


const RadiusOfGyration = React.memo(({data}) => {
  const {units} = useUnitContext()
  const timeUnit = new Unit('second')
  const distanceUnit = new Unit('meter')
  const [selectedType, setSelectedType] = useState('scatter')
  const types = ['histogram', 'scatter']

  const finalData = useMemo(() => {
    if (!data) return []
    const rogData = []
    for (const d of data) {
        const val = new Quantity(d.value, distanceUnit).toSystem(units).value()
        const time = new Quantity(d.time, timeUnit).toSystem(units).value()
        rogData.push({
            x: selectedType === 'histogram' ? val : time,
            y: selectedType === 'histogram' ? undefined : val,
            type: selectedType,
            name: d.label || '',
        })
    }
    return rogData
  }, [data, selectedType, units])

  const plotLayout = useMemo(() => {
    const layout = {
        showlegend: true,
        legend: {
          x: 1,
          y: 1,
          xanchor: 'right'
        },
        xaxis: {
            autorange: true,
            zeroline: false
        },
        yaxis: {
          autorange: true,
          zeroline: false
        }
    }
    if (selectedType === 'histogram') {
        layout.xaxis.title = {
            text: `Rg (${distanceUnit.toSystem(units).label()})`
          }
        layout.yaxis.title = {text: 'Occurrence (%)'}
    } else {
        layout.xaxis.title = {text: `Time (${timeUnit.toSystem(units).label()})`}
        layout.yaxis.title = {
            text: `Rg (${distanceUnit.toSystem(units).label()})`
        }
    }
    return layout
  }, [selectedType, units])

    return <Box sx={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
      <FormControl
        key='type'
        size='small'
        sx={{mb: 2, mr: 1, minWidth: 120, height: 32}}
      >
        <InputLabel>Type</InputLabel>
        <Select
            value={selectedType}
            label='Type'
            onChange={(event) => setSelectedType(event.target.value)}
        >
          {types.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Plot
        data={finalData}
        layout={plotLayout}
      />
    </Box>
})

RadiusOfGyration.propTypes = {
    data: PropTypes.oneOfType([
        PropTypes.bool,
        PropTypes.arrayOf(PropTypes.shape({
            time: PropTypes.array.isRequired,
            value: PropTypes.array.isRequired,
            label: PropTypes.string,
            kind: PropTypes.string,
        })),
    ])
}

export default withErrorHandler('Could not load radial distribution functions.')(RadiusOfGyration)