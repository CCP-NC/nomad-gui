import {Box, Card, CardContent, CardHeader, Typography} from '@mui/material'

import ProcessStatus from '../../components/misc/ProcessStatus'
import {formatDate} from '../../utils/date'

// Helper function to format titles
const snakeToTitleCase = (str: string) => {
  return str
    .split('_')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

type ActionInstanceMetadataProps = {
  metadata: Record<string, unknown>
}

export default function ActionInstanceMetadata({
  metadata,
}: ActionInstanceMetadataProps) {
  return (
    <Card>
      <CardHeader title='General Information' />
      <CardContent>
        {Object.entries(metadata).map(([key, value]) => (
          <Box
            key={key}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mb: 1,
            }}
          >
            <Typography variant='body1' sx={{fontWeight: 'bold'}}>
              {snakeToTitleCase(key)}:
            </Typography>
            {key === 'status' ? (
              <ProcessStatus entity={{process_status: value as string}} />
            ) : (
              <Typography variant='body1'>
                {key === 'created_at' || key === 'updated_at'
                  ? formatDate(value as string)
                  : String(value)}
              </Typography>
            )}
          </Box>
        ))}
      </CardContent>
    </Card>
  )
}
