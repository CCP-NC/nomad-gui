import {Edit, Share} from '@mui/icons-material'
import {
  Button,
  CardActions,
  CardContent,
  CardHeader,
  IconButton,
  Typography,
} from '@mui/material'
import Card from '@mui/material/Card'
import * as React from 'react'

import {useRoute} from '../../hooks/useRoute'

export const DetailView = () => {
  const {fullMatch} = useRoute()

  return (
    <Card>
      <CardHeader
        title={fullMatch[fullMatch.length - 1].path}
        subheader='Last Modified: September 17, 2023'
        action={
          <IconButton aria-label='edit'>
            <Edit />
          </IconButton>
        }
      />
      <CardContent>
        <Typography variant='body1'>
          Description or details about the Entry
        </Typography>
      </CardContent>
      <CardActions>
        <Button variant='outlined' startIcon={<Share />}>
          Share
        </Button>
      </CardActions>
    </Card>
  )
}
