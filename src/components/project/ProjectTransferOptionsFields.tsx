import {Checkbox, FormControlLabel, FormGroup, Typography} from '@mui/material'

import {projectTransferOptions} from '../../models/projectTransferOptionsData'

export type ProjectTransferOptions = Record<string, boolean>

type TransferOption = {
  title: string
  description: string
  default: boolean
}

const transferOptionFields = Object.entries(
  projectTransferOptions.properties,
).filter(([key]) => key.startsWith('include_')) as [string, TransferOption][]

export const defaultProjectTransferOptions: ProjectTransferOptions =
  Object.fromEntries(
    transferOptionFields.map(([key, option]) => [key, option.default]),
  )

export function projectTransferOptionsAreValid(
  options: ProjectTransferOptions,
): boolean {
  return Boolean(options.include_raw_files || options.include_archive_files)
}

interface Props {
  options: ProjectTransferOptions
  onChange: (key: string, value: boolean) => void
}

export default function ProjectTransferOptionsFields({
  options,
  onChange,
}: Props) {
  return (
    <FormGroup>
      {transferOptionFields.map(([key, option]) => (
        <div key={key}>
          <FormControlLabel
            label={option.title}
            control={
              <Checkbox
                checked={options[key] ?? false}
                inputProps={{
                  'aria-describedby': `transfer-${key}-help`,
                }}
                onChange={(_, checked) => onChange(key, checked)}
              />
            }
          />
          <Typography
            id={`transfer-${key}-help`}
            variant='body2'
            color='text.secondary'
            sx={{ml: 4, mb: 1}}
          >
            {option.description}
          </Typography>
        </div>
      ))}
    </FormGroup>
  )
}
