import { DOMAINS, DK } from '../data/domains'
import type { AppStore, DomainKey } from '../types/stewardship'
import { commitmentText, domainScore } from '../utils/calculations'
import { prettyWeek } from '../utils/dates'

interface WeekHistoryProps {
  store: AppStore
  curKey: string
  onGoWeek: (k: string) => void
}

export function WeekHistory({ store, curKey, onGoWeek }: WeekHistoryProps) {
  const keys = Object.keys(store.weeks).sort()
  if (keys.length < 1) return null

  const rows = keys.map((k) => {
    const w = store.weeks[k]
    const per = DOMAINS.map((d) => ({ c: d.color, v: domainScore(w, d.key as DomainKey) }))
    const tot = Math.round(per.reduce((a, p) => a + p.v, 0) / DK.length)
    const cmt = commitmentText(w)
    return { k, per, tot, cmt }
  })

  return (
    <div className="card">
      <h2>Week History</h2>
      <p className="tiny" style={{ margin: '2px 0 10px' }}>
        Your stewardship trend across every week you have reviewed.
      </p>
      <table className="htable">
        <thead>
          <tr>
            <th>Week commencing</th>
            <th>Faith · Fitness · Family · Freedom · Finances</th>
            <th>Held</th>
            <th>Trend</th>
            <th>Commitment</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const prev = i > 0 ? rows[i - 1].tot : null
            const diff = prev === null ? null : r.tot - prev
            let trend
            if (diff === null) trend = <span className="flat">—</span>
            else if (diff > 0) trend = <span className="trend up">▲ {diff}</span>
            else if (diff < 0) trend = <span className="trend down">▼ {Math.abs(diff)}</span>
            else trend = <span className="trend flat">= 0</span>
            return (
              <tr key={r.k} style={r.k === curKey ? { background: '#FBF7EA' } : undefined}>
                <td>
                  <a
                    href="#"
                    style={{ fontWeight: 600, textDecoration: 'none' }}
                    onClick={(e) => {
                      e.preventDefault()
                      onGoWeek(r.k)
                    }}
                  >
                    {prettyWeek(r.k)}
                  </a>
                  {r.k === curKey ? <span className="tiny"> (this week)</span> : null}
                </td>
                <td>
                  <div className="mini">
                    {r.per.map((p, idx) => (
                      <i
                        key={idx}
                        style={{ background: `linear-gradient(90deg,${p.c} ${p.v}%,#EEF1F6 ${p.v}%)` }}
                        title={p.v + '%'}
                      ></i>
                    ))}
                  </div>
                </td>
                <td>
                  <b>{r.tot}%</b>
                </td>
                <td>{trend}</td>
                <td className="tiny">{r.cmt ? r.cmt.slice(0, 70) : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
