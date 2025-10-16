// Collects every logo in this folder as URLs at build time
const files = import.meta.glob(
  './**/*.{svg,png,webp,jpg,jpeg,ico,gif,avif,bmp}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>

const urlByKey = new Map<string, string>()
const baseCollision = new Set<string>()

for (const [key, url] of Object.entries(files)) {
  const noDot = key.replace(/^\.\//, '')
  const base = noDot.split('/').pop()!

  urlByKey.set(noDot, url)
  urlByKey.set(`./${noDot}`, url)
  urlByKey.set(`/src/assets/${noDot}`, url)
  urlByKey.set(`assets/${noDot}`, url)

  if (urlByKey.has(base)) {
    baseCollision.add(base)
  } else {
    urlByKey.set(base, url)
  }
}
for (const b of baseCollision) urlByKey.delete(b)

function normalize(input: string): string {
  let s = input.replaceAll('\\', '/')
  const idx = s.indexOf('assets/')
  if (idx !== -1) s = s.slice(idx + 'assets/'.length)
  s = s
    .replace(/^src\//, '')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
  return s
}

export function getLogoUrl(pathLike: string | undefined): string | undefined {
  if (!pathLike) {
    return undefined
  }
  const norm = normalize(pathLike)
  return (
    urlByKey.get(norm) ||
    urlByKey.get(`./${norm}`) ||
    urlByKey.get(`/src/assets/${norm}`) ||
    urlByKey.get(norm.split('/').pop()!)
  )
}
