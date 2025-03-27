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
import React, {useState, useEffect} from 'react'
import { useTheme, makeStyles} from '@mui/styles'
import { Box } from '@mui/material'
import Plot from '../plotting/Plot'
import {
    PropertyProvenanceItem,
    PropertyProvenanceList
} from '../entry/properties/PropertyCard'
import { withErrorHandler } from '../ErrorHandler'
import PropTypes from "prop-types"
import {gfError, types} from "./GreensFunctionsUtils"
import {alphabet} from "../../utils"

const useStyles = makeStyles(theme => ({
  plot: {height: '250px'}
}))

/**
 * Displays Greens functions data together with the provenance information.
 */
const GreensFunctions = React.memo(({
  data,
  provenance,
  className,
  'data-testid': testID,
  ...other
}) => {
  const theme = useTheme()
  const styles = useStyles()
  const [finalData, setFinalData] = useState(
    data || Object.fromEntries(Object.keys(types).map(type => [type, [data]]))
  )

  // Side effect that runs when the data that is displayed should change. By
  // running all this heavy stuff as a side effect, the first render containing
  // the placeholders etc. can be done as fast as possible.
  useEffect(() => {
    if (!data) {
      setFinalData(Object.fromEntries(Object.keys(types).map(type => [type, [data]])))
      return
    }

    const finalData = {}
    for (const [key, plotArray] of Object.entries(data)) {
      if (!plotArray) {
        finalData[key] = [plotArray]
        continue
      }
      const plots = plotArray.map(plot => {
        const {plotData, legendTitle, legendWidth} = plotDegeneracy(plot.x, plot.y, provenance)

        // Defining the plot
        const layout = {
          xaxis: {
            fixedrange: false,
            zeroline: true,
            title: {
              text: types[key].xLabel
            }
          },
          yaxis: {
            fixedrange: false,
            zeroline: true,
            title: {
              text: types[key].yLabel
            }
          },
          showlegend: true,
          legend: {
            x: 1,
            y: 1,
            title: {
              text: legendTitle,
              font: {
                size: 12
              }
            },
            xanchor: 'right',
            itemwidth: legendWidth
          }
        }
        return {
          type: key,
          plotData,
          layout,
          title: plot?.label || ''
        }
      })
      finalData[key] = plots
    }
    setFinalData(finalData)
  }, [data, provenance, theme])

  return <Box display="flex" flexDirection="column" height="100%" width="100%">
    {Object.entries(finalData).map(([key, plotArray]) => {
      if (!plotArray) plotArray = [plotArray]
      return plotArray.map((value, index) =>
        <Plot
          key={`${key}-${index}`}
          data={value === false ? false : value?.plotData}
          layout={value?.layout}
          floatTitle={value?.title}
          data-testid={`${testID}-${key}`}
          className={styles.plot}
          {...other}
        />
      )
    })}
    {(provenance && !Array.isArray(provenance)) && <Box flex="0 0 auto">
      <PropertyProvenanceList xs={12}>
        <PropertyProvenanceItem
          title="DMFT"
          data={provenance}
          path={"results.method.simulation.dmft"}
        />
      </PropertyProvenanceList>
    </Box>}
  </Box>
})

const plotType = PropTypes.oneOfType([PropTypes.arrayOf(PropTypes.object), PropTypes.oneOf([false, undefined])])

GreensFunctions.propTypes = {
  data: PropTypes.shape({
    greens_function_iw_im: plotType, // Real part of Green's functions in matsubara_freq
    self_energy_iw_im: plotType, // Imaginary part of self-energy in matsubara_freq
    greens_function_tau_re: plotType, // Real part of Green's functions in tau
    greens_function_freq_im: plotType, // Real part of Green's functions in frequencies
    self_energy_freq_im: plotType // Imaginary part of self-energy in frequencies
  }),
  provenance: PropTypes.object, // DMFT provenance
  className: PropTypes.string,
  'data-testid': PropTypes.string
}
GreensFunctions.defaultProps = {
  'data-testid': 'gfs'
}

/**
 * Plots data in atom, orbital and spin space, taking into account degeneracies for the
 * labeling and titles.
 */
function plotDegeneracy(axisData, data, provenance) {
  const oneSpecies = data.length === 1
  const oneSpin = provenance.magnetic_state === 'paramagnetic'
  const atomLabels = alphabet
  let legendTitle = ''
  let legendWidth = 30
  const plotData = []
  for (let iAtom = 0; iAtom < data.length; ++iAtom) {
    const atomData = data[iAtom]
    if (oneSpin) { // We only show one spin data
      const spinData = atomData[0]
      for (let iOrb = 0; iOrb < spinData.length; ++iOrb) {
        plotData.push({
          x: axisData,
          y: spinData[iOrb],
          name: `${oneSpecies ? '' : `${atomLabels[iAtom]}`}d<sub>${iOrb}</sub>`,
          type: 'scatter'
        })
      }
      legendTitle = `${oneSpecies ? '<b>[orbital]</b>' : '<b>[atom][orbital]</b>'}`
      legendWidth = oneSpecies ? 30 : 40
    } else {
      for (let iSpin = 0; iSpin < atomData.length; ++iSpin) {
        const spinData = atomData[iSpin]
        for (let iOrb = 0; iOrb < spinData.length; ++iOrb) {
          plotData.push({
            x: axisData,
            y: spinData[iOrb],
            name: `${oneSpecies ? '' : `${atomLabels[iAtom]}`}d<sub>${iOrb}</sub>${oneSpin ? '' : iSpin ? '+' : '-'}`,
            type: 'scatter'
          })
        }
      }
      legendTitle = `${oneSpecies ? '<b>[orbital][spin]</b>' : '<b>[atom][orbital][spin]</b>'}`
      legendWidth = oneSpecies ? 40 : 60
    }
  }
  return {plotData, legendTitle, legendWidth}
}

export default withErrorHandler(gfError)(GreensFunctions)
