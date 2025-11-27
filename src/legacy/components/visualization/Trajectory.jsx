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
import {useState, useEffect, memo, useMemo} from 'react'
import PropTypes from 'prop-types'
import { isNil } from 'lodash-es'
import { useTheme } from '@mui/material/styles'
import { Box } from '@mui/material'
import Plot from '../plotting/Plot'
import { mergeObjects } from '../../utils'
import { Quantity } from '../units/Quantity'
import { Unit } from '../units/Unit'
import { getPlotLayoutVertical, getPlotTracesVertical } from '../plotting/common'
import useUnitContext from '../../../components/units/useUnitContext'

const timeUnit = new Unit('second')
const energyUnit = new Unit('joule')
const temperatureUnit = new Unit('kelvin')
const pressureUnit = new Unit('pascal')

/**
 * Plot for the thermodynamic properties reported during molecular dynamics.
 */
const Trajectory = memo(({
  temperature,
  pressure,
  energyPotential,
  provenance,
  layout,
  ...other
}) => {
  let nPlots = 0
  if (temperature !== false) ++nPlots
  if (pressure !== false) ++nPlots
  if (energyPotential !== false) ++nPlots

  const theme = useTheme()
  const { units } = useUnitContext()
  const [finalData, setFinalData] = useState(nPlots === 0 ? false : undefined)
  const [finalLayout, setFinalLayout] = useState()

  const safeLayout = useMemo(() => (layout && typeof layout === 'object') ? layout : {}, [layout])

  useEffect(() => {
    if ([temperature, pressure, energyPotential].some(isNil)) {
      setFinalData(undefined)
      setFinalLayout(undefined)
      return
    }
    if (nPlots === 0) {
      const defaultLayout = getPlotLayoutVertical(
        [],
        { text: `Time (${timeUnit.toSystem(units).label()})` },
              theme
      )
      const mergedLayout = mergeObjects(safeLayout, defaultLayout)
      setFinalData(false)
      setFinalLayout(mergedLayout)
      return
    }

    const traces = [
      {
        data: temperature && {
          x: new Quantity(temperature.time, timeUnit).toSystem(units).value(),
          y: new Quantity(temperature.value, temperatureUnit).toSystem(units).value()
        },
        ytitle: { text: `Temperature (${temperatureUnit.toSystem(units).label()})` }
      },
      {
        data: pressure && {
          x: new Quantity(pressure.time, timeUnit).toSystem(units).value(),
          y: new Quantity(pressure.value, pressureUnit).toSystem(units).value()
        },
        ytitle: { text: `Pressure (${pressureUnit.toSystem(units).label()})` }
      },
      {
        data: energyPotential && {
          x: new Quantity(energyPotential.time, timeUnit).toSystem(units).value(),
          y: new Quantity(energyPotential.value, energyUnit).toSystem(units).value()
        },
        ytitle: { text: `Potential energy (${energyUnit.toSystem(units).label()})` }
      }
    ]

    const defaultLayout = getPlotLayoutVertical(
      traces,
      { text: `Time (${timeUnit.toSystem(units).label()})` },
      theme
    )
    const mergedLayout = mergeObjects(safeLayout, defaultLayout)

    setFinalData(getPlotTracesVertical(traces, theme))
    setFinalLayout(mergedLayout)
  }, [temperature, pressure, energyPotential, safeLayout, units, theme, nPlots])

  if (finalData === undefined || finalLayout === undefined) {
    return null
  }

  // visualizing provenance is now done in the layout
  return <Plot
          data={finalData}
          layout={finalLayout}
          floatTitle="Trajectory"
          fixedMargins={true}
          throttleResize={true}
          {...other}
        />
})

Trajectory.propTypes = {
  temperature: PropTypes.oneOfType([
    PropTypes.bool,
    PropTypes.shape({
      value: PropTypes.arrayOf(PropTypes.number),
      time: PropTypes.arrayOf(PropTypes.number)
    })
  ]),
  pressure: PropTypes.oneOfType([
    PropTypes.bool,
    PropTypes.shape({
      value: PropTypes.arrayOf(PropTypes.number),
      time: PropTypes.arrayOf(PropTypes.number)
    })
  ]),
  energyPotential: PropTypes.oneOfType([
    PropTypes.bool,
    PropTypes.shape({
      value: PropTypes.arrayOf(PropTypes.number),
      time: PropTypes.arrayOf(PropTypes.number)
    })
  ]),
  provenance: PropTypes.object,
  layout: PropTypes.object
}

export default Trajectory

export const Trajectories = memo(({ trajectories, layout = {}, ...other }) => {
  return (trajectories || []).map((traj, i) => {
    const {
      temperature = false,
      pressure = false,
      energy_potential: energyPotential = false,
      provenance = false,
      layout = {}
    } = traj

    return (
      <Box key={i} height='100%' width='100%'>
        <Trajectory
          temperature={temperature}
          pressure={pressure}
          energyPotential={energyPotential}
          provenance={provenance}
          layout={layout ?? {}}
          {...other}
        />
      </Box>
    )
  })
})
