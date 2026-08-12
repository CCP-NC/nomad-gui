import {describe, expect, it} from 'vitest'

import {
  getGuiUrl,
  getGuiUrls,
  parseGuiDestinationSearch,
  parseGuiHandoffHash,
  resolveGuiDestination,
} from './guiUrls'

const router = (basepath: string) => ({options: {basepath}}) as any

describe('getGuiUrls', () => {
  it('keeps the legacy sibling mapping for /gui/v2 deployments', () => {
    expect(getGuiUrls(router('/prod/v1/develop/gui/v2'))).toEqual({
      v2Base: '/prod/v1/develop/gui/v2/',
      v1Base: '/prod/v1/develop/gui/',
    })
  })

  it('places v1 below a clean public v2 base', () => {
    expect(getGuiUrls(router('/develop'))).toEqual({
      v2Base: '/develop/',
      v1Base: '/develop/gui/',
    })
  })

  it('builds selector URLs without a double slash at the root', () => {
    expect(getGuiUrl(router(''), 'select-gui')).toBe('/select-gui')
    expect(getGuiUrl(router('/develop'), 'select-gui')).toBe(
      '/develop/select-gui',
    )
  })
})

describe('GUI selector destinations', () => {
  it('preserves reserved characters in fragment handoffs', () => {
    expect(
      parseGuiHandoffHash(
        '#nomad-entry-path=/data/foo&bar%3Fbaz',
        'entry-path',
      ),
    ).toBe('/data/foo&bar?baz')
    expect(
      parseGuiHandoffHash(
        '#nomad-file-path=folder/report%26final.txt',
        'file-path',
      ),
    ).toBe('folder/report&final.txt')
    const encodedSlashPath = parseGuiHandoffHash(
      '#nomad-entry-path=/data/foo%2Fbar',
      'entry-path',
    )
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: 'entry-123',
          entryPath: encodedSlashPath,
        }),
      ).v2Url,
    ).toBe('/develop/apps/entries/entry-123/archive/foo%2Fbar')
    const encodedFilePath = parseGuiHandoffHash(
      '#nomad-file-path=folder/report%2Ffinal%23v2.txt',
      'file-path',
    )
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'project-files',
          projectId: 'project-123',
          filePath: encodedFilePath,
        }),
      ).v2Url,
    ).toBe('/develop/projects/project-123/files/folder/report%2Ffinal%23v2.txt')
    expect(parseGuiHandoffHash('#other=value', 'entry-path')).toBeUndefined()
  })

  it('maps a project to its corresponding v1 and v2 pages', () => {
    const destination = parseGuiDestinationSearch({
      destination: 'project',
      projectId: 'upload-123',
    })
    expect(resolveGuiDestination(router('/develop'), destination)).toEqual({
      v1Url: '/develop/gui/user/uploads/upload/id/upload-123',
      v2Url: '/develop/projects/upload-123',
    })
  })

  it('maps a custom search app to its corresponding v1 and v2 pages', () => {
    const destination = parseGuiDestinationSearch({
      destination: 'app',
      appId: 'calculations',
    })
    expect(resolveGuiDestination(router('/develop'), destination)).toEqual({
      v1Url: '/develop/gui/search/calculations',
      v2Url: '/develop/apps/calculations',
    })
  })

  it('maps GUI tool routes to their collision-free v2 names', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({destination: 'north-tools'}),
      ),
    ).toEqual({
      v1Url: '/develop/gui/analyze/north',
      v2Url: '/develop/north-tools',
    })
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'dashboard',
          dashboardId: 'example',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/',
      v2Url: '/develop/dashboard-tools/example',
    })
  })

  it('rejects arbitrary redirects and incomplete destinations', () => {
    expect(
      parseGuiDestinationSearch({destination: 'https://example.com'}),
    ).toEqual({
      destination: 'home',
      entryId: undefined,
      entryPath: undefined,
      projectId: undefined,
      filePath: undefined,
      datasetId: undefined,
      doi: undefined,
      dashboardId: undefined,
    })
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({destination: 'entry'}),
      ),
    ).toEqual({v1Url: '/develop/gui/', v2Url: '/develop/'})
  })

  it('maps project files and preserves an optional file path', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'project-files',
          projectId: 'upload-123',
          filePath: 'folder/file name.txt',
        }),
      ),
    ).toEqual({
      v1Url:
        '/develop/gui/user/uploads/upload/id/upload-123/files/folder/file%20name.txt',
      v2Url: '/develop/projects/upload-123/files/folder/file%20name.txt',
    })
  })

  it('maps dataset entries to the v1 and v2 dataset-entry pages', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'dataset-entry',
          datasetId: 'dataset-123',
          entryId: 'entry-456',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/dataset/id/dataset-123/entry/id/entry-456',
      v2Url: '/develop/datasets/dataset-123/entry-456',
    })
  })

  it('preserves nested entry paths across v1 and v2 route namespaces', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: 'entry-123',
          entryPath: 'data/results/properties',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/entry/id/entry-123/data/results/properties',
      v2Url: '/develop/apps/entries/entry-123/archive/results/properties',
    })

    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'project-entry',
          projectId: 'project-123',
          entryId: 'entry-123',
          entryPath: 'logs',
        }),
      ),
    ).toEqual({
      v1Url:
        '/develop/gui/user/uploads/upload/id/project-123/entry/id/entry-123/logs',
      v2Url: '/develop/projects/project-123/entries/entry-123/logs',
    })

    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'dataset-entry',
          datasetId: 'dataset-123',
          entryId: 'entry-123',
          entryPath: 'data/results/properties',
        }),
      ),
    ).toEqual({
      v1Url:
        '/develop/gui/dataset/id/dataset-123/entry/id/entry-123/data/results/properties',
      v2Url:
        '/develop/datasets/dataset-123/entry-123/archive/results/properties',
    })
  })

  it('keeps an explicit entries search app in the v1 route', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          appId: 'entries',
          entryId: 'entry-123',
          entryPath: 'data/results',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/search/entries/entry/id/entry-123/data/results',
      v2Url: '/develop/apps/entries/entry-123/archive/results',
    })
  })

  it('normalizes legacy indexed archive paths and preserves nested data sections', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: 'entry-123',
          entryPath: 'data/run:0/calculation:1/energy',
        }),
      ).v2Url,
    ).toBe('/develop/apps/entries/entry-123/archive/run/0/calculation/1/energy')

    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: 'entry-123',
          entryPath: 'data/data/elements/0',
        }),
      ).v2Url,
    ).toBe('/develop/apps/entries/entry-123/archive/data/elements/0')
  })

  it('encodes path-segment IDs and DOI parts', () => {
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: '../entry?query=value',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/entry/id/..%2Fentry%3Fquery%3Dvalue',
      v2Url: '/develop/apps/entries/..%2Fentry%3Fquery%3Dvalue',
    })
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'entry',
          entryId: 'entry-123',
          appId: 'perovskite-solar-cells-database',
        }),
      ),
    ).toEqual({
      v1Url:
        '/develop/gui/search/perovskite-solar-cells-database/entry/id/entry-123',
      v2Url: '/develop/apps/perovskite-solar-cells-database/entry-123',
    })
    expect(
      resolveGuiDestination(
        router('/develop'),
        parseGuiDestinationSearch({
          destination: 'dataset-doi',
          doi: '10.1000/a b/../c?query=value',
        }),
      ),
    ).toEqual({
      v1Url: '/develop/gui/dataset/doi/10.1000/a%20b/%2E%2E/c%3Fquery%3Dvalue',
      v2Url: '/develop/datasets/doi/10.1000/a%20b/%2E%2E/c%3Fquery%3Dvalue',
    })
  })
})
