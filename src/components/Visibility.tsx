import {Chip} from '@mui/material'

export type VisibilityStatusType = 'only you' | 'shared' | 'everyone'

export type VisibilityProps = {
  status: VisibilityStatusType
}

export default function Visibility({status}: VisibilityProps) {
  return <Chip size='small' label={status} />
}
