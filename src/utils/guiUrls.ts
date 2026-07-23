import {AnyRouter} from '@tanstack/react-router'

/**
 * Derives the base URLs for v1 (Classic GUI) and v2 (New GUI) dynamically
 * from the TanStack Router basepath, respecting any prefix mounting paths.
 */
export function getGuiUrls(router: AnyRouter) {
  const basepath = router.options.basepath || ''
  const v2Base = basepath.replace(/\/+$/, '')

  let v1Base = '/gui/v1/'
  if (v2Base.endsWith('/v2')) {
    v1Base = `${v2Base.slice(0, -3)}/v1/`
  }

  return {
    v2Base: v2Base ? `${v2Base}/` : '/',
    v1Base,
  }
}
