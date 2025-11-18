import { Option } from './misc'

// Check there is an element for each value in union type T
export function exhaustiveOptions<T extends string>() {
  return <const U extends { [K in T]: Option<K> }>(
    obj: U & 
      ([T] extends [keyof U] ? U : never) & 
      ([keyof U] extends [T] ? U : never)
  ): U => obj
}
