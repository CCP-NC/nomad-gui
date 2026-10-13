import {Box, Typography, useTheme} from '@mui/material'
import {capitalize} from 'lodash-es'
import {useMemo} from 'react'

import Plot from '../../legacy/components/plotting/Plot'
import {getLineStyles} from '../../legacy/components/plotting/common'
import {Quantity} from '../../legacy/components/units/Quantity'
import {Unit} from '../../legacy/components/units/Unit'
import {DType, formatNumber} from '../../legacy/utils'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'
import useUnitContext from '../units/useUnitContext'

export type MeanSquaredDisplacement = AbstractItem & {
  type: 'mean_squared_displacement'
}

type DisplacementData = {
  type?: string
  label?: string
  times?: number[]
  value?: number[]
  diffusion_constant_value?: number
  diffusion_constant_error_type?: string
  diffusion_constant_errors?: number | number[]
}

const timeUnit = new Unit('second')
const displacementUnit = new Unit('meter**2')
const diffusionUnit = new Unit('meter**2 / second')

export default function MeanSquaredDisplacementViewer() {
  const {value: displacements, loading} = useArchiveProperty<
    DisplacementData[]
  >('results/properties/dynamical/mean_squared_displacement')
  const {units} = useUnitContext()
  const theme = useTheme()

  const plots = useMemo(() => {
    const groups = new Map<string, DisplacementData[]>()
    for (const displacement of displacements || []) {
      if (
        !Array.isArray(displacement?.times) ||
        !Array.isArray(displacement?.value) ||
        !displacement.times.length ||
        displacement.times.length !== displacement.value.length
      ) {
        continue
      }
      const type = displacement.type || 'unspecified'
      const group = groups.get(type) || []
      group.push(displacement)
      groups.set(type, group)
    }

    return Array.from(groups, ([type, values]) => {
      const lineStyles = getLineStyles(values.length, theme, 1)
      const title = `${capitalize(type)} mean squared displacements`
      const data = values.map((displacement, index) => {
        let name = displacement.label || type
        if (displacement.diffusion_constant_value != null) {
          const diffusion = new Quantity(
            displacement.diffusion_constant_value,
            diffusionUnit,
          ).toSystem(units)
          name += `: D=${formatNumber(diffusion.value(), DType.Float, 'scientific', 2)} ${diffusion.label()}`
        }
        const error = Array.isArray(displacement.diffusion_constant_errors)
          ? displacement.diffusion_constant_errors[0]
          : displacement.diffusion_constant_errors
        if (error != null) {
          const label =
            displacement.diffusion_constant_error_type ===
            'Pearson correlation coefficient'
              ? 'R'
              : 'error'
          name += `; ${label}=${formatNumber(error, DType.Float, 'standard', 2)}`
        }
        return {
          x: new Quantity(displacement.times, timeUnit).toSystem(units).value(),
          y: new Quantity(displacement.value, displacementUnit)
            .toSystem(units)
            .value(),
          name,
          type: 'scatter',
          mode: 'lines',
          line: lineStyles[index],
        }
      })
      return {
        type,
        title,
        data,
        layout: {
          showlegend: true,
          legend: {x: 1, y: 1, xanchor: 'right'},
          xaxis: {
            title: {text: `Time (${timeUnit.toSystem(units).label()})`},
            type: 'log',
            autorange: true,
            zeroline: false,
          },
          yaxis: {
            title: {text: `MSD (${displacementUnit.toSystem(units).label()})`},
            type: 'log',
            autorange: true,
            zeroline: false,
          },
        },
      }
    })
  }, [displacements, units, theme])

  if (loading || !plots.length) return null

  return (
    <Box sx={{width: '100%'}}>
      {plots.map(({type, title, data, layout}) => (
        <Box key={type} sx={{mb: 2}}>
          <Typography variant='subtitle2' sx={{mb: 1}}>
            {title}
          </Typography>
          <Box sx={{height: 450}}>
            <Plot
              // @ts-expect-error Legacy JS Plot does not expose its props to TypeScript.
              data={data}
              layout={layout}
              floatTitle={title}
              data-testid={`mean-squared-displacement-${type}`}
            />
          </Box>
        </Box>
      ))}
    </Box>
  )
}
