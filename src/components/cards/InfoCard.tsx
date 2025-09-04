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

const InfoCardHeader = styled(CardHeader)(() => ({
  alignItems: 'flex-start',
  paddingBottom: 0,
}))

/**
 * InfoCard is used throughout the application to highlight content and make it easily interactable..
 */
export default function InfoCard({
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
        <InfoCardHeader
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
