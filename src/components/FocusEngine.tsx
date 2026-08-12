import { DOMAINS } from '../data/domains'
import type { DomainKey, WeekData } from '../types/stewardship'
import { autoTarget, targetText } from '../utils/calculations'

interface FocusEngineProps {
  week: WeekData
  editing: DomainKey | null
  adding: DomainKey | null
  onSetEditing: (k: DomainKey | null) => void
  onSetAdding: (k: DomainKey | null) => void
  onToggleBase: (dk: DomainKey, i: number) => void
  onToggleFocus: (dk: DomainKey, i: number) => void
  onAddCustom: (dk: DomainKey, value: string) => void
  onRemoveCustom: (dk: DomainKey, i: number) => void
  onSetTarget: (dk: DomainKey, value: string) => void
  onBack: () => void
  onNext: () => void
  onToast: (msg: string) => void
}

export function FocusEngine({
  week,
  editing,
  adding,
  onSetEditing,
  onSetAdding,
  onToggleBase,
  onToggleFocus,
  onAddCustom,
  onRemoveCustom,
  onSetTarget,
  onBack,
  onNext,
  onToast,
}: FocusEngineProps) {
  return (
    <>
      <div className="card">
        <div className="eyebrow">STEP 2 OF 4 — FOCUS ENGINE</div>
        <h2>The 5F Focus Engine™</h2>
        <p className="lede" style={{ marginTop: 4 }}>Strategic Habit Menu &amp; Weekly Target Selector</p>
        <div className="quote" style={{ fontSize: 15 }}>
          “You don't need to change everything at once. Pick 1–2 focus habits per domain each Sunday to elevate your baseline, and steward them across the 7 days.”
          <cite>— Coach Taf</cite>
        </div>
      </div>

      <div className="howto">
        <span className="k1">
          <span className="bx on"></span> Tap checkbox to add to your <b>daily baseline checklist</b>
        </span>
        <span className="k1">
          <span className="fchip on static">★</span> Tap star to highlight as a <b>primary weekly focus target</b> (max 2 per domain)
        </span>
      </div>

      {DOMAINS.map((d) => {
        const base = week.base[d.key]
        const sel = week.focus[d.key]
        return (
          <div className="dcard" key={d.key} style={{ '--c': d.color, '--tint': d.tint }}>
            <header>
              <span className="dot" style={{ background: d.color }}></span>
              <span className="nm">{d.name.toUpperCase()}</span>
              <span className="tag">{d.strap}</span>
              <span className="count">{base.length} baseline · {sel.length} focus</span>
            </header>
            <div className="body">
              <div className="menu">
                {d.habits.map((hb, i) => {
                  const isBase = base.indexOf(i) > -1
                  const isFoc = sel.indexOf(i) > -1
                  return (
                    <div
                      className={`hab${isBase ? ' sel' : ''}${isFoc ? ' foc' : ''}`}
                      key={i}
                      onClick={() => onToggleBase(d.key, i)}
                    >
                      <span className="bx"></span>
                      <span className="ht">{hb}</span>
                      <button
                        className={`fchip${isFoc ? ' on' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (!isFoc && sel.length >= 2) {
                            onToast('Two focus habits per domain is the limit — untick one first.')
                            return
                          }
                          onToggleFocus(d.key, i)
                        }}
                        title={isFoc ? 'Remove focus' : "Make this week's focus"}
                      >
                        ★
                      </button>
                    </div>
                  )
                })}
                {week.custom[d.key].map((s, i) => (
                  <div className="hab sel own" key={`c-${i}`} onClick={() => onRemoveCustom(d.key, i)}>
                    <span className="bx"></span>
                    <span className="ht">{s}</span>
                    <button
                      className="fchip x"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemoveCustom(d.key, i)
                      }}
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {adding === d.key ? (
                  <div className="hab addrow">
                    <input
                      id="customInput"
                      placeholder={`Your own ${d.name} habit…`}
                      autoComplete="off"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const v = (e.target as HTMLInputElement).value.trim()
                          if (v) onAddCustom(d.key, v)
                          onSetAdding(null)
                        }
                        if (e.key === 'Escape') onSetAdding(null)
                      }}
                    />
                    <button
                      className="ghost"
                      onClick={() => {
                        const el = document.getElementById('customInput') as HTMLInputElement
                        const v = el?.value.trim() || ''
                        if (v) onAddCustom(d.key, v)
                        onSetAdding(null)
                      }}
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <div className="hab add" onClick={() => onSetAdding(d.key)}>
                    <span className="plus">+</span>
                    <span className="ht">Add your own</span>
                  </div>
                )}
              </div>

              <div className="targetrow">
                <span className="tl">Target this week</span>
                {editing === d.key ? (
                  <>
                    <input
                      id="targetInput"
                      className="tin"
                      defaultValue={week.targets[d.key] || autoTarget(week, d.key)}
                      placeholder="Reword it however you like…"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const v = (e.target as HTMLInputElement).value.trim()
                          onSetTarget(d.key, v === autoTarget(week, d.key) ? '' : v)
                          onSetEditing(null)
                        }
                        if (e.key === 'Escape') onSetEditing(null)
                      }}
                      autoFocus
                    />
                    <button
                      className="ghost"
                      onClick={() => {
                        const el = document.getElementById('targetInput') as HTMLInputElement
                        const v = el?.value.trim() || ''
                        onSetTarget(d.key, v === autoTarget(week, d.key) ? '' : v)
                        onSetEditing(null)
                      }}
                    >
                      Done
                    </button>
                    {week.targets[d.key] && (
                      <button
                        className="ghost"
                        onClick={() => onSetTarget(d.key, '')}
                      >
                        Auto
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <span className={`tv${targetText(week, d.key) ? '' : ' empty'}`}>
                      {targetText(week, d.key) || 'Nothing ticked yet'}
                    </span>
                    <button className="ghost edit" onClick={() => onSetEditing(d.key)}>
                      {week.targets[d.key] ? 'Edited ✎' : 'Edit'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )
      })}

      <div className="targets-summary">
        <div className="eyebrow" style={{ color: '#8A6B14' }}>STEP 2 SUMMARY</div>
        <h3>MY WEEKLY 5F TARGETS — ADD THESE TO YOUR DAILY CALENDAR</h3>
        {DOMAINS.map((d, i) => {
          const val = targetText(week, d.key)
          return (
            <div className="tg" key={d.key}>
              <div className="k" style={{ color: d.color }}>
                {i + 1}. {d.name.toUpperCase()}
              </div>
              <div className={`v${val ? '' : ' empty'}`}>{val || 'Nothing ticked yet'}</div>
            </div>
          )
        })}
      </div>

      <div className="navrow no-print" style={{ marginBottom: 20 }}>
        <button className="btn" style={{ background: '#fff', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={onBack}>
          ← Back to the framework
        </button>
        <button className="btn gold" onClick={onNext}>
          Lock in targets & view Steward Wheel →
        </button>
      </div>
    </>
  )
}
