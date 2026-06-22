import React from 'react'

import SplitChip from './SplitChip'

export type StatusProps = {
  firstLabel: string
  secondLabel: string
  firstIcon: React.ReactElement
  secondIcon: React.ReactElement
  firstColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  secondColor?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  variant?: 'default' | 'icon'
}

export default function Status({
  firstLabel,
  secondLabel,
  firstIcon,
  secondIcon,
  firstColor = 'default',
  secondColor = 'default',
  variant = 'default',
}: StatusProps) {
  return variant === 'icon' ? (
    <SplitChip
      firstIcon={firstIcon}
      secondIcon={secondIcon}
      firstColor={firstColor}
      secondColor={secondColor}
    />
  ) : (
    <SplitChip
      firstLabel={firstLabel}
      secondLabel={secondLabel}
      firstIcon={firstIcon}
      secondIcon={secondIcon}
      firstColor={firstColor}
      secondColor={secondColor}
    />
  )
}
