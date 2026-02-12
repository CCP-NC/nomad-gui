import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Tooltip,
} from '@mui/material'
import React from 'react'

import {wrapModes} from './wrapModes'

interface WrapModeRadioProps {
  value?: string
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  disabled?: boolean
  className?: string
}

export const WrapModeRadio: React.FC<WrapModeRadioProps> = ({
  value,
  onChange,
  disabled,
  className,
}) => {
  return (
    <FormControl key='wrap' component='fieldset' className={className}>
      <FormLabel component='legend'>Wrap mode</FormLabel>
      <RadioGroup value={value} onChange={onChange}>
        {Object.entries(wrapModes).map(([key, data]) => (
          <FormControlLabel
            key={key}
            value={key}
            control={<Radio color='primary' disabled={disabled} />}
            label={
              <Tooltip title={wrapModes[key].description}>
                <span>{data.label}</span>
              </Tooltip>
            }
          />
        ))}
      </RadioGroup>
    </FormControl>
  )
}
