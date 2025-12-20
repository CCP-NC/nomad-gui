import {DirectoryIcon, FileIcon} from '../../components/misc/icons'

export function DirectoryOrFileIcon({type}: {type: 'Directory' | 'File'}) {
  return type === 'Directory' ? <DirectoryIcon /> : <FileIcon />
}
