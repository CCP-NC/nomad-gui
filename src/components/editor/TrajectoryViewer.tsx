import {Trajectories} from '../../legacy/components/visualization/Trajectory'
import {useArchiveProperty} from '../archive/useArchive'
import {AbstractItem} from '../layout/Layout'

export type Trajectory = AbstractItem & {
  type: 'trajectories'
}

/**
 * Wrapper for rendering all trajectories from a NOMAD archive.
 */
export default function TrajectoryViewer() {
  const {value: trajectories, loading} = useArchiveProperty(
    'results/properties/thermodynamic/trajectory',
  )

  if (loading) return null

  return (
    <Trajectories
      /* @ts-expect-error TS cannot figure out the props because it comes from a legacy JS code */
      trajectories={trajectories}
    />
  )
}
