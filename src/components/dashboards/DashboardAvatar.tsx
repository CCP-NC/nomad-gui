import {Box} from '@mui/material'

import {WebIcon} from '../misc/icons'

export type DashboardAvatarProps = {
  /** Optional absolute URL of an image (SVG/PNG/etc.) shipped by the plugin. */
  iconUrl?: string | null
  /** Pixel size for the rendered icon — both width and height. */
  size?: number
  /** Alt text / aria label for the image. */
  alt?: string
}

export default function DashboardAvatar({
  iconUrl,
  size = 30,
  alt,
}: DashboardAvatarProps) {
  if (iconUrl) {
    return (
      <Box
        component='img'
        src={iconUrl}
        alt={alt ?? ''}
        sx={{
          width: size,
          height: size,
          color: 'primary.main',
          objectFit: 'contain',
        }}
      />
    )
  }
  return <WebIcon sx={{fontSize: size, color: 'primary.main'}} />
}
