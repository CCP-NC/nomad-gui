import {Typography as MUITypography, TypographyProps} from '@mui/material'
import React from 'react'

/**
 * The typography with TypographyPropsVariantOverrides. The following variants are disabled
 *
 * overline, caption, body2, subtitle1
 *
 * The monospace variant is overridden by fontFamily: "Roboto Mono", monospace
 */
const Typography = function Typography(props: TypographyProps) {
  return <MUITypography {...props} />
}

export default Typography
