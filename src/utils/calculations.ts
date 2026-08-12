import { DOMAINS, DK } from '../data/domains'
import type { DomainKey, DayItem, WeekData } from '../types/stewardship'

export function dom(dk: DomainKey) {
  return DOMAINS.find((x) => x.key === dk)!
}

export function dayItems(week: WeekData, dk: DomainKey): DayItem[] {
  const d = dom(dk)
  const out: DayItem[] = []
  week.base[dk].forEach((i) => out.push({ id: 'h' + i, label: d.habits[i], kind: 'Baseline' }))
  week.custom[dk].forEach((s, i) => {
    if (s && s.trim()) out.push({ id: 'c' + i, label: s.trim(), kind: 'Baseline' })
  })
  week.focus[dk].forEach((i) => out.push({ id: 'h' + i, label: d.habits[i], kind: 'Focus' }))
  return out
}

export function autoTarget(week: WeekData, dk: DomainKey): string {
  const d = dom(dk)
  const f = week.focus[dk]
  if (f.length) return f.map((i) => d.habits[i]).join('  ·  ')
  if (week.base[dk].length || week.custom[dk].length) return 'Hold the baseline — no elevated focus this week'
  return ''
}

export function targetText(week: WeekData, dk: DomainKey): string {
  return (week.targets[dk] || '').trim() || autoTarget(week, dk)
}

export function dayStatus(week: WeekData, dk: DomainKey, day: number): 0 | 1 | 2 {
  const m = week.manual[dk][day]
  if (m === 0 || m === 1 || m === 2) return m
  const items = dayItems(week, dk)
  if (!items.length) return 0
  const c = week.checks[dk][day] || {}
  let n = 0
  items.forEach((it) => {
    if (c[it.id]) n++
  })
  if (n === 0) return 0
  return n === items.length ? 2 : 1
}

export function domainScore(week: WeekData, dk: DomainKey): number {
  let s = 0
  for (let d = 0; d < 7; d++) s += dayStatus(week, dk, d)
  return Math.round((s / 14) * 100)
}

export function weekScore(week: WeekData): number {
  return Math.round(DK.reduce((a, k) => a + domainScore(week, k as DomainKey), 0) / 5)
}

export function commitOptions(week: WeekData): string[] {
  const d = week.leastF ? dom(week.leastF as DomainKey) : null
  const own = d ? d.habits.slice(0, 4).map((h) => h) : []
  const list = own.concat([
    'Put it in the calendar on Sunday',
    'Protect one 30-minute block for it',
    'Do it first thing, before the day starts',
    'Tell someone so I am accountable',
    'Halve it — make it small enough to keep',
  ])
  if (week.commitPick && list.indexOf(week.commitPick) < 0) list.unshift(week.commitPick)
  return list
}

export function reflectionText(week: WeekData): string {
  const d = week.leastF ? dom(week.leastF as DomainKey) : null
  let s = d ? d.name.toUpperCase() + ' received the least attention this week.' : ''
  if (week.reasons.length) s += (s ? ' ' : '') + 'Why: ' + week.reasons.join('; ') + '.'
  if ((week.reflection || '').trim()) s += (s ? ' ' : '') + week.reflection.trim()
  return s
}

export function commitmentText(week: WeekData): string {
  let s = week.commitPick || ''
  if ((week.commitment || '').trim()) s += (s ? ' — ' : '') + week.commitment.trim()
  return s
}
