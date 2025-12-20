// This file provides backwards compatibility for pages that import routes
// After file-based routing migration, routes are auto-generated in routeTree.gen.ts
// This file re-exports the Route objects with their original names for easier migration
import {Route as actionsRoute} from './routes/actions'
import {Route as actionInstanceRoute} from './routes/actions/$instanceId'
import {Route as actionsNewRoute} from './routes/actions/new'
import {Route as appsRoute} from './routes/apps'
import {Route as appRoute} from './routes/apps/$appPath.index'
import {Route as appEntryRoute} from './routes/apps/$appPath/$entryId'
import {Route as appEntryArchiveRoute} from './routes/apps/$appPath/$entryId/archive/$'
import {Route as appEntryLogsRoute} from './routes/apps/$appPath/$entryId/logs'
import {Route as groupsRoute} from './routes/groups'
import {Route as groupRoute} from './routes/groups/$groupId'
import {Route as northRoute} from './routes/north'
// import {Route as projectEntryArchiveRoute} from './routes/projects.$projectId.entries_.$entryId.archive/$'
import {Route as projectsRoute} from './routes/projects'
import {Route as projectRoute} from './routes/projects/$projectId'
import {Route as projectEntriesRoute} from './routes/projects/$projectId/entries.index'
import {Route as projectFilesRoute} from './routes/projects/$projectId/files/$'
import {Route as projectOverviewRoute} from './routes/projects/$projectId/index'
import {Route as projectSettingsRoute} from './routes/projects/$projectId/settings'
// import {Route as projectEntryRoute} from './routes/projects/$projectId_/entries/$entryId'
// import {Route as projectEntryLogsRoute} from './routes/projects/$projectId_/entries/$entryId/logs'
import {Route as settingsRoute} from './routes/settings'
import {Route as settingsAppearanceRoute} from './routes/settings/appearance'
import {Route as settingsProfileRoute} from './routes/settings/index'
import {Route as settingsTokensRoute} from './routes/settings/tokens'
import {Route as userRoute} from './routes/users/$userId'

// Re-export route objects
export {
  projectsRoute,
  projectRoute,
  projectFilesRoute,
  projectEntriesRoute,
  // projectEntryRoute,
  // projectEntryArchiveRoute,
  // projectEntryLogsRoute,
  projectOverviewRoute,
  projectSettingsRoute,
  appsRoute,
  appRoute,
  appEntryRoute,
  appEntryArchiveRoute,
  appEntryLogsRoute,
  actionsRoute,
  actionsNewRoute,
  actionInstanceRoute,
  groupsRoute,
  groupRoute,
  settingsRoute,
  settingsProfileRoute,
  settingsTokensRoute,
  settingsAppearanceRoute,
  userRoute,
  northRoute,
}

// Re-export search types
export type {ProjectsSearch} from './routes/projects'
export type {ProjectFilesSearch} from './routes/projects/$projectId/files/$'
export type {GroupsSearch} from './routes/groups'

// Re-export router context type
export type {RouterContext} from './routes/__root'
