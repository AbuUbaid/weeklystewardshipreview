export interface Domain {
  key: DomainKey
  name: string
  color: string
  tint: string
  strap: string
  short: string
  wheel: string
  habits: string[]
  base: number[]
}

export type DomainKey = 'faith' | 'fitness' | 'family' | 'freedom' | 'finances'

export interface DayChecks {
  [habitId: string]: boolean
}

export type DayStatus = 0 | 1 | 2

export interface WeekData {
  key: string
  base: Record<DomainKey, number[]>
  focus: Record<DomainKey, number[]>
  custom: Record<DomainKey, string[]>
  targets: Record<DomainKey, string>
  checks: Record<DomainKey, DayChecks[]>
  manual: Record<DomainKey, (DayStatus | null)[]>
  leastF: DomainKey | ''
  reasons: string[]
  commitPick: string
  reflection: string
  commitment: string
  done: boolean
}

export interface AppStore {
  weeks: Record<string, WeekData>
  current: string | null
  step: number
  mode: 'checklist' | 'quick'
}

export interface DayItem {
  id: string
  label: string
  kind: 'Baseline' | 'Focus'
}

export interface StepInfo {
  t: string
  d: string
}
