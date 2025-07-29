import {Skeleton} from '@mui/material'

type CardSkeletonsProps = {
  count?: number
  width?: number | string
  height?: number | string
  variant?: 'rectangular' | 'rounded'
}

export const CardSkeletons = ({
  count = 3,
  width = 200,
  height = 200,
  variant = 'rounded',
}: CardSkeletonsProps) => (
  <>
    {Array.from({length: count}, (_, i) => (
      <Skeleton key={i} variant={variant} width={width} height={height} />
    ))}
  </>
)
