import {Box} from '@mui/material'
import {useMemo} from 'react'

import GeometryOptimization from '../../legacy/components/visualization/GeometryOptimization'
import {resolveInternalRef} from '../../legacy/utils'
import {Archive} from '../../models/archive'
import {MSectionResponse} from '../../models/graphResponseModels'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

type GeometryOptimizationConvergence = {
  energies?: MSectionResponse | undefined
  trajectory?: (MSectionResponse | undefined)[]
  system_optimized?: MSectionResponse | undefined
}

export type GeometryOptimization = AbstractItem & {
  type: 'geometry_optimization'
}

export default function GeometryOptimizationViewer() {
  const {value: archive, resolveRef, loading} = useArchiveProperty<Archive>('')

  const index = useMemo(() => {
    return {
      ...(archive as MSectionResponse),
      ...((archive as MSectionResponse)?.metadata || {}),
    } as Archive
  }, [archive])

  const geoOptProps = index?.results?.properties?.geometry_optimization

  // Resolve energies
  let energies: boolean | undefined | MSectionResponse = false
  const energiesArchive =
    archive?.results?.properties?.geometry_optimization?.energies
  if (energiesArchive) {
    if (resolveRef) {
      energies = resolveRef(
        energiesArchive?.startsWith('#')
          ? energiesArchive
          : `/${energiesArchive}`,
      )
    } else {
      energies = resolveInternalRef(energiesArchive, archive)
    }
  }

  // Resolve convergence properties
  const convergence: GeometryOptimizationConvergence = {}
  if (convergence && resolveRef) {
    if (geoOptProps.trajectory) {
      convergence.trajectory = geoOptProps.trajectory.map((path: string) =>
        resolveRef(path?.startsWith('#') ? path : `/${path}`),
      )
    }
    if (geoOptProps.system_optimized) {
      convergence.system_optimized = resolveRef(
        geoOptProps.system_optimized?.startsWith('#')
          ? geoOptProps.system_optimized
          : `/${geoOptProps.system_optimized}`,
      )
    }
    if (geoOptProps.energies) {
      convergence.energies = resolveRef(
        geoOptProps.energies?.startsWith('#')
          ? geoOptProps.energies
          : `/${geoOptProps.energies}`,
      )
    }
  }

  if (loading) return null

  return (
    <Box sx={{width: '100%', height: '100%'}}>
      <GeometryOptimization
        /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
        energies={energies}
        convergence={convergence}
      />
    </Box>
  )
}
