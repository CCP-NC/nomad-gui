export type ParsedHDF5Reference = {
  /**
   * The upload that contains the referenced file. Undefined for references that
   * are relative to the upload of the entry that holds the reference.
   */
  uploadId?: string
  /**
   * The upload file source that contains the referenced file, usually `raw`.
   * Undefined for references that do not spell out an upload.
   */
  source?: string
  /**
   * The path of the HDF5 file within its upload.
   */
  filePath: string
  /**
   * The absolute path of the dataset within the HDF5 file. Always starts with
   * a `/`, even if the reference itself uses a relative dataset path.
   */
  datasetPath: string
}

const uploadFileRegex = /^.*?\/uploads\/([^/]+)\/([^/]+)\/(.+)$/

/**
 * Splits an HDF5 reference into the referenced file and dataset. Returns
 * undefined if the value is not a valid HDF5 reference.
 */
export function parseHDF5Reference(
  value: string | undefined,
): ParsedHDF5Reference | undefined {
  if (!value) return undefined

  const separatorIndex = value.indexOf('#')
  if (separatorIndex < 0) return undefined

  const file = value.slice(0, separatorIndex).trim()
  const dataset = value.slice(separatorIndex + 1).trim()
  if (!file || !dataset) return undefined

  const datasetPath = dataset.startsWith('/') ? dataset : `/${dataset}`

  const uploadFileMatch = uploadFileRegex.exec(file)
  if (uploadFileMatch) {
    return {
      uploadId: uploadFileMatch[1],
      source: uploadFileMatch[2],
      filePath: uploadFileMatch[3],
      datasetPath,
    }
  }

  return {filePath: file.replace(/^\/+/, ''), datasetPath}
}
