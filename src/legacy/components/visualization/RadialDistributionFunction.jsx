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
import {FormControl, Box, InputLabel, Select, MenuItem, Stack} from '@mui/material'
import useUnitContext from "../../../components/units/useUnitContext"
import { Unit } from "../units/Unit"
import { withErrorHandler } from "../ErrorHandler"
import { Quantity } from "../units/Quantity"

const RadialDistributionFunction = React.memo(({data}) => {
  const {units} = useUnitContext()
  const distanceUnit = new Unit('meter')

  const pairs = useMemo(() => {
    if (!data) return []
    const labels = data.map(rdf => rdf.label)
    return labels.filter((value, index, self) => self.indexOf(value) === index)
  }, [data])

  const types = useMemo(() => {
    if (!data) return []
    const tps = data.map(rdf => rdf.type)
    return tps.filter((value, index, self) => self.indexOf(value) === index)
  }, [data])

  const [selectedPair, setSelectedPair] = useState(pairs[0] || '')
  const [selectedType, setSelectedType] = useState(types[0 ] || '')

  const finalData = useMemo(() => {
    if (!data) return []
    return data.filter(rdf => rdf.label === selectedPair && rdf.type === selectedType).map((rdf) =>(
      {
        x: new Quantity(rdf.bins, distanceUnit).toSystem(units).value(),
        y: rdf.value,
        type: 'scatter',
        name: `Frames: ${rdf.frame_start} - ${rdf.frame_end})`,
      }
    ))
  }, [data, selectedPair, selectedType, units, distanceUnit])

  const plotLayout = useMemo(() => {
    return {
        showlegend: true,
        legend: {
          x: 1,
          y: 1,
          xanchor: 'right'
        },
        xaxis: {
          title: {
            text: `${selectedPair} distance (${distanceUnit.toSystem(units).label()})`
          },
          zeroline: false
        },
        yaxis: {
          title: {
            text: `g(r)`
          },
          zeroline: false
        }
      }
  }, [units, selectedPair])

  return <Box sx={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
    <Stack direction='row' gap={1} sx={{mb: 2, mr: 1}}>
      <FormControl
        key='type'
        size='small'
        sx={{minWidth: 120, height: 32}}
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
      <FormControl
        key='pair'
        size='small'
        sx={{minWidth: 120, height: 32}}
      >
        <InputLabel>Pair</InputLabel>
        <Select
            value={selectedPair}
            label='Pair'
            onChange={(event) => setSelectedPair(event.target.value)}
        >
          {pairs.map((pair) => (
              <MenuItem key={pair} value={pair}>
                {pair}
              </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
    <Plot
      data={finalData}
      layout={plotLayout}
    />
  </Box>
})


RadialDistributionFunction.propTypes = {
  data: PropTypes.oneOfType([
    PropTypes.bool,  // set to false if no data is available
    PropTypes.arrayOf(PropTypes.shape({
      bins: PropTypes.array.isRequired,
      value: PropTypes.array.isRequired,
      label: PropTypes.string,
      type: PropTypes.string,
      frame_start: PropTypes.number,
      frame_end: PropTypes.number
    })),
  ]),
  className: PropTypes.string,
  'data-testid': PropTypes.string
}

export default withErrorHandler('Could not load radial distribution functions.')(RadialDistributionFunction)