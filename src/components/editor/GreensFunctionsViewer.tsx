import {Box, Typography, useTheme} from '@mui/material'
import {useMemo} from 'react'

import Plot from '../../legacy/components/plotting/Plot'
import {getLineStyles} from '../../legacy/components/plotting/common'
import {useArchiveProperty} from '../archive/useArchive'
import type {AbstractItem} from '../layout/Layout'
import QuantityEditor from './QuantityEditor'
import {buildGreensFunctionPlots} from './greensFunctions'

export type GreensFunctions = AbstractItem & {
  type: 'greens_functions_electronic'
}

const dmftFields = [
  'impurity_solver_type',
  'inverse_temperature',
  'magnetic_state',
  'u',
  'jh',
  'analytical_continuation',
] as const

const dmftDisplayUnits: Partial<Record<(typeof dmftFields)[number], string>> = {
  inverse_temperature: '1/eV',
  u: 'eV',
  jh: 'eV',
}

export default function GreensFunctionsViewer() {
  const {value, resolveRef, loading} = useArchiveProperty<unknown>(
    'results/properties/electronic/greens_functions_electronic',
  )
  const {value: dmft} = useArchiveProperty<Record<string, unknown>>(
    'results/method/simulation/dmft',
  )
  const theme = useTheme()
  const magneticState =
    typeof dmft?.magnetic_state === 'string' ? dmft.magnetic_state : undefined
  const plots = useMemo(
    () =>
      buildGreensFunctionPlots(value, resolveRef, magneticState).map((plot) => {
        const lines = getLineStyles(plot.traces.length, theme, 1)
        return {
          ...plot,
          data: plot.traces.map(({x, y, name}, index) => ({
            x,
            y,
            name,
            type: 'scatter',
            mode: 'lines',
            line: lines[index],
          })),
          layout: {
            showlegend: true,
            legend: {x: 1, y: 1, xanchor: 'right', yanchor: 'top'},
            xaxis: {
              title: {text: plot.xLabel},
              autorange: true,
              zeroline: true,
            },
            yaxis: {
              title: {text: plot.yLabel},
              autorange: true,
              zeroline: true,
            },
          },
        }
      }),
    [value, resolveRef, magneticState, theme],
  )
  const provenanceFields = dmftFields.filter((field) => dmft?.[field] != null)

  if (loading || !plots.length) return null

  return (
    <Box sx={{width: '100%'}}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
        }}
      >
        {plots.map(({key, title, data, layout}) => (
          <Box key={key} sx={{minWidth: 0}}>
            <Typography variant='subtitle2' component='h4' sx={{mb: 1}}>
              {title}
            </Typography>
            <Box sx={{height: 350}}>
              <Plot
                // @ts-expect-error Legacy JS Plot does not expose its props to TypeScript.
                data={data}
                layout={layout}
                floatTitle={title}
                data-testid={`greens-functions-${key}`}
              />
            </Box>
          </Box>
        ))}
      </Box>
      {provenanceFields.length > 0 && (
        <Box sx={{mt: 2}}>
          <Typography variant='subtitle2' component='h4' sx={{mb: 1}}>
            DMFT
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            }}
          >
            {provenanceFields.map((field) => (
              <QuantityEditor
                key={field}
                layout={{
                  type: 'quantity',
                  property: `results/method/simulation/dmft/${field}`,
                  displayUnit: dmftDisplayUnits[field],
                  editable: false,
                }}
              />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  )
}
