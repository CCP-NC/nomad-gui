export function toFieldPathKey(path: ReadonlyArray<string | number>): string {
  return path.map((segment) => String(segment)).join('.')
}
