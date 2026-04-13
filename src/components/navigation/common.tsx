import {formatDistanceToNow} from 'date-fns'

export const reorderableListItemHeight = 40

export const formatLastVisited = (date: Date) => {
  try {
    return formatDistanceToNow(date, {addSuffix: true})
  } catch {
    return ''
  }
}
