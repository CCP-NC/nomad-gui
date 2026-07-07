import {useNorthTools} from '../../hooks/useNorthTools'
import {RecentItemProps} from '../navigation/RecentItems'
import useRecent from '../userStorage/useUserStorageRecent'

export function useAddRecentTool() {
  const {add} = useRecent<RecentItemProps>('north.recent')
  const {getTool} = useNorthTools()

  return (toolName: string) => {
    const tool = getTool(toolName)
    add(toolName, {
      id: toolName,
      title: tool?.title || toolName,
      path: '',
      lastVisited: new Date(),
    })
  }
}
