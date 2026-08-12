import { useCallback, useMemo, useState } from 'react'
import { DOMAINS } from '../data/domains'
import type { AppStore, DomainKey, WeekData } from '../types/stewardship'
import { addDays, getCurrentMonday, getTodayDayIndex, iso, parseISO } from '../utils/dates'
import { loadStore, saveStore, STORAGE_KEY } from '../utils/storage'

function blankWeek(k: string): WeekData {
  const w: WeekData = {
    key: k,
    base: {} as Record<DomainKey, number[]>,
    focus: {} as Record<DomainKey, number[]>,
    custom: {} as Record<DomainKey, string[]>,
    targets: {} as Record<DomainKey, string>,
    checks: {} as Record<DomainKey, Record<string, boolean>[]>,
    manual: {} as Record<DomainKey, (0 | 1 | 2 | null)[]>,
    leastF: '',
    reasons: [],
    commitPick: '',
    reflection: '',
    commitment: '',
    done: false,
  }
  DOMAINS.forEach((d) => {
    w.base[d.key] = d.base.slice()
    w.focus[d.key] = []
    w.custom[d.key] = []
    w.targets[d.key] = ''
    w.checks[d.key] = [{}, {}, {}, {}, {}, {}, {}]
    w.manual[d.key] = [null, null, null, null, null, null, null]
  })
  return w
}

function healWeek(w: WeekData): WeekData {
  if (!w.reasons) w.reasons = []
  if (w.leastF === undefined) w.leastF = ''
  if (w.commitPick === undefined) w.commitPick = ''
  ;['base', 'focus', 'custom', 'targets', 'checks', 'manual'].forEach((c) => {
    const rec = w as unknown as Record<string, unknown>
    if (!rec[c]) rec[c] = {}
  })
  DOMAINS.forEach((d) => {
    if (!w.focus[d.key]) w.focus[d.key] = []
    if (w.targets[d.key] === undefined) w.targets[d.key] = ''
    if (!w.checks[d.key]) w.checks[d.key] = [{}, {}, {}, {}, {}, {}, {}]
    if (!w.manual[d.key]) w.manual[d.key] = [null, null, null, null, null, null, null]
    if (!w.custom[d.key]) w.custom[d.key] = []
    if (!w.base[d.key]) w.base[d.key] = d.base.slice()
  })
  return w
}

export function useWeeklyReview() {
  const [store, setStore] = useState<AppStore>(() => {
    const loaded = loadStore()
    if (!loaded.current) loaded.current = getCurrentMonday()
    return loaded
  })

  const [curKey, setCurKey] = useState<string>(store.current!)
  const [step, setStep] = useState<number>(store.step || 0)
  const [activeDay, setActiveDay] = useState<number>(() => {
    const today = getCurrentMonday()
    return today === store.current ? getTodayDayIndex() : 0
  })
  const [editing, setEditing] = useState<DomainKey | null>(null)
  const [adding, setAdding] = useState<DomainKey | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const getWeek = useCallback(
    (k: string): WeekData => {
      if (!store.weeks[k]) {
        const nw = blankWeek(k)
        setStore((s) => {
          const next = { ...s, weeks: { ...s.weeks, [k]: nw } }
          saveStore(next)
          return next
        })
        return nw
      }
      return healWeek({ ...store.weeks[k] })
    },
    [store.weeks]
  )

  const week = useMemo(() => getWeek(curKey), [getWeek, curKey])

  const persist = useCallback(
    (nextWeek?: WeekData, nextStep?: number, nextKey?: string) => {
      const key = nextKey ?? curKey
      const st = nextStep ?? step
      const w = nextWeek ?? week
      const nextStore: AppStore = {
        ...store,
        weeks: { ...store.weeks, [key]: w },
        current: key,
        step: st,
      }
      saveStore(nextStore)
      setStore(nextStore)
      if (nextKey && nextKey !== curKey) setCurKey(nextKey)
      if (nextStep !== undefined && nextStep !== step) setStep(nextStep)
    },
    [store, curKey, step, week]
  )

  const updateWeek = useCallback(
    (updater: (w: WeekData) => WeekData) => {
      const next = updater({ ...week })
      persist(next)
    },
    [week, persist]
  )

  const go = useCallback(
    (n: number) => {
      const nextStep = Math.max(0, Math.min(3, n))
      setEditing(null)
      setAdding(null)
      persist(undefined, nextStep)
    },
    [persist]
  )

  const setWeek = useCallback(
    (k: string) => {
      const today = getCurrentMonday()
      setCurKey(k)
      setActiveDay(today === k ? getTodayDayIndex() : 0)
      setEditing(null)
      setAdding(null)
      const w = getWeek(k)
      persist(w, step, k)
    },
    [step, getWeek, persist]
  )

  const prevWeek = useCallback(() => {
    setWeek(iso(addDays(parseISO(curKey), -7)))
  }, [curKey, setWeek])

  const nextWeek = useCallback(() => {
    setWeek(iso(addDays(parseISO(curKey), 7)))
  }, [curKey, setWeek])

  const thisWeek = useCallback(() => {
    setWeek(getCurrentMonday())
  }, [setWeek])

  const setMode = useCallback(
    (mode: AppStore['mode']) => {
      const next = { ...store, mode }
      saveStore(next)
      setStore(next)
    },
    [store]
  )

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2000)
  }, [])

  return {
    store,
    curKey,
    week,
    step,
    activeDay,
    setActiveDay,
    editing,
    setEditing,
    adding,
    setAdding,
    shareOpen,
    setShareOpen,
    toast,
    showToast,
    go,
    setWeek,
    prevWeek,
    nextWeek,
    thisWeek,
    persist,
    updateWeek,
    setMode,
    mode: store.mode,
    STORAGE_KEY,
    setStore,
  }
}
