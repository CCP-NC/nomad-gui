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
import React, { useState, useMemo, useEffect } from 'react'
import PropTypes from 'prop-types'
import { useTheme } from '@mui/styles'
import Plot from '../plotting/Plot'
import { withErrorHandler } from '../ErrorHandler'
import { Quantity } from '../units/Quantity'
import { Unit } from '../units/Unit'

/**
 * A thin wrapper for the Plot-component that is used for plotting Helmholtz free energy
 * as function of temperature.
 */

const energyUnit = new Unit('joule')
const tempUnit = new Unit('kelvin')

const HelmholtzFreeEnergy = React.memo(({
  data,
  className,
  units,
  'data-testid': testID
}) => {
  const [finalData, setFinalData] = useState(!data ? data : undefined)
  const theme = useTheme()

  const layout = useMemo(() => {
    return {
        xaxis: {
          title: {
            text: `Temperature (${tempUnit.toSystem(units).label()})`
          },
          zeroline: false
        },
        yaxis: {
          title: {
            text: `Helmholtz free energy (${energyUnit.toSystem(units).label()})`
          },
          zeroline: false
        }
      }
  }, [units])

  useEffect(() => {
    if (!data) {
      setFinalData(data)
      return
    }

    // Convert units
    const temperatures = new Quantity(data.temperatures, tempUnit).toSystem(units).value()
    const energies = new Quantity(data.energies, energyUnit).toSystem(units).value()

    // Create the final data that will be plotted.
    const plotData = [{
      x: temperatures,
      y: energies,
      type: 'scatter',
      mode: 'lines',
      line: {
        color: theme.palette.primary.main,
        width: 2
      }
    }]

    setFinalData(plotData)
  }, [data, units, theme])

  return <Plot
    data={finalData}
    layout={layout}
    floatTitle="Helmholtz free energy"
    metaInfoLink={data?.m_path}
    data-testid={testID}
    className={className}
  />
})


HelmholtzFreeEnergy.propTypes = {
    data: PropTypes.oneOfType([
      PropTypes.bool, // Set to false to show NoData component
      PropTypes.shape({
        energies: PropTypes.array.isRequired,
        temperatures: PropTypes.array.isRequired,
        m_path: PropTypes.string // Path of the section containing the data in the Archive
      })
    ]),
    layout: PropTypes.object,
    className: PropTypes.string,
    units: PropTypes.object, // Contains the unit configuration
    'data-testid': PropTypes.string
}


export default withErrorHandler('Could not load Helmholtz free energy.')(HelmholtzFreeEnergy)
