import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

interface NomadValue {
  data: any
  setSubscriptions: React.Dispatch<React.SetStateAction<object[]>>
}

const context = createContext<NomadValue>({
  data: {},
  setSubscriptions: () => {
    throw Error('NotImplemented')
  }
})

interface SubscribeFn<Query> {
  (query: Query): void
}

export function useNomad<Data = any, Query extends object = object>(): [
  Data,
  SubscribeFn<Query>
] {
  const {data, setSubscriptions} = useContext(context)

  const subscribe = useCallback(
    (query: Query) => {
      console.log('subscribe', query)
      setSubscriptions((subscriptions) => {
        const oldIndex = subscriptions.indexOf(query)

        if (oldIndex === -1) {
          return [...subscriptions, query]
        }

        if (subscriptions[oldIndex] === query) {
          return subscriptions
        }

        return [
          ...subscriptions.slice(0, oldIndex),
          query,
          ...subscriptions.slice(oldIndex + 1)
        ]
      })
    },
    [setSubscriptions]
  )

  return [data, subscribe]
}

export default function Nomad({children}: {children?: React.ReactNode}) {
  console.log('render nomad context')

  const [subscriptions, setSubscriptions] = useState<object[]>([])
  const [data, setData] = useState<object>({})

  const value = useMemo(() => {
    return {
      data,
      setSubscriptions
    }
  }, [data, setSubscriptions])

  const request = useMemo(() => {
    const request = subscriptions.reduce(
      (current, item) => ({...current, ...item}),
      {}
    )
    return request
  }, [subscriptions])

  useEffect(() => {
    console.log('effect on request', request)
    if (Object.is(request, {})) {
      return
    }
    setTimeout(() => {
      const response = request
      console.log('received data', response)
      setData(response)
    }, 1000)
  }, [request, setData])

  return <context.Provider value={value}>{children}</context.Provider>
}

const A = React.memo(function A() {
  console.log('render A')
  const [data, subscribe] = useNomad<{a: string}>()

  useEffect(() => {
    subscribe({a: 'A'})
  }, [subscribe])

  const handleClick = useCallback(() => {
    subscribe({a: 'A clicked'})
  }, [subscribe])

  return (
    <div>
      {data.a}
      <button onClick={handleClick}>click</button>
    </div>
  )
})

const B = React.memo(function B() {
  console.log('render B')
  const [data, subscribe] = useNomad()

  useEffect(() => {
    subscribe({b: 'B'})
  }, [subscribe])

  return <div>{data.b}</div>
})

export function NomadTest() {
  return (
    <Nomad>
      <A />
      <B />
    </Nomad>
  )
}
