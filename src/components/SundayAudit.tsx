import { DOMAINS, REASONS } from '../data/domains'
import type { DomainKey, WeekData } from '../types/stewardship'
import { commitOptions, domainScore, weekScore } from '../utils/calculations'

interface SundayAuditProps {
  week: WeekData
  onSetLeast: (dk: DomainKey) => void
  onToggleReason: (r: string) => void
  onSetCommit: (c: string) => void
  onUpdateField: (field: 'reflection' | 'commitment', value: string) => void
  onCloseWeek: () => void
  onBack: () => void
}

export function SundayAudit({
  week,
  onSetLeast,
  onToggleReason,
  onSetCommit,
  onUpdateField,
  onCloseWeek,
  onBack,
}: SundayAuditProps) {
  const scores = DOMAINS.map((d) => ({ d, v: domainScore(week, d.key) }))
  const low = scores.slice().sort((a, b) => a.v - b.v)[0]
  const high = scores.slice().sort((a, b) => b.v - a.v)[0]
  const total = weekScore(week)

  return (
    <>
      <div className="card">
        <div className="eyebrow">STEP 4 OF 4 — SUNDAY AUDIT</div>
        <h2>The Sunday Audit</h2>
        <p className="lede" style={{ marginTop: 4 }}>
          Complete filled boxes show your held capacity; blank gaps reveal your Operational Leaks.
        </p>
        <div className="bars">
          {scores.map((s) => (
            <div className="bar" key={s.d.key}>
              <div className="k" style={{ color: s.d.color }}>
                {s.d.name.toUpperCase()}
              </div>
              <div className="track">
                <div className="fill" style={{ width: s.v + '%', background: s.d.color }}></div>
              </div>
              <div className="v">{s.v}%</div>
            </div>
          ))}
        </div>
        <div className="hr"></div>
        <div className="bar">
          <div className="k">HELD CAPACITY</div>
          <div className="track">
            <div className="fill" style={{ width: total + '%', background: '#D4A437' }}></div>
          </div>
          <div className="v">{total}%</div>
        </div>
        {total > 0 ? (
          <div className="leak">
            <div className="lh">Operational Leak</div>
            <b>{low.d.name.toUpperCase()}</b> received the least attention this week at <b>{low.v}%</b>
            {high.v > low.v ? `, while <b>${high.d.name.toUpperCase()}</b> held strongest at <b>${high.v}%</b>` : ''}
            . {low.d.strap} is where your equity drained.
          </div>
        ) : (
          <p className="tiny" style={{ marginTop: 12 }}>
            Nothing tracked yet this week — fill in your Steward Wheel first.
          </p>
        )}
      </div>

      <div className="card">
        <h2>Review & Reflect</h2>
        <p className="tiny" style={{ margin: '2px 0 14px' }}>
          Everything here is a tap. Typing is optional.
        </p>

        <div className="qbox">
          <div className="qh">1 · Reflection</div>
          <div className="qs">Which of the Five Fs received the least attention from me this week?</div>
          <div className="chips">
            {DOMAINS.map((d) => {
              const on = week.leastF === d.key
              return (
                <button
                  className={`chip${on ? ' on' : ''}`}
                  key={d.key}
                  onClick={() => onSetLeast(d.key)}
                  style={
                    on
                      ? { borderColor: d.color, background: d.tint, color: d.color }
                      : undefined
                  }
                >
                  {d.name.toUpperCase()} <span className="pc">{scores.find((s) => s.d.key === d.key)?.v}%</span>
                </button>
              )
            })}
          </div>
          {total > 0 && (
            <p className="tiny" style={{ margin: '9px 0 0' }}>
              Weakest is pre-selected from your wheel — change it if it does not match how the week felt.
            </p>
          )}
        </div>

        <div className="qbox">
          <div className="qh">2 · Where the equity leaked</div>
          <div className="qs">Tap anything that applies. Optional.</div>
          <div className="chips">
            {REASONS.map((r) => (
              <button
                className={`chip${week.reasons.indexOf(r) > -1 ? ' on' : ''}`}
                key={r}
                onClick={() => onToggleReason(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="qbox">
          <div className="qh">3 · Commitment</div>
          <div className="qs">One thing I will do differently next week.</div>
          <div className="chips">
            {commitOptions(week).map((c) => (
              <button
                className={`chip${week.commitPick === c ? ' on' : ''}`}
                key={c}
                onClick={() => onSetCommit(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <details className="more" open={!!(week.reflection || week.commitment)}>
          <summary>Add a note in your own words (optional)</summary>
          <textarea
            value={week.reflection}
            onChange={(e) => onUpdateField('reflection', e.target.value)}
            placeholder="Anything you want to remember about this week…"
          />
          <textarea
            value={week.commitment}
            onChange={(e) => onUpdateField('commitment', e.target.value)}
            style={{ marginTop: 8 }}
            placeholder="Make the commitment more specific…"
          />
        </details>

        <div className="navrow" style={{ marginTop: 16 }}>
          <span className="tiny">Every day is a trust. Every week is a review.</span>
          <button className="btn gold" onClick={onCloseWeek}>
            Close week &amp; carry into next →
          </button>
        </div>
      </div>

      <div className="navrow no-print" style={{ marginBottom: 20 }}>
        <button
          className="btn"
          style={{ background: '#fff', color: 'var(--ink)', border: '1px solid var(--line)' }}
          onClick={onBack}
        >
          ← Back to the Wheel
        </button>
        <span></span>
      </div>
    </>
  )
}
