import { STEPS } from '../data/domains'

interface StepNavigationProps {
  step: number
  onStepClick: (i: number) => void
  doneFlags: boolean[]
}

export function StepNavigation({ step, onStepClick, doneFlags }: StepNavigationProps) {
  return (
    <div className="stepper">
      {STEPS.map((s, i) => (
        <button
          key={i}
          className={`step${i === step ? ' active' : ''}${doneFlags[i] && i !== step ? ' done' : ''}`}
          onClick={() => onStepClick(i)}
        >
          <span className="num">
            <span>{i + 1}</span>
          </span>
          <span>
            <span className="t">{s.t}</span>
            <span className="d">{s.d}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
