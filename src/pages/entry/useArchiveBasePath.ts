import {useParams} from '@tanstack/react-router'

/** The route of the archive root of the current entry. */
export default function useArchiveBasePath() {
  const {datasetId, appPath, projectId, entryId} = useParams({strict: false})
  if (datasetId) return `/datasets/${datasetId}/${entryId}/archive`
  if (appPath) return `/apps/${appPath}/${entryId}/archive`
  return `/projects/${projectId}/entries/${entryId}/archive`
}
