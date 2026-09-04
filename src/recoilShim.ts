import {
  Atom,
  Getter,
  Setter,
  WritableAtom,
  atom as jotaiAtom,
  useAtom,
  useAtomValue,
  useSetAtom,
  useStore,
} from 'jotai'
import {DependencyList, useCallback} from 'react'

function createAtomFamily<Param, AtomType>(
  initializeAtom: (param: Param) => AtomType,
): (param: Param) => AtomType {
  const atoms = new Map<Param, AtomType>()
  return (param: Param) => {
    const item = atoms.get(param)
    if (item !== undefined) {
      return item
    }
    const newAtom = initializeAtom(param)
    atoms.set(param, newAtom)
    return newAtom
  }
}

type SetStateAction<Value> = Value | ((prev: Value) => Value)

type EffectParam<T> = {
  onSet: (
    callback: (newValue: T, oldValue: T | undefined, isReset: boolean) => void,
  ) => void
}

export interface AtomConfig<T> {
  key: string
  default: T
  effects?: Array<(param: EffectParam<T>) => void>
}

const defaultMap = new WeakMap<Atom<unknown>, unknown>()

type InternalEffect<T> = {
  onSetCallbacks: Array<
    (newValue: T, oldValue: T | undefined, isReset: boolean) => void
  >
}

export function atom<T>(
  config: AtomConfig<T>,
): WritableAtom<T, [SetStateAction<T>], void> {
  const baseAtom = jotaiAtom<T>(config.default)
  defaultMap.set(baseAtom as unknown as Atom<unknown>, config.default)

  if (config.effects) {
    const effectState: InternalEffect<T> = {
      onSetCallbacks: [],
    }

    const finalAtom = jotaiAtom<T, [SetStateAction<T>], void>(
      (get) => get(baseAtom),
      (get, set, update) => {
        const oldVal = get(baseAtom)
        const newVal =
          typeof update === 'function'
            ? (update as (prev: T) => T)(oldVal)
            : update
        set(baseAtom, newVal)

        const isReset =
          defaultMap.has(baseAtom as unknown as Atom<unknown>) &&
          newVal === defaultMap.get(baseAtom as unknown as Atom<unknown>)
        effectState.onSetCallbacks.forEach((cb) => cb(newVal, oldVal, isReset))
      },
    )

    finalAtom.onMount = () => {
      config.effects!.forEach((eff) => {
        eff({
          onSet: (cb) => {
            effectState.onSetCallbacks.push(cb)
          },
        })
      })
    }

    return finalAtom
  }
  return baseAtom as WritableAtom<T, [SetStateAction<T>], void>
}

export interface AtomFamilyConfig<Param, T> {
  key: string
  default: T | ((param: Param) => T)
}

export function atomFamily<Param, T>(
  config: AtomFamilyConfig<Param, T>,
): (param: Param) => WritableAtom<T, [SetStateAction<T>], void> {
  return createAtomFamily<Param, WritableAtom<T, [SetStateAction<T>], void>>(
    (param) => {
      const def =
        typeof config.default === 'function'
          ? (config.default as (p: Param) => T)(param)
          : config.default
      const a = jotaiAtom(def) as WritableAtom<T, [SetStateAction<T>], void>
      defaultMap.set(a as unknown as Atom<unknown>, def)
      return a
    },
  )
}

export interface ReadOnlySelectorConfig<T> {
  key: string
  get: (opts: {get: <V>(a: Atom<V>) => V}) => T
}

export interface ReadWriteSelectorConfig<T> {
  key: string
  get: (opts: {get: <V>(a: Atom<V>) => V}) => T
  set: (
    opts: {
      get: <V>(a: Atom<V>) => V
      set: <V>(
        a: WritableAtom<V, [SetStateAction<V>], unknown>,
        val: SetStateAction<V>,
      ) => void
      reset: <V>(a: WritableAtom<V, [SetStateAction<V>], unknown>) => void
    },
    newVal: T,
  ) => void
}

export function selector<T>(
  config: ReadWriteSelectorConfig<T>,
): WritableAtom<T, [SetStateAction<T>], void>
export function selector<T>(config: ReadOnlySelectorConfig<T>): Atom<T>
export function selector<T>(
  config: ReadOnlySelectorConfig<T> | ReadWriteSelectorConfig<T>,
) {
  const getFn = (get: Getter) => config.get({get})

  if ('set' in config && config.set) {
    const setFn = (get: Getter, set: Setter, update: SetStateAction<T>) => {
      const newVal =
        typeof update === 'function'
          ? (update as (prev: T) => T)(getFn(get))
          : update
      config.set!(
        {
          get,
          set: <V>(
            a: WritableAtom<V, [SetStateAction<V>], unknown>,
            val: SetStateAction<V>,
          ) =>
            set(
              a,
              typeof val === 'function' ? (val as (prev: V) => V)(get(a)) : val,
            ),
          reset: <V>(a: WritableAtom<V, [SetStateAction<V>], unknown>) =>
            set(
              a,
              defaultMap.get(
                a as unknown as Atom<unknown>,
              ) as SetStateAction<V>,
            ),
        },
        newVal,
      )
    }
    return jotaiAtom(getFn, setFn)
  }

  return jotaiAtom(getFn)
}

export interface ReadOnlySelectorFamilyConfig<Param, T> {
  key: string
  get: (param: Param) => (opts: {get: <V>(a: Atom<V>) => V}) => T
}

export interface ReadWriteSelectorFamilyConfig<Param, T> {
  key: string
  get: (param: Param) => (opts: {get: <V>(a: Atom<V>) => V}) => T
  set: (param: Param) => (
    opts: {
      get: <V>(a: Atom<V>) => V
      set: <V>(
        a: WritableAtom<V, [SetStateAction<V>], unknown>,
        val: SetStateAction<V>,
      ) => void
      reset: <V>(a: WritableAtom<V, [SetStateAction<V>], unknown>) => void
    },
    newVal: T,
  ) => void
}

export function selectorFamily<Param, T>(
  config: ReadWriteSelectorFamilyConfig<Param, T>,
): (param: Param) => WritableAtom<T, [SetStateAction<T>], void>
export function selectorFamily<Param, T>(
  config: ReadOnlySelectorFamilyConfig<Param, T>,
): (param: Param) => Atom<T>
export function selectorFamily<Param, T>(
  config:
    | ReadOnlySelectorFamilyConfig<Param, T>
    | ReadWriteSelectorFamilyConfig<Param, T>,
) {
  return createAtomFamily<
    Param,
    WritableAtom<T, [SetStateAction<T>], void> | Atom<T>
  >((param) => {
    const getFn = (get: Getter) => config.get(param)({get})

    if ('set' in config && config.set) {
      const setFn = (get: Getter, set: Setter, update: SetStateAction<T>) => {
        const newVal =
          typeof update === 'function'
            ? (update as (prev: T) => T)(getFn(get))
            : update
        config.set!(param)(
          {
            get,
            set: <V>(
              a: WritableAtom<V, [SetStateAction<V>], unknown>,
              val: SetStateAction<V>,
            ) =>
              set(
                a,
                typeof val === 'function'
                  ? (val as (prev: V) => V)(get(a))
                  : val,
              ),
            reset: <V>(a: WritableAtom<V, [SetStateAction<V>], unknown>) =>
              set(
                a,
                defaultMap.get(
                  a as unknown as Atom<unknown>,
                ) as SetStateAction<V>,
              ),
          },
          newVal,
        )
      }
      return jotaiAtom(getFn, setFn)
    }

    return jotaiAtom(getFn)
  })
}

export const useRecoilState = useAtom
export const useRecoilValue = useAtomValue
export const useSetRecoilState = useSetAtom

export type RecoilCallbackUtils = {
  get: <V>(a: Atom<V>) => V
  set: <T>(
    a: WritableAtom<T, [SetStateAction<T>], unknown>,
    v: SetStateAction<T>,
  ) => void
  reset: <T>(a: WritableAtom<T, [SetStateAction<T>], unknown>) => void
  snapshot: {
    getPromise: <V>(a: Atom<V>) => Promise<V>
  }
}

export function useRecoilCallback<Args extends readonly unknown[], Return>(
  fn: (utils: RecoilCallbackUtils) => (...args: Args) => Return,
  deps?: DependencyList,
): (...args: Args) => Return {
  const store = useStore()
  return useCallback(
    (...args: Args) => {
      const utils: RecoilCallbackUtils = {
        get: (a) => store.get(a),
        set: <V>(
          a: WritableAtom<V, [SetStateAction<V>], unknown>,
          v: SetStateAction<V>,
        ) =>
          store.set(
            a,
            typeof v === 'function' ? (v as (prev: V) => V)(store.get(a)) : v,
          ),
        reset: <V>(a: WritableAtom<V, [SetStateAction<V>], unknown>) =>
          store.set(
            a,
            defaultMap.get(a as unknown as Atom<unknown>) as SetStateAction<V>,
          ),
        snapshot: {
          getPromise: async (a) => store.get(a),
        },
      }
      return fn(utils)(...args)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, ...(deps || [])],
  )
}
