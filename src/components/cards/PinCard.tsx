import {
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardHeader,
  Typography,
  styled,
} from '@mui/material'
import React from 'react'

export type InfoCardProps = {
  title?: string
  subheader?: string
  avatar?: React.ReactNode
  description?: string
  onClick?: () => void
  height?: string | number
  actions?: React.ReactNode | React.ReactNode[]
}

const PinCardHeader = styled(CardHeader)(() => ({
  alignItems: 'flex-start',
  paddingBottom: 0,
}))

export default function PinCard({
  title,
  subheader,
  avatar,
  description,
  onClick,
  height,
  actions,
}: InfoCardProps) {
  return (
    <Card>
      <CardActionArea
        disabled={!onClick}
        onClick={onClick}
        sx={{
          height: height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
        }}
      >
        <PinCardHeader
          avatar={avatar}
          title={
            <Typography
              variant='h3'
              sx={{
                mt: -0.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                wordBreak: 'break-word',
              }}
            >
              {title}
            </Typography>
          }
          subheader={subheader}
        />
        <CardContent>
          <Typography
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
            color='text.secondary'
          >
            {description}
          </Typography>
        </CardContent>
      </CardActionArea>
      {actions && (
        <CardActions
          data-testid={'card-actions'}
          sx={{justifyContent: 'flex-end'}}
        >
          {actions}
        </CardActions>
      )}
    </Card>
  )
}
