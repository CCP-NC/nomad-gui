import {JSONObject, mergeFilter, updateFiltered} from './utils'

test.each([
  {target: {}, source: {}, result: {}, id: 'empty'},
  {target: {a: 1}, source: {}, result: {a: 1}, id: 'nothing'},
  {target: {a: 1}, source: {b: 1}, result: {a: 1, b: 1}, id: 'add'},
  {target: {a: 1}, source: {a: 2}, result: {a: 2}, id: 'overwrite'},
  {target: {a: [1]}, source: {a: [2]}, result: {a: [2]}, id: 'array'},
])('merges source into target: $id', ({target, source, result}) => {
  const testResult = mergeFilter(target as JSONObject, source as JSONObject)
  expect(testResult).toStrictEqual(result)
})

test.each([
  {source: {}, target: {}, filter: {}, result: {}, id: 'empty'},
  {source: {a: 1}, target: {}, filter: {}, result: {}, id: 'nothing'},
  {source: {a: 1}, target: {}, filter: {a: '*'}, result: {a: 1}, id: 'extract'},
  {source: {a: 1}, target: {}, filter: {b: '*'}, result: {}, id: 'missing'},
  {source: {a: 1}, target: {}, filter: {'*': '*'}, result: {a: 1}, id: 'glob'},
])('extracts target from source: $id', ({source, target, filter, result}) => {
  const testResult = updateFiltered(
    source as JSONObject,
    target as JSONObject,
    filter as JSONObject,
  )
  expect(testResult).toStrictEqual(result)
})
