export function getRawFileUrl(path: string): string {
  const encodedFilePath = path.split('/').map(encodeURIComponent).join('/')
  return encodedFilePath ? `raw/${encodedFilePath}` : 'raw/'
}
