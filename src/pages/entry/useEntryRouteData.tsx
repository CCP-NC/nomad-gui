import useRouteData from '../../components/routing/useRouteData'
import {appEntryRoute} from '../apps/appsRoute'
import entryRoute from './entryRoute'

export default function useEntryRouteData() {
  return useRouteData(entryRoute, appEntryRoute)
}
