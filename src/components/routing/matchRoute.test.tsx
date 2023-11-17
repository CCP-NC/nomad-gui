import {expect, it, vi} from 'vitest'

import matchRoute from './matchRoute'
import {Route} from './types'

describe('matchRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it.each([
    ['/', true, {}],
    ['/list/testId', true, {id: 'testId'}],
    ['/rec', true, {}],
    ['/rec/1', true, {id: '1'}],
    ['/rec/1/2', true, {id: ['1', '2']}],
    ['/rec/1/2/end', true, {id: ['1', '2']}],
    ['/more/t/a/i/l', true, {}],
    ['/?query=true', true, {}],
  ])('should match %s correctly', (path, matches, params) => {
    const recRoute: Route = {
      path: ':id',
    }
    recRoute.children = [
      recRoute,
      {
        path: 'end',
      },
    ]
    const rootRoute = {
      path: '',
      children: [
        {
          path: '',
        },
        {
          path: '*',
        },
        {
          path: 'list',
          children: [
            {
              path: ':id',
            },
          ],
        },
        {
          path: 'rec',
          children: [recRoute],
        },
      ],
    }

    const match = matchRoute(path, rootRoute)
    expect(!!match).toBe(matches)
    expect(match?.length).toBe(
      path === '/more/t/a/i/l' ? 2 : path.split('/').length,
    )
    const matchParams =
      match?.reduce((params, current) => {
        return {...params, ...current.params}
      }, {}) || {}
    expect(matchParams).toStrictEqual(params)
    match?.forEach((match, index) => {
      expect(match.path).toBe(
        match.route.path === '*'
          ? path.split('/').slice(index).join('/')
          : path.split('/')[index],
      )
    })
  })
})
