import {JSONObject, merge, simulateApi} from './data'

test('simulates API', async () => {
  const data = await simulateApi({})
  expect(data).toStrictEqual({})
})

test.each([
  {target: {}, source: {}, result: {}, id: 'empty'},
  {target: {a: 1}, source: {}, result: {a: 1}, id: 'nothing'},
  {target: {a: 1}, source: {b: 1}, result: {a: 1, b: 1}, id: 'add'},
  {target: {a: 1}, source: {a: 2}, result: {a: 2}, id: 'overwrite'},
  {target: {a: [1]}, source: {a: [2]}, result: {a: [2]}, id: 'array'},
])('merges two shallow objects: $id', ({target, source, result}) => {
  const testResult = merge(target as JSONObject, source as JSONObject)
  expect(testResult).toStrictEqual(result)
})
