/* Created by scripts/generate_models.sh */

export type PersonalAccessTokenScope = {
  name: string
  value: string
  resource: string
  action: string
  description: string
}

export const personalAccessTokenScopes = [
  {
    "name": "ACTIONS_READ",
    "value": "actions:read",
    "resource": "actions",
    "action": "read",
    "description": "Read action definitions and action metadata."
  },
  {
    "name": "ACTIONS_RUN",
    "value": "actions:run",
    "resource": "actions",
    "action": "run",
    "description": "Execute actions."
  },
  {
    "name": "APPS_READ",
    "value": "apps:read",
    "resource": "apps",
    "action": "read",
    "description": "Read app definitions and app content."
  },
  {
    "name": "DATASETS_READ",
    "value": "datasets:read",
    "resource": "datasets",
    "action": "read",
    "description": "Read datasets."
  },
  {
    "name": "DATASETS_WRITE",
    "value": "datasets:write",
    "resource": "datasets",
    "action": "write",
    "description": "Create or update datasets."
  },
  {
    "name": "DATASETS_DELETE",
    "value": "datasets:delete",
    "resource": "datasets",
    "action": "delete",
    "description": "Delete datasets."
  },
  {
    "name": "DATASETS_ASSIGN_DOI",
    "value": "datasets:assign_doi",
    "resource": "datasets",
    "action": "assign_doi",
    "description": "Assign DOIs to datasets."
  },
  {
    "name": "ENTRIES_READ",
    "value": "entries:read",
    "resource": "entries",
    "action": "read",
    "description": "Read entries."
  },
  {
    "name": "ENTRIES_WRITE",
    "value": "entries:write",
    "resource": "entries",
    "action": "write",
    "description": "Create or update entries."
  },
  {
    "name": "FEDERATION_WRITE",
    "value": "federation:write",
    "resource": "federation",
    "action": "write",
    "description": "Write federation-related configuration or state."
  },
  {
    "name": "GRAPH_READ",
    "value": "graph:read",
    "resource": "graph",
    "action": "read",
    "description": "Read graph API data."
  },
  {
    "name": "GROUPS_READ",
    "value": "groups:read",
    "resource": "groups",
    "action": "read",
    "description": "Read groups."
  },
  {
    "name": "GROUPS_WRITE",
    "value": "groups:write",
    "resource": "groups",
    "action": "write",
    "description": "Create or update groups."
  },
  {
    "name": "GROUPS_DELETE",
    "value": "groups:delete",
    "resource": "groups",
    "action": "delete",
    "description": "Delete groups."
  },
  {
    "name": "INFO_READ",
    "value": "info:read",
    "resource": "info",
    "action": "read",
    "description": "Read instance and service information."
  },
  {
    "name": "MATERIALS_READ",
    "value": "materials:read",
    "resource": "materials",
    "action": "read",
    "description": "Read materials data."
  },
  {
    "name": "METAINFO_READ",
    "value": "metainfo:read",
    "resource": "metainfo",
    "action": "read",
    "description": "Read metainfo definitions."
  },
  {
    "name": "NORTH_READ",
    "value": "north:read",
    "resource": "north",
    "action": "read",
    "description": "Read NOMAD Remote Tools Hub resources."
  },
  {
    "name": "NORTH_RUN",
    "value": "north:run",
    "resource": "north",
    "action": "run",
    "description": "Run NOMAD Remote Tools Hub tools or jobs."
  },
  {
    "name": "SCHEMAS_READ",
    "value": "schemas:read",
    "resource": "schemas",
    "action": "read",
    "description": "Read schema definitions."
  },
  {
    "name": "SUGGESTIONS_READ",
    "value": "suggestions:read",
    "resource": "suggestions",
    "action": "read",
    "description": "Read suggestion data."
  },
  {
    "name": "SYSTEMS_READ",
    "value": "systems:read",
    "resource": "systems",
    "action": "read",
    "description": "Read systems data."
  },
  {
    "name": "UPLOADS_READ",
    "value": "uploads:read",
    "resource": "uploads",
    "action": "read",
    "description": "Read uploads."
  },
  {
    "name": "UPLOADS_WRITE",
    "value": "uploads:write",
    "resource": "uploads",
    "action": "write",
    "description": "Create or update uploads and upload contents."
  },
  {
    "name": "UPLOADS_PUBLISH",
    "value": "uploads:publish",
    "resource": "uploads",
    "action": "publish",
    "description": "Publish uploads."
  },
  {
    "name": "UPLOADS_PROCESS",
    "value": "uploads:process",
    "resource": "uploads",
    "action": "process",
    "description": "Process uploads."
  },
  {
    "name": "UPLOADS_ASSIGN_DOI",
    "value": "uploads:assign_doi",
    "resource": "uploads",
    "action": "assign_doi",
    "description": "Assign DOIs to uploads."
  },
  {
    "name": "UPLOADS_BUNDLE_READ",
    "value": "uploads_bundle:read",
    "resource": "uploads_bundle",
    "action": "read",
    "description": "Read upload bundles."
  },
  {
    "name": "UPLOADS_BUNDLE_WRITE",
    "value": "uploads_bundle:write",
    "resource": "uploads_bundle",
    "action": "write",
    "description": "Create or update upload bundles."
  },
  {
    "name": "USERS_READ",
    "value": "users:read",
    "resource": "users",
    "action": "read",
    "description": "Read user information."
  },
  {
    "name": "USERS_INVITE",
    "value": "users:invite",
    "resource": "users",
    "action": "invite",
    "description": "Invite users."
  },
  {
    "name": "EXTERNAL_OPTIMADE_READ",
    "value": "external_optimade:read",
    "resource": "external_optimade",
    "action": "read",
    "description": "Access the external OPTIMADE API."
  },
  {
    "name": "EXTERNAL_DCAT_READ",
    "value": "external_dcat:read",
    "resource": "external_dcat",
    "action": "read",
    "description": "Access the external DCAT API."
  },
  {
    "name": "EXTERNAL_H5GROVE_READ",
    "value": "external_h5grove:read",
    "resource": "external_h5grove",
    "action": "read",
    "description": "Access the external H5Grove API."
  }
] satisfies PersonalAccessTokenScope[]

