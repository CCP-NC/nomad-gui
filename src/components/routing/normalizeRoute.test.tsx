import {expect, it, vi} from 'vitest'

import normalizeRoute from './normalizeRoute'
import {Route} from './types'

describe('normalizeRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('normalizes normalized route', () => {
    const component = () => <div>Hello</div>
    const route = {
      path: 'one',
      component,
    } as Route
    const normalizedRoute = normalizeRoute(route)
    expect(normalizedRoute).toMatchObject(route)
  })
  it('normalizes single route', () => {
    const component = () => <div>Hello</div>
    const route = {
      path: 'one/two/three',
      component,
    } as Route
    const normalizedRoute = normalizeRoute(route)
    expect(normalizedRoute).toMatchObject({
      path: 'one',
      children: [
        {
          path: 'two',
          children: [
            {
              path: 'three',
              component,
            },
          ],
        },
      ],
    })
  })
  it('normalizes with child routes', () => {
    const component = () => <div>Hello</div>
    const route = {
      path: 'one/:two/three',
      children: [
        {
          path: ':four/five',
          component,
        },
      ],
    } as Route
    const normalizedRoute = normalizeRoute(route)
    expect(normalizedRoute).toMatchObject({
      path: 'one',
      children: [
        {
          path: ':two',
          children: [
            {
              path: 'three',
              children: [
                {
                  path: ':four',
                  children: [
                    {
                      path: 'five',
                      component,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    })
  })

  it('normalizes recursive route', () => {
    const route = {
      path: 'even',
      children: [
        {
          path: 'odd',
        },
      ],
    } as Route

    const childRoute = route?.children?.[0] as Route
    childRoute.children = [route]
    const normalizedRoute = normalizeRoute(route)
    expect(normalizedRoute.children?.[0].children?.[0]).toMatchObject(
      normalizedRoute,
    )
  })

  it.each([
    ['', [{path: ''}]],
    [
      ['', 'math/this', {path: 'or/this'}],
      [
        {path: ''},
        {path: 'math', children: [{path: 'this'}]},
        {path: 'or', children: [{path: 'this'}]},
      ],
    ],
  ])(
    'normalizes routes with onlyRender=%s',
    (onlyRender: Route['onlyRender'], ref: Route['onlyRender']) => {
      const route: Route = {
        path: 'path',
        onlyRender,
      }
      const normalizedRoute = normalizeRoute(route)
      expect(normalizedRoute).toMatchObject({
        path: 'path',
        onlyRender: ref,
      })
    },
  )
})
