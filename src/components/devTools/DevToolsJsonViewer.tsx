import {Box} from '@mui/material'
import {JsonViewer, defineDataType} from '@textea/json-viewer'

const otherDataType = defineDataType({
  is: (value) => {
    return ['string', 'object', 'array', 'number'].indexOf(typeof value) === -1
  },
  Component: ({value}) => typeof value,
})

export default function DevToolsJsonViewer({value}: {value: unknown}) {
  return (
    <Box sx={{padding: 1}}>
      <JsonViewer
        value={value}
        defaultInspectDepth={1}
        style={{fontSize: 10}}
        valueTypes={[otherDataType]}
      />
    </Box>
  )
}
