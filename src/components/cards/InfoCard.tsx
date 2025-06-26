import {
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Typography,
} from '@mui/material'

export type InfoCardProps = {
  title?: string
  text?: string
  href?: string
  icon?: React.ComponentType
  sx?: object
  onClick?: () => void
}

export default function InfoCard({
  title,
  text,
  href,
  icon,
  sx,
  onClick,
}: InfoCardProps) {
  return (
    <Card sx={{height: '100%', ...sx}}>
      <CardActionArea
        href={href || '#'}
        target={href ? '_blank' : ''}
        sx={{pt: 1, height: '100%'}}
        onClick={onClick}
      >
        {icon && (
          <CardMedia component={icon} sx={{fontSize: 64, margin: 'auto'}} />
        )}
        <CardContent sx={{pt: 0}}>
          {title && (
            <Typography variant='h3' align='center'>
              {title}
            </Typography>
          )}
          {text && <Typography align='center'>{text}</Typography>}
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
