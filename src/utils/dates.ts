export function pad(n: number): string {
  return n < 10 ? '0' + n : '' + n
}

export function iso(d: Date): string {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function parseISO(s: string): Date {
  const p = s.split('-')
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
}

export function mondayOf(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const dow = (x.getDay() + 6) % 7
  x.setDate(x.getDate() - dow)
  return x
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function prettyWeek(k: string): string {
  const a = parseISO(k)
  const b = addDays(a, 6)
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return a.getDate() + ' ' + m[a.getMonth()] + ' – ' + b.getDate() + ' ' + m[b.getMonth()] + ' ' + b.getFullYear()
}

export function getCurrentMonday(): string {
  return iso(mondayOf(new Date()))
}

export function getTodayDayIndex(): number {
  return (new Date().getDay() + 6) % 7
}
