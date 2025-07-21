import {
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material'
import React, {useCallback} from 'react'

export type VisibilityOption = 'all' | 'private'

type VisibilityControlProps = {
  visibility: VisibilityOption
  onChange: (visibility: VisibilityOption) => void
}

const visibilityLabels: Record<VisibilityOption, string> = {
  all: 'Public',
  private: 'Private',
}

export default function VisibilityControl({
  visibility,
  onChange,
}: VisibilityControlProps) {
  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value as VisibilityOption)
    },
    [onChange],
  )

  return (
    <Card>
      <CardContent>
        <Typography variant='h2' sx={{mb: 2}}>
          Project Visibility
        </Typography>
        <FormControl component='fieldset'>
          <RadioGroup value={visibility} onChange={handleChange}>
            {Object.entries(visibilityLabels).map(([key, label]) => (
              <FormControlLabel
                key={key}
                value={key}
                control={<Radio />}
                label={label}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </CardContent>
    </Card>
  )
}
