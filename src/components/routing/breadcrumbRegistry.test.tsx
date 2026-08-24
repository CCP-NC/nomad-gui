import {resolveBreadcrumbs} from './breadcrumbRegistry'

describe('resolveBreadcrumbs', () => {
  it.each<{
    description: string
    path: string
    params: Record<string, string>
    expectedBreadcrumbs: Array<{path: string; label: string}>
    unexpectedPaths?: string[]
  }>([
    {
      description: 'no array indices - simple section navigation',
      path: '/projects/abc/entries/123/archive/data/section',
      params: {projectId: 'abc', entryId: '123', _splat: 'data/section'},
      expectedBreadcrumbs: [
        {path: '/projects/abc/entries/123/archive/data', label: 'data'},
        {
          path: '/projects/abc/entries/123/archive/data/section',
          label: 'section',
        },
      ],
    },
    {
      description: 'single array index - merges index with parent section',
      path: '/projects/abc/entries/123/archive/run/0/calculation',
      params: {projectId: 'abc', entryId: '123', _splat: 'run/0/calculation'},
      expectedBreadcrumbs: [
        {path: '/projects/abc/entries/123/archive/run/0', label: 'run[0]'},
        {
          path: '/projects/abc/entries/123/archive/run/0/calculation',
          label: 'calculation',
        },
      ],
      unexpectedPaths: ['/projects/abc/entries/123/archive/run'],
    },
    {
      description: 'multiple array indices - each index merges with its parent',
      path: '/projects/abc/entries/123/archive/run/0/calculation/1/energy',
      params: {
        projectId: 'abc',
        entryId: '123',
        _splat: 'run/0/calculation/1/energy',
      },
      expectedBreadcrumbs: [
        {path: '/projects/abc/entries/123/archive/run/0', label: 'run[0]'},
        {
          path: '/projects/abc/entries/123/archive/run/0/calculation/1',
          label: 'calculation[1]',
        },
        {
          path: '/projects/abc/entries/123/archive/run/0/calculation/1/energy',
          label: 'energy',
        },
      ],
      unexpectedPaths: [
        '/projects/abc/entries/123/archive/run',
        '/projects/abc/entries/123/archive/run/0/calculation',
      ],
    },
    {
      description: 'archive as last segment - no splat path',
      path: '/projects/abc/entries/123/archive',
      params: {projectId: 'abc', entryId: '123'},
      expectedBreadcrumbs: [
        {path: '/projects/abc/entries/123/archive', label: 'archive'},
      ],
    },
    {
      description:
        'project crumb matches $projectId from the path when router params are empty',
      path: '/projects/abc',
      params: {},
      expectedBreadcrumbs: [
        {path: '/projects', label: 'projects'},
        {path: '/projects/abc', label: '[React component]'},
      ],
    },
    {
      description:
        'entry trail still resolves $projectId and $entryId without router params',
      path: '/projects/abc/entries/123',
      params: {},
      expectedBreadcrumbs: [
        {path: '/projects', label: 'projects'},
        {path: '/projects/abc', label: '[React component]'},
        {path: '/projects/abc/entries', label: 'entries'},
        {path: '/projects/abc/entries/123', label: '123'},
      ],
    },
  ])('$description', ({path, params, expectedBreadcrumbs, unexpectedPaths}) => {
    const result = resolveBreadcrumbs(path, params, false)

    const simplified = result.map((item) => ({
      path: item.path,
      label: typeof item.label === 'string' ? item.label : '[React component]',
    }))

    for (const expected of expectedBreadcrumbs) {
      expect(simplified).toContainEqual(expected)
    }

    for (const unexpectedPath of unexpectedPaths ?? []) {
      expect(simplified.find((b) => b.path === unexpectedPath)).toBeUndefined()
    }
  })
})
