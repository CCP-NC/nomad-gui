import {expect, it, vi} from 'vitest'

import normalizeRoute from './normalizeRoute'
import {Route} from './types'

describe('normalizeRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('normalizes normalized route', () => {
    const component = () => <div>Hello</div>
    const route = normalizeRoute({
      path: 'one',
      component,
    })
    expect(route).toMatchObject({
      path: 'one',
      component,
    })
  })
  it('normalizes single route', () => {
    const component = () => <div>Hello</div>
    const route = normalizeRoute({
      path: 'one/two/three',
      component,
    })
    expect(route).toMatchObject({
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
    const route = normalizeRoute({
      path: 'one/two',
      children: [
        {
          path: 'three/four',
          component,
        },
      ],
    })
    expect(route).toMatchObject({
      path: 'one',
      children: [
        {
          path: 'two',
          children: [
            {
              path: 'three',
              children: [
                {
                  path: 'four',
                  component,
                },
              ],
            },
          ],
        },
      ],
    })
  })

  it('normalizes recursive route', () => {
    const route: Route = {
      path: ':name',
    }
    route.children = [route]
    const result = normalizeRoute(route)
    expect(result.children?.[0]).toMatchObject(result)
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
  ])('normalizes routes with onlyRender=%s', (onlyRender, ref) => {
    const route: Route = {
      path: 'path',
      onlyRender,
    }
    const result = normalizeRoute(route)
    expect(result).toMatchObject({
      path: 'path',
      onlyRender: ref,
    })
  })
})
