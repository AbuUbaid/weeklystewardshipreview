import { weekScore } from '../utils/calculations'
import { iso, mondayOf, parseISO, prettyWeek } from '../utils/dates'
import type { WeekData } from '../types/stewardship'

interface WeekControlsProps {
  curKey: string
  week: WeekData
  onChange: (k: string) => void
  onPrev: () => void
  onNext: () => void
  onThis: () => void
  onShare: () => void
  onPrint: () => void
  onBackup: () => void
  onRestore: () => void
}

export function WeekControls({
  curKey,
  week,
  onChange,
  onPrev,
  onNext,
  onThis,
  onShare,
  onPrint,
  onBackup,
  onRestore,
}: WeekControlsProps) {
  return (
    <div className="weekbar">
      <label htmlFor="weekInput">Week Commencing</label>
      <button className="ghost" onClick={onPrev} title="Previous week">‹</button>
      <input
        type="date"
        id="weekInput"
        value={curKey}
        onChange={(e) => {
          const d = e.target.value ? parseISO(e.target.value) : new Date()
          onChange(iso(mondayOf(d)))
        }}
      />
      <button className="ghost" onClick={onNext} title="Next week">›</button>
      <button className="ghost" onClick={onThis}>This week</button>
      <div className="spacer"></div>
      <div className="pill-score">Held capacity {weekScore(week)}%</div>
      <button
        className="ghost no-print"
        onClick={onShare}
        style={{ borderColor: 'var(--gold)', color: '#8A6B14', background: 'var(--gold-soft)', fontWeight: 700 }}
      >
        Share with coach
      </button>
      <button className="ghost no-print" onClick={onPrint}>Print</button>
      <button className="ghost no-print" onClick={onBackup}>Backup</button>
      <button className="ghost no-print" onClick={onRestore}>Restore</button>
    </div>
  )
}

export function WeekDisplay({ curKey }: { curKey: string }) {
  return <span className="tiny">Week commencing {prettyWeek(curKey)}</span>
}
