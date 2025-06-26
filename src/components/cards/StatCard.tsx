import {Card, CardContent, Tooltip, Typography} from '@mui/material'

import {approxInteger} from '../../utils/utils'

export interface StatCardProps {
  value: number | string | undefined
  label: string
  unit?: string
}

export default function StatCard({value, label, unit = ''}: StatCardProps) {
  const approxValue = typeof value === 'number' ? approxInteger(value) : value
  const tooltipValue =
    typeof value === 'number' ? value.toLocaleString() : value

  return (
    <Card>
      <CardContent sx={{textAlign: 'center', my: 'auto'}}>
        <Tooltip title={tooltipValue ?? 'No value'} placement='top'>
          <Typography sx={{fontSize: 36, fontWeight: 'bold'}}>
            {approxValue ?? '?'} {unit}
          </Typography>
        </Tooltip>
        <Typography>{label}</Typography>
      </CardContent>
    </Card>
  )
}
