import {describe, expect, it, vi} from 'vitest'

// Enable the new NORTH hub API before importing `queries` — `enableNewHubApi`
// is read from the config at module load (see nomad-FAIR!2881).
vi.mock('../config', () => ({
  default: {
    north: {enabled: true, enable_new_hub_api: true},
    services: {
      https: false,
      api_host: 'localhost',
      api_port: 8000,
      api_base_path: '/fairdi/nomad/latest',
    },
    ui: {north_base: 'https://north-base.com'},
  },
}))

import {getNorthToolsOptions} from './queries'

describe('getNorthToolsOptions (new hub API)', () => {
  it('fetches the bare north/tools array and normalizes it to a record', async () => {
    const api = {
      get: vi.fn().mockResolvedValue([
        {name: 'jupyter', title: 'Jupyter'},
        {name: 'vesta', title: 'Vesta'},
      ]),
    }
    const options = getNorthToolsOptions(api as never)
    const data = await options.queryFn!(undefined as never)

    // New hub API uses `north/tools` (no trailing slash) returning a bare array.
    expect(api.get).toHaveBeenCalledWith('north/tools')
    // `select` still receives the normalized `{data: Tool[]}` shape.
    const record = options.select!(data as never)
    expect(Object.keys(record)).toEqual(['jupyter', 'vesta'])
    expect(record.vesta.title).toBe('Vesta')
  })
})
