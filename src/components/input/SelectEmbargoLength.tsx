import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
} from '@mui/material'

interface Props {
  embargo: number
  onChange: (value: number) => void
  disabledReason: string
  hideLabel?: boolean
}
function SelectEmbargoLength({
  embargo,
  onChange,
  disabledReason,
  hideLabel = false,
}: Props) {
  return (
    <FormControl fullWidth variant='outlined'>
      {!hideLabel && (
        <InputLabel shrink htmlFor='embargo-label-placeholder'>
          Embargo period
        </InputLabel>
      )}
      <Select
        value={embargo}
        onChange={(event) => onChange(event.target.value as number)}
        displayEmpty
        name='embargo'
        disabled={!!disabledReason}
      >
        <MenuItem value={0}>
          <em>No embargo</em>
        </MenuItem>
        <MenuItem value={3}>3</MenuItem>
        <MenuItem value={6}>6</MenuItem>
        <MenuItem value={12}>12</MenuItem>
        <MenuItem value={24}>24</MenuItem>
        <MenuItem value={36}>36</MenuItem>
      </Select>
      <FormHelperText>
        {disabledReason ||
          (embargo > 0
            ? 'months before the data becomes public'
            : 'archive without embargo')}
      </FormHelperText>
    </FormControl>
  )
}
export default SelectEmbargoLength
