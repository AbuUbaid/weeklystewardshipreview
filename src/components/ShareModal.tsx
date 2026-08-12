import { useState } from 'react'
import { prettyWeek } from '../utils/dates'

interface ShareModalProps {
  curKey: string
  open: boolean
  onClose: () => void
  onDownload: (scope: 'week' | 'all', note: string) => void
}

export function ShareModal({ curKey, open, onClose, onDownload }: ShareModalProps) {
  const [scope, setScope] = useState<'week' | 'all'>('week')
  const [note, setNote] = useState('')

  if (!open) return null

  return (
    <div className="modal open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="eyebrow" style={{ fontFamily: 'var(--display)', fontSize: 11, letterSpacing: 1.6, color: 'var(--gold)' }}>
          Send to your coach
        </div>
        <h3>Share this review</h3>
        <p className="tiny" style={{ marginBottom: 14 }}>
          Creates one self-contained file with your data inside it — wheel, scores, the habits you ticked each day, and your reflection. Nothing is uploaded anywhere; it just downloads for you to send.
        </p>

        <div className={`opt${scope === 'week' ? ' on' : ''}`} onClick={() => setScope('week')}>
          <span className="rd"></span>
          <span>
            <b>This week only</b>
            <br />
            <span className="tiny">Week commencing {prettyWeek(curKey)}</span>
          </span>
        </div>
        <div className={`opt${scope === 'all' ? ' on' : ''}`} onClick={() => setScope('all')}>
          <span className="rd"></span>
          <span>
            <b>This week + full history</b>
            <br />
            <span className="tiny">Adds every week you have logged, with the trend table</span>
          </span>
        </div>

        <label className="tiny" style={{ display: 'block', marginTop: 10 }}>
          A note for your coach (optional)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Where I struggled, what I want to work on…"
        />

        <div className="navrow" style={{ marginTop: 16 }}>
          <button
            className="btn"
            onClick={onClose}
            style={{ background: '#fff', color: 'var(--ink)', border: '1px solid var(--line)' }}
          >
            Cancel
          </button>
          <button className="btn gold" onClick={() => onDownload(scope, note)}>
            Download report
          </button>
        </div>
      </div>
    </div>
  )
}
