import type { ReactNode } from 'react'
import { DOMAINS, DAY_LETTERS, DAY_NAMES } from '../data/domains'
import type { DomainKey, WeekData } from '../types/stewardship'
import { dayStatus } from '../utils/calculations'

const CX = 380
const CY = 380
const R_OUT = 300
const R_IN = 64
const R_BOX = 324
const BOX = 15
const R_DAY = 352
const R_TEXT = 178
const WHEEL_ORDER: DomainKey[] = ['faith', 'family', 'fitness', 'finances', 'freedom']

const rad = (a: number) => (a * Math.PI) / 180
const px = (r: number, a: number) => [CX + r * Math.cos(rad(a)), CY + r * Math.sin(rad(a))]
const f2 = (n: number) => Math.round(n * 100) / 100

function wrap(text: string, max: number): string[] {
  const words = text.split(' ')
  const out: string[] = []
  let line = ''
  words.forEach((w) => {
    if ((line + ' ' + w).trim().length > max) {
      if (line) out.push(line)
      line = w
    } else {
      line = (line ? line + ' ' : '') + w
    }
  })
  if (line) out.push(line)
  return out
}

function icon(kind: DomainKey) {
  switch (kind) {
    case 'faith':
      return (
        <>
          <path d="M 5 -9 A 9 9 0 1 0 5 9 A 7 7 0 1 1 5 -9 Z" fill="#fff" />
          <path d="M 8 -6 l 1.1 2.4 2.4 1.1 -2.4 1.1 -1.1 2.4 -1.1 -2.4 -2.4 -1.1 2.4 -1.1 Z" fill="#fff" />
        </>
      )
    case 'fitness':
      return <polygon points="2,-10 -6,1 -1,1 -3,10 6,-1 1,-1" fill="#fff" />
    case 'family':
      return (
        <>
          <circle cx="-4.5" cy="-3.5" r="3.4" fill="#fff" />
          <circle cx="4.5" cy="-3.5" r="3.4" fill="#fff" />
          <path d="M -11 6 a 6.5 6.5 0 0 1 13 0 Z" fill="#fff" />
          <path d="M -2 6 a 6.5 6.5 0 0 1 13 0 Z" fill="#fff" />
        </>
      )
    case 'freedom':
      return (
        <>
          <polygon points="-10,6 -3.5,-6 0,-0.5 3.5,-7 10,6" fill="#fff" />
          <circle cx="6" cy="-7.5" r="2" fill="#fff" />
        </>
      )
    case 'finances':
      return (
        <>
          <rect x="-8" y="-1" width="4" height="8" fill="#fff" />
          <rect x="-2" y="-5" width="4" height="12" fill="#fff" />
          <rect x="4" y="-9" width="4" height="16" fill="#fff" />
        </>
      )
  }
}

function fillFor(st: 0 | 1 | 2, color: string) {
  if (st === 2) return { fill: color, stroke: color }
  if (st === 1) return { fill: `url(#half_${color.slice(1)})`, stroke: color }
  return { fill: '#FFFFFF', stroke: '#C9D2E2' }
}

interface StewardWheelProps {
  week: WeekData
  interactive?: boolean
  onBoxClick?: (dk: DomainKey, day: number) => void
}

export function StewardWheel({ week, interactive, onBoxClick }: StewardWheelProps) {
  const defs: ReactNode[] = []
  const bodies: ReactNode[] = []
  const rings: ReactNode[] = []

  DOMAINS.forEach((d) => {
    defs.push(
      <pattern
        key={`half_${d.color.slice(1)}`}
        id={`half_${d.color.slice(1)}`}
        width="1"
        height="1"
        patternContentUnits="objectBoundingBox"
      >
        <rect x="0" y="0" width="1" height="1" fill="#fff" />
        <rect x="0" y="0" width="0.5" height="1" fill={d.color} />
      </pattern>
    )
  })

  WHEEL_ORDER.forEach((dk, i) => {
    const d = DOMAINS.find((x) => x.key === dk)!
    const c0 = -90 + i * 72
    const a0 = c0 - 36
    const a1 = c0 + 36
    const p1 = px(R_IN, a0)
    const p2 = px(R_OUT, a0)
    const p3 = px(R_OUT, a1)
    const p4 = px(R_IN, a1)
    const seg =
      `M ${f2(p1[0])} ${f2(p1[1])} L ${f2(p2[0])} ${f2(p2[1])} ` +
      `A ${R_OUT} ${R_OUT} 0 0 1 ${f2(p3[0])} ${f2(p3[1])} ` +
      `L ${f2(p4[0])} ${f2(p4[1])} ` +
      `A ${R_IN} ${R_IN} 0 0 0 ${f2(p1[0])} ${f2(p1[1])} Z`

    bodies.push(<path key={`seg-${dk}`} d={seg} fill="#fff" stroke="#DCE1EB" strokeWidth={1.2} />)

    const bottom = Math.sin(rad(c0)) > 0.05
    const rl = bottom ? R_OUT - 12 : R_OUT - 28
    const s = px(rl, a0 + 7)
    const e = px(rl, a1 - 7)
    const arc = bottom
      ? `M ${f2(e[0])} ${f2(e[1])} A ${rl} ${rl} 0 0 0 ${f2(s[0])} ${f2(s[1])}`
      : `M ${f2(s[0])} ${f2(s[1])} A ${rl} ${rl} 0 0 1 ${f2(e[0])} ${f2(e[1])}`

    const pathId = `lbl_${d.key}`
    defs.push(<path key={pathId} id={pathId} d={arc} fill="none" />)
    bodies.push(
      <text
        key={`text-${dk}`}
        fontFamily="Oswald,Arial Narrow,sans-serif"
        fontSize={17}
        letterSpacing={5.5}
        fontWeight={600}
        fill={d.color}
      >
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {d.name.toUpperCase()}
        </textPath>
      </text>
    )

    const ic = px(R_OUT, c0 + 34)
    bodies.push(
      <g key={`icon-${dk}`} transform={`translate(${f2(ic[0])},${f2(ic[1])})`}>
        <circle r={22} fill={d.color} />
        <g transform="scale(0.85)">{icon(d.key)}</g>
      </g>
    )

    const tp = px(R_TEXT, c0)
    const tl = wrap(d.strap, 18)
    const bl = wrap(d.wheel, 24)
    let ty = -((tl.length * 14.5 + bl.length * 12.5) / 2) + 11
    const tspans: ReactNode[] = []
    tl.forEach((l) => {
      tspans.push(
        <tspan key={`t-${l}`} x={0} y={f2(ty)} fontSize={12} fontWeight={700} fill="#14213D" fontFamily="Inter,sans-serif">
          {l}
        </tspan>
      )
      ty += 14.5
    })
    ty += 3
    bl.forEach((l) => {
      tspans.push(
        <tspan
          key={`b-${l}`}
          x={0}
          y={f2(ty)}
          fontSize={10.2}
          fontStyle="italic"
          fill="#3C4A6B"
          fontFamily="Inter,sans-serif"
        >
          {l}
        </tspan>
      )
      ty += 12.5
    })
    bodies.push(
      <text key={`copy-${dk}`} textAnchor="middle" transform={`translate(${f2(tp[0])},${f2(tp[1])})`}>
        {tspans}
      </text>
    )

    for (let j = 0; j < 7; j++) {
      const a = c0 - 27 + j * 9
      const b = px(R_BOX, a)
      const dl = px(R_DAY, a)
      const st = dayStatus(week, d.key, j)
      const col = fillFor(st, d.color)
      const rot = Math.sin(rad(a)) > 0 ? a - 90 : a + 90
      rings.push(
        <g
          key={`box-${dk}-${j}`}
          className={interactive ? 'box' : ''}
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          onClick={() => interactive && onBoxClick && onBoxClick(d.key, j)}
          transform={`translate(${f2(b[0])},${f2(b[1])}) rotate(${f2(rot)})`}
        >
          <title>
            {d.name} — Day {j + 1} ({DAY_NAMES[j]}): {['Missed', 'Partial', 'Executed'][st]}
          </title>
          <rect
            x={-BOX / 2}
            y={-BOX / 2}
            width={BOX}
            height={BOX}
            rx={2.5}
            fill={col.fill}
            stroke={col.stroke}
            strokeWidth={1.5}
          />
        </g>
      )
      rings.push(
        <g key={`day-${dk}-${j}`} transform={`translate(${f2(dl[0])},${f2(dl[1])}) rotate(${f2(rot)})`}>
          <text x={0} y={4} textAnchor="middle" fontSize={11} fontFamily="Oswald,sans-serif" fill="#9AA5BA">
            {DAY_LETTERS[j]}
          </text>
        </g>
      )
    }
  })

  return (
    <svg viewBox="0 0 760 760" xmlns="http://www.w3.org/2000/svg">
      <defs>{defs}</defs>
      <circle cx={CX} cy={CY} r={R_OUT + 8} fill="none" stroke="#E7EBF2" strokeWidth={9} />
      {bodies}
      {rings}
      <circle cx={CX} cy={CY} r={R_IN} fill="#fff" stroke="#DCE1EB" strokeWidth={1.2} />
      <text x={CX} y={CY - 12} textAnchor="middle" fontFamily="Oswald,sans-serif" fontSize={16} letterSpacing={2.4} fill="#14213D">
        THE
      </text>
      <text x={CX} y={CY + 8} textAnchor="middle" fontFamily="Oswald,sans-serif" fontSize={16} letterSpacing={2.4} fill="#14213D">
        STEWARD
      </text>
      <text x={CX} y={CY + 28} textAnchor="middle" fontFamily="Oswald,sans-serif" fontSize={16} letterSpacing={2.4} fill="#14213D">
        WHEEL™
      </text>
    </svg>
  )
}
