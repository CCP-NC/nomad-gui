import {JsonViewerProps} from '@textea/json-viewer'

import JsonViewer from './JsonViewer'
import useFileContents from './useFileContents'

type JsonFileViewerProps = Omit<JsonViewerProps, 'value'> & {
  file: string
}
export default function JsonFileViewer({file, ...props}: JsonFileViewerProps) {
  const data = useFileContents(file)
  return <JsonViewer {...props} value={data} />
}
