import { renderHook, act } from '@testing-library/react'
import { Provider, createStore } from 'jotai'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  atom,
  atomFamily,
  selector,
  selectorFamily,
  useRecoilState,
  useRecoilValue,
  useSetRecoilState,
  useRecoilCallback,
} from './recoilShim'
import React from 'react'

let store = createStore()

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
)

describe('recoilShim', () => {
  beforeEach(() => {
    store = createStore()
  })

  it('atom works with basic default', () => {
    const testAtom = atom({ key: 'test1', default: 42 })
    const { result } = renderHook(() => useRecoilState(testAtom), {
      wrapper: Wrapper,
    })

    expect(result.current[0]).toBe(42)
    act(() => {
      result.current[1](100)
    })
    expect(result.current[0]).toBe(100)
  })

  it('atom supports effects', () => {
    const onSetMock = vi.fn()
    const testAtom = atom({
      key: 'testAtomEffect',
      default: 10,
      effects: [
        ({ onSet }) => {
          onSet(onSetMock)
        },
      ],
    })

    const { result } = renderHook(() => useRecoilState(testAtom), {
      wrapper: Wrapper,
    })

    expect(result.current[0]).toBe(10)
    act(() => {
      result.current[1](20)
    })
    expect(result.current[0]).toBe(20)
    expect(onSetMock).toHaveBeenCalledWith(20, 10, false)

    // Using functional update
    act(() => {
      result.current[1]((prev) => prev + 5)
    })
    expect(result.current[0]).toBe(25)
    expect(onSetMock).toHaveBeenCalledWith(25, 20, false)

    // Resetting to default
    act(() => {
      result.current[1](10) // this is the default
    })
    expect(onSetMock).toHaveBeenCalledWith(10, 25, true)
  })

  it('atomFamily works with literal defaults', () => {
    const family = atomFamily({ key: 'fam1', default: 'yes' })
    const item1 = family('a')
    const item2 = family('b')

    const { result } = renderHook(
      () => {
        const res1 = useRecoilState(item1)
        const res2 = useRecoilState(item2)
        return { res1, res2 }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.res1[0]).toBe('yes')
    expect(result.current.res2[0]).toBe('yes')

    act(() => {
      result.current.res1[1]('no')
    })
    expect(result.current.res1[0]).toBe('no')
    expect(result.current.res2[0]).toBe('yes')
  })

  it('atomFamily works with functional defaults', () => {
    const family = atomFamily({
      key: 'fam2',
      default: (param: string) => `hello ${param}`,
    })
    const item = family('world')

    const { result } = renderHook(() => useRecoilValue(item), {
      wrapper: Wrapper,
    })

    expect(result.current).toBe('hello world')
  })

  it('selector allows get', () => {
    const baseAtom = atom({ key: 'base1', default: 2 })
    const doubleSelector = selector({
      key: 'sel1',
      get: ({ get }) => get(baseAtom) * 2,
    })

    const { result } = renderHook(
      () => {
        const baseRes = useRecoilState(baseAtom)
        const selRes = useRecoilValue(doubleSelector)
        return { baseRes, selRes }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.selRes).toBe(4)

    act(() => {
      result.current.baseRes[1](10)
    })
    expect(result.current.selRes).toBe(20)
  })

  it('selector allows set and reset', () => {
    const baseAtom = atom({ key: 'base2', default: 10 })
    const doubleSelector = selector<number>({
      key: 'sel2',
      get: ({ get }) => get(baseAtom) * 2,
      set: ({ set, reset }, newVal) => {
        if (newVal === -1) {
          reset(baseAtom)
        } else {
          set(baseAtom, newVal / 2)
        }
      },
    })

    const { result } = renderHook(
      () => {
        const baseRes = useRecoilValue(baseAtom)
        const selRes = useRecoilState(doubleSelector)
        return { baseRes, selRes }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.selRes[0]).toBe(20)
    act(() => {
      result.current.selRes[1](50) // sets base to 25
    })
    expect(result.current.baseRes).toBe(25)
    expect(result.current.selRes[0]).toBe(50)

    act(() => {
      result.current.selRes[1](-1) // resets base to 10
    })
    expect(result.current.baseRes).toBe(10)
    expect(result.current.selRes[0]).toBe(20)

    // Using functional updater
    act(() => {
      result.current.selRes[1]((prev) => prev + 10) // prev is 20 + 10 = 30 -> base gets 15
    })
    expect(result.current.baseRes).toBe(15)
    expect(result.current.selRes[0]).toBe(30)
  })

  it('selectorFamily works with get and set', () => {
    const base1 = atom({ key: 'bf1', default: 5 })
    const base2 = atom({ key: 'bf2', default: 10 })

    const mySelFam = selectorFamily({
      key: 'sf1',
      get: (multiplier: number) => ({ get }) => {
        return get(base1) * multiplier + get(base2)
      },
      set: (multiplier: number) => ({ set, reset }, newVal: number) => {
        if (newVal === -1) {
          reset(base1)
          reset(base2)
        } else {
          set(base1, newVal / multiplier)
        }
      },
    })

    const sel1 = mySelFam(2) // 5 * 2 + 10 = 20
    const { result } = renderHook(
      () => {
        const res = useRecoilState(sel1)
        const b1 = useRecoilValue(base1)
        return { res, b1 }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.res[0]).toBe(20)

    act(() => {
      result.current.res[1](40) // set base1 to 40 / 2 = 20
    })
    expect(result.current.b1).toBe(20)
    expect(result.current.res[0]).toBe(50) // 20 * 2 + 10 = 50

    act(() => {
      result.current.res[1](-1) // reset
    })
    expect(result.current.b1).toBe(5)
    expect(result.current.res[0]).toBe(20)

    // Using functional updater
    act(() => {
      result.current.res[1]((prev) => prev + 10) // prev is 20 + 10 = 30 -> base1 gets 30 / 2 = 15
    })
    expect(result.current.b1).toBe(15)
    expect(result.current.res[0]).toBe(40) // 15 * 2 + 10 = 40
  })

  it('useSetRecoilState works as expected', () => {
    const testAtom = atom({ key: 'usr1', default: 1 })
    const { result } = renderHook(
      () => {
        const val = useRecoilValue(testAtom)
        const set = useSetRecoilState(testAtom)
        return { val, set }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.val).toBe(1)
    act(() => {
      result.current.set(5)
    })
    expect(result.current.val).toBe(5)
    act(() => {
      result.current.set((v) => v + 2)
    })
    expect(result.current.val).toBe(7)
  })

  it('useRecoilCallback supports getPromise, set, and reset', async () => {
    const a1 = atom({ key: 'cb1', default: 100 })
    
    const { result } = renderHook(
      () => {
        const callbackRes = useRecoilCallback(({ set, reset, snapshot }) => async (val: number, doReset: boolean) => {
          const currentVal = await snapshot.getPromise(a1)
          if (doReset) {
            reset(a1)
            return currentVal
          }
          set(a1, currentVal + val)
          return currentVal
        })
        const valRes = useRecoilValue(a1)
        return { callbackRes, valRes }
      },
      { wrapper: Wrapper },
    )

    expect(result.current.valRes).toBe(100)

    let promiseRes: number | undefined
    await act(async () => {
      promiseRes = await result.current.callbackRes(50, false)
    })
    
    expect(promiseRes).toBe(100)
    expect(result.current.valRes).toBe(150)

    await act(async () => {
      promiseRes = await result.current.callbackRes(0, true)
    })
    
    expect(promiseRes).toBe(150)
    expect(result.current.valRes).toBe(100)
  })
})
