import {
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardHeader,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  styled,
} from '@mui/material'
import React, {useState} from 'react'

import {MoreVertIcon} from '../misc/icons'

export type InfoCardProps = {
  title?: string
  subheader?: string
  avatar?: React.ReactNode
  description?: string
  onClick?: () => void
  height?: string | number
  actions?: React.ReactNode | React.ReactNode[]
  size?: 'lg' | 'sm'
}

const InfoCardHeader = styled(CardHeader)(() => ({
  alignItems: 'flex-start',
  paddingBottom: 0,
}))

/**
 * InfoCard is used throughout the application to highlight content and make it easily interactable.
 */
export default function InfoCard({
  title,
  subheader,
  avatar,
  description,
  onClick,
  height,
  actions,
  size = 'lg',
}: InfoCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const isMenuOpen = Boolean(anchorEl)

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleMenuItemClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    handleMenuClose()
  }

  const isSmallSize = size === 'sm'

  return (
    <Card>
      <Box
        display='flex'
        flexDirection={'row'}
        alignItems={'center'}
        sx={{width: '100%'}}
      >
        <CardActionArea
          disabled={!onClick}
          onClick={onClick}
          sx={{
            height: height || (isSmallSize ? 'auto' : undefined),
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
            sx={{mb: +isSmallSize}}
          />
          {!isSmallSize && description && (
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
          )}
        </CardActionArea>
        {isSmallSize && actions && (
          <>
            <IconButton onClick={handleMenuClick} data-testid={'card-action'}>
              <MoreVertIcon />
            </IconButton>
            <Menu
              id='actions-menu'
              anchorEl={anchorEl}
              open={isMenuOpen}
              onClose={handleMenuClose}
              onClick={(e) => e.stopPropagation()}
            >
              {Array.isArray(actions) ? (
                actions.map((action, index) => (
                  <MenuItem key={index} onClick={handleMenuItemClick}>
                    {action}
                  </MenuItem>
                ))
              ) : (
                <MenuItem onClick={handleMenuItemClick}>{actions}</MenuItem>
              )}
            </Menu>
          </>
        )}
      </Box>
      {!isSmallSize && actions && (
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
