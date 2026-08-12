import { DOMAINS, DAY_LETTERS, DAY_NAMES } from '../data/domains'
import type { DomainKey, WeekData } from '../types/stewardship'
import { dayItems, dayStatus } from '../utils/calculations'
import { addDays, iso, parseISO } from '../utils/dates'

interface DailyTrackerProps {
  week: WeekData
  curKey: string
  activeDay: number
  onDayClick: (i: number) => void
  onToggleCheck: (dk: DomainKey, id: string) => void
  onToggleAll: (dk: DomainKey) => void
  onClearManual: (dk: DomainKey) => void
}

export function DailyTracker({
  week,
  curKey,
  activeDay,
  onDayClick,
  onToggleCheck,
  onToggleAll,
  onClearManual,
}: DailyTrackerProps) {
  const mondayDate = parseISO(curKey)
  const today = iso(new Date())

  return (
    <div className="card">
      <h2>
        Daily Execution — Day {activeDay + 1}, {DAY_NAMES[activeDay]}
      </h2>
      <p className="tiny" style={{ margin: '2px 0 12px' }}>
        Review your baseline and weekly focus habits at the end of each day.
      </p>
      <div className="daybar">
        {DAY_LETTERS.map((L, i) => {
          const dt = addDays(mondayDate, i)
          const isToday = iso(dt) === today
          return (
            <button
              className={`daybtn${i === activeDay ? ' active' : ''}${isToday ? ' today' : ''}`}
              key={i}
              onClick={() => onDayClick(i)}
            >
              <div className="dl">{L}</div>
              <div className="dd">
                {dt.getDate()}/{dt.getMonth() + 1}
              </div>
              <div className="dots">
                {DOMAINS.map((d) => {
                  const st = dayStatus(week, d.key, i)
                  const bg =
                    st === 2
                      ? d.color
                      : st === 1
                      ? `linear-gradient(90deg,${d.color} 50%,#EEF1F6 50%)`
                      : '#EEF1F6'
                  return <i key={d.key} style={{ background: bg }}></i>
                })}
              </div>
            </button>
          )
        })}
      </div>

      {DOMAINS.map((d) => {
        const items = dayItems(week, d.key)
        const c = week.checks[d.key][activeDay] || {}
        const st = dayStatus(week, d.key, activeDay)
        const man = week.manual[d.key][activeDay]
        const allOn = items.length > 0 && items.every((it) => c[it.id])
        return (
          <div
            className="dcard"
            key={d.key}
            style={{ '--c': d.color, '--tint': d.tint }}
          >
            <header>
              <span className="dot" style={{ background: d.color }}></span>
              <span className="nm">{d.name.toUpperCase()}</span>
              <span className="tag">
                {['Missed', 'Partial', 'Executed'][st]}
                {man !== null ? ' · manual' : ''}
              </span>
              {items.length > 0 && (
                <button
                  className={`allbtn${allOn ? ' on' : ''}`}
                  onClick={() => onToggleAll(d.key)}
                >
                  {allOn ? 'Clear day' : 'All done'}
                </button>
              )}
            </header>
            <div className="body" style={{ padding: '6px 8px 10px' }}>
              {items.length > 0 ? (
                items.map((it) => (
                  <div
                    className={`chk${c[it.id] ? ' on' : ''}`}
                    key={it.id}
                    onClick={() => onToggleCheck(d.key, it.id)}
                  >
                    <span className="bx"></span>
                    <span className="lbl">{it.label}</span>
                    <span className={`badge${it.kind === 'Focus' ? ' foc' : ''}`}>{it.kind}</span>
                  </div>
                ))
              ) : (
                <p className="tiny" style={{ padding: '8px 10px', margin: 0 }}>
                  Nothing ticked for {d.name} yet — go back to the Focus Engine.
                </p>
              )}
              {man !== null && (
                <div style={{ padding: '6px 10px 0' }}>
                  <button className="ghost" onClick={() => onClearManual(d.key)}>
                    Clear manual override
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
