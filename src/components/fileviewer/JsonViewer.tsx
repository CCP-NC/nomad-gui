import {
  JsonViewer as TexteaJsonViewer,
  JsonViewerProps as TexteaJsonViewerProps,
  defineDataType,
} from '@dataxpdtn/mui-json-viewer'
import {Link, useTheme} from '@mui/material'

function isValidURL(value: string) {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

const urlType = defineDataType<URL | string>({
  is: (value) =>
    value instanceof URL || (typeof value === 'string' && isValidURL(value)),
  Component: (props) => {
    const url = props.value.toString()
    return (
      <Link href={url} target='_blank' rel='noopener noreferrer'>
        {url}
      </Link>
    )
  },
})

export type JsonViewerProps = TexteaJsonViewerProps & {
  // if true, adds default value types like urlType
  hasDefaultValueTypes?: boolean
}

export default function JsonViewer({
  hasDefaultValueTypes = true,
  valueTypes = [],
  ...otherProps
}: JsonViewerProps) {
  const theme = useTheme()
  valueTypes = hasDefaultValueTypes ? [urlType, ...valueTypes] : valueTypes
  return (
    <TexteaJsonViewer
      rootName={false}
      {...otherProps}
      theme={theme.palette.mode}
      sx={{background: 'none'}}
      valueTypes={valueTypes}
    />
  )
}
