import { useEffect, useRef } from 'react'
import { DOMAINS } from './data/domains'
import type { DomainKey, WeekData } from './types/stewardship'
import { useWeeklyReview } from './hooks/useWeeklyReview'
import { Header } from './components/Header'
import { WeekControls } from './components/WeekControls'
import { StepNavigation } from './components/StepNavigation'
import { StewardFramework } from './components/StewardFramework'
import { FocusEngine } from './components/FocusEngine'
import { StewardWheel } from './components/StewardWheel'
import { DailyTracker } from './components/DailyTracker'
import { SundayAudit } from './components/SundayAudit'
import { WeekHistory } from './components/WeekHistory'
import { ShareModal } from './components/ShareModal'
import { Toast } from './components/Toast'
import { buildReport } from './utils/report'
import { saveStore } from './utils/storage'
import { addDays, iso, mondayOf, parseISO } from './utils/dates'
import { dayItems, dayStatus, domainScore, weekScore } from './utils/calculations'

function App() {
  const {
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
    updateWeek,
    setMode,
    mode,
    setStore,
  } = useWeeklyReview()

  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (step === 3 && !week.leastF && weekScore(week) > 0) {
      const scores = DOMAINS.map((d) => ({ d, v: domainScore(week, d.key) }))
      const low = scores.slice().sort((a, b) => a.v - b.v)[0]
      updateWeek((w) => ({ ...w, leastF: low.d.key }))
    }
  }, [step, week, updateWeek])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && shareOpen) {
        setShareOpen(false)
        return
      }
      if (shareOpen) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') go(step + 1)
      if (e.key === 'ArrowLeft') go(step - 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [go, step, shareOpen, setShareOpen])

  const doneFlags = [
    step > 0 || week.done,
    DOMAINS.some((d) => week.focus[d.key].length > 0),
    DOMAINS.some((d) => {
      for (let day = 0; day < 7; day++) if (dayStatus(week, d.key, day) > 0) return true
      return false
    }),
    !!(week.leastF && week.commitPick),
  ]

  function toggleBase(dk: DomainKey, i: number) {
    updateWeek((w) => {
      const arr = w.base[dk].slice()
      const at = arr.indexOf(i)
      if (at > -1) arr.splice(at, 1)
      else {
        arr.push(i)
        arr.sort((a, b) => a - b)
      }
      const farr = w.focus[dk].filter((x) => x !== i)
      return { ...w, base: { ...w.base, [dk]: arr }, focus: { ...w.focus, [dk]: farr } }
    })
  }

  function toggleFocus(dk: DomainKey, i: number) {
    updateWeek((w) => {
      const arr = w.focus[dk].slice()
      const at = arr.indexOf(i)
      if (at > -1) {
        arr.splice(at, 1)
      } else {
        if (arr.length >= 2) return w
        arr.push(i)
      }
      const barr = w.base[dk].filter((x) => x !== i)
      return { ...w, focus: { ...w.focus, [dk]: arr }, base: { ...w.base, [dk]: barr } }
    })
  }

  function addCustom(dk: DomainKey, value: string) {
    updateWeek((w) => ({
      ...w,
      custom: { ...w.custom, [dk]: [...w.custom[dk], value] },
    }))
  }

  function removeCustom(dk: DomainKey, i: number) {
    updateWeek((w) => ({
      ...w,
      custom: { ...w.custom, [dk]: w.custom[dk].filter((_, idx) => idx !== i) },
    }))
  }

  function setTarget(dk: DomainKey, value: string) {
    updateWeek((w) => ({ ...w, targets: { ...w.targets, [dk]: value } }))
  }

  function toggleCheck(dk: DomainKey, id: string) {
    updateWeek((w) => {
      const checks = w.checks[dk].map((c, i) => (i === activeDay ? { ...c } : c))
      checks[activeDay][id] = !checks[activeDay][id]
      const manual = w.manual[dk].map((m, i) => (i === activeDay ? null : m))
      return { ...w, checks: { ...w.checks, [dk]: checks }, manual: { ...w.manual, [dk]: manual } }
    })
  }

  function toggleAll(dk: DomainKey) {
    updateWeek((w) => {
      const items = dayItems(w, dk)
      const checks = w.checks[dk].map((c, i) => (i === activeDay ? { ...c } : c))
      const allOn = items.length > 0 && items.every((it) => checks[activeDay][it.id])
      items.forEach((it) => {
        checks[activeDay][it.id] = !allOn
      })
      const manual = w.manual[dk].map((m, i) => (i === activeDay ? null : m))
      return { ...w, checks: { ...w.checks, [dk]: checks }, manual: { ...w.manual, [dk]: manual } }
    })
  }

  function clearManual(dk: DomainKey) {
    updateWeek((w) => ({
      ...w,
      manual: { ...w.manual, [dk]: w.manual[dk].map((m, i) => (i === activeDay ? null : m)) },
    }))
  }

  function wheelBoxClick(dk: DomainKey, day: number) {
    updateWeek((w) => {
      const cur = w.manual[dk][day]
      const cycle: (0 | 1 | 2 | null)[] = [null, 0, 1, 2]
      const next = cycle[(cycle.indexOf(cur) + 1) % 4]
      const manual = w.manual[dk].map((m, i) => (i === day ? next : m))
      return { ...w, manual: { ...w.manual, [dk]: manual } }
    })
    if (mode === 'checklist') setActiveDay(day)
  }

  function setLeastF(dk: DomainKey) {
    updateWeek((w) => ({ ...w, leastF: dk, commitPick: '' }))
  }

  function toggleReason(r: string) {
    updateWeek((w) => {
      const arr = w.reasons.slice()
      const at = arr.indexOf(r)
      if (at > -1) arr.splice(at, 1)
      else arr.push(r)
      return { ...w, reasons: arr }
    })
  }

  function setCommit(c: string) {
    updateWeek((w) => ({ ...w, commitPick: w.commitPick === c ? '' : c }))
  }

  function updateField(field: 'reflection' | 'commitment', value: string) {
    updateWeek((w) => ({ ...w, [field]: value } as WeekData))
  }

  function closeWeek() {
    if (!week.leastF) return showToast('Tap which F received the least attention.')
    if (!week.commitPick) return showToast('Tap one commitment for next week.')
    const nextKey = iso(addDays(parseISO(curKey), 7))
    const nextWeekData = store.weeks[nextKey] ? { ...store.weeks[nextKey] } : undefined
    const nw: WeekData = nextWeekData
      ? { ...nextWeekData }
      : {
          key: nextKey,
          base: {} as Record<DomainKey, number[]>,
          focus: {} as Record<DomainKey, number[]>,
          custom: {} as Record<DomainKey, string[]>,
          targets: {} as Record<DomainKey, string>,
          checks: {} as Record<DomainKey, Record<string, boolean>[]>,
          manual: {} as Record<DomainKey, (0 | 1 | 2 | null)[]>,
          leastF: '' as DomainKey | '',
          reasons: [],
          commitPick: '',
          reflection: '',
          commitment: '',
          done: false,
        }
    DOMAINS.forEach((d) => {
      nw.base[d.key] = week.base[d.key].slice()
      nw.custom[d.key] = week.custom[d.key].slice()
      if (!nw.focus[d.key]) nw.focus[d.key] = []
      if (!nw.targets[d.key]) nw.targets[d.key] = ''
      if (!nw.checks[d.key]) nw.checks[d.key] = [{}, {}, {}, {}, {}, {}, {}]
      if (!nw.manual[d.key]) nw.manual[d.key] = [null, null, null, null, null, null, null]
    })
    const closedWeek = { ...week, done: true }
    const nextStore = {
      ...store,
      weeks: { ...store.weeks, [curKey]: closedWeek, [nextKey]: nw },
      current: nextKey,
      step: 1,
    }
    saveStore(nextStore)
    setStore(nextStore)
    setWeek(nextKey)
    go(1)
    showToast('Week closed. Baseline carried over — now pick next week\'s focus.')
  }

  function handleShareDownload(scope: 'week' | 'all', note: string) {
    const html = buildReport(store, curKey, week, scope === 'all', note)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    a.download = 'stewardship-review-' + curKey + '.html'
    a.click()
    URL.revokeObjectURL(a.href)
    setShareOpen(false)
    showToast('Report downloaded — send that file to your coach.')
  }

  function handleBackup() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'stewardship-review-backup-' + iso(new Date()) + '.json'
    a.click()
    URL.revokeObjectURL(a.href)
    showToast('Backup downloaded.')
  }

  function handleRestoreClick() {
    fileRef.current?.click()
  }

  function handleRestoreFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      try {
        const data = JSON.parse(r.result as string)
        if (!data || !data.weeks) throw new Error('bad file')
        saveStore(data)
        const k = data.current || iso(mondayOf(new Date()))
        setStore(data)
        setWeek(k)
        go(data.step || 0)
        showToast('Backup restored.')
      } catch (err) {
        showToast('That file could not be read.')
      }
    }
    r.readAsText(f)
  }

  let view = null
  if (step === 0) {
    view = <StewardFramework onNext={() => go(1)} />
  } else if (step === 1) {
    view = (
      <FocusEngine
        week={week}
        editing={editing}
        adding={adding}
        onSetEditing={setEditing}
        onSetAdding={setAdding}
        onToggleBase={toggleBase}
        onToggleFocus={toggleFocus}
        onAddCustom={addCustom}
        onRemoveCustom={removeCustom}
        onSetTarget={setTarget}
        onBack={() => go(0)}
        onNext={() => go(2)}
        onToast={showToast}
      />
    )
  } else if (step === 2) {
    view = (
      <>
        <div className="card">
          <div className="eyebrow">Page 1 · Execute &amp; Track</div>
          <h2>The Steward Wheel™</h2>
          <p className="lede" style={{ marginTop: 4 }}>
            Colour a box fully for full execution, half for partial effort, leave blank if missed. Blank gaps reveal your Operational Leaks.
          </p>
          <div className="navrow" style={{ margin: '10px 0 2px' }}>
            <div className="mode-toggle no-print">
              <button className={mode === 'checklist' ? 'on' : ''} onClick={() => setMode('checklist')}>
                Daily checklist
              </button>
              <button className={mode === 'quick' ? 'on' : ''} onClick={() => setMode('quick')}>
                Quick colour
              </button>
            </div>
            <span className="tiny">
              {mode === 'checklist'
                ? 'Tick your commitments below — the wheel fills itself. Boxes are still clickable to override.'
                : 'Click any box on the wheel to cycle: blank → half → full → auto.'}
            </span>
          </div>
          <div className="wheelwrap">
            <StewardWheel week={week} interactive onBoxClick={wheelBoxClick} />
          </div>
          <div className="legend">
            <span>
              <i style={{ background: '#17A08F', borderColor: '#17A08F' }}></i>Executed
            </span>
            <span>
              <i style={{ background: 'linear-gradient(90deg,#E39B21 50%,#fff 50%)', borderColor: '#E39B21' }}></i>Partial
            </span>
            <span>
              <i></i>Missed
            </span>
          </div>
        </div>
        {mode === 'checklist' && (
          <DailyTracker
            week={week}
            curKey={curKey}
            activeDay={activeDay}
            onDayClick={setActiveDay}
            onToggleCheck={toggleCheck}
            onToggleAll={toggleAll}
            onClearManual={clearManual}
          />
        )}
        <div className="navrow no-print" style={{ marginBottom: 20 }}>
          <button className="btn" style={{ background: '#fff', color: 'var(--ink)', border: '1px solid var(--line)' }} onClick={() => go(1)}>
            ← Back to Focus Engine
          </button>
          <button className="btn gold" onClick={() => go(3)}>
            Go to Sunday Audit →
          </button>
        </div>
      </>
    )
  } else {
    view = (
      <>
        <SundayAudit
          week={week}
          onSetLeast={setLeastF}
          onToggleReason={toggleReason}
          onSetCommit={setCommit}
          onUpdateField={updateField}
          onCloseWeek={closeWeek}
          onBack={() => go(2)}
        />
        <WeekHistory store={store} curKey={curKey} onGoWeek={setWeek} />
      </>
    )
  }

  return (
    <div className="wrap">
      <Header />
      <WeekControls
        curKey={curKey}
        week={week}
        onChange={setWeek}
        onPrev={prevWeek}
        onNext={nextWeek}
        onThis={thisWeek}
        onShare={() => setShareOpen(true)}
        onPrint={() => window.print()}
        onBackup={handleBackup}
        onRestore={handleRestoreClick}
      />
      <StepNavigation step={step} onStepClick={go} doneFlags={doneFlags} />
      {view}
      <footer className="sig">
        <p style={{ marginBottom: 4 }}>
          <i>“Every day is a trust. Every week is a review.”</i> — Coach Taf
        </p>
        <b>COACH TAF</b>
      </footer>
      <ShareModal
        curKey={curKey}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onDownload={handleShareDownload}
      />
      <input type="file" ref={fileRef} accept="application/json" style={{ display: 'none' }} onChange={handleRestoreFile} />
      <Toast message={toast} />
    </div>
  )
}

export default App
