import { DOMAINS, DK } from '../data/domains'
import type { AppStore, DomainKey, WeekData } from '../types/stewardship'
import { prettyWeek } from './dates'
import { buildWheelSVG } from './wheelSvg'

// @ts-ignore raw import is supported by Vite
import cssRaw from '../index.css?raw'

const reportCss = cssRaw.replace('@import "tailwindcss";', '').replace(/^@import "tailwindcss";\n/m, '')

function esc(s: string) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function statusSquare(color: string, st: 0 | 1 | 2) {
  const bg = st === 2 ? color : st === 1 ? `linear-gradient(90deg,${color} 50%,#fff 50%)` : '#fff'
  return `<span class="sq7" style="background:${bg}${st > 0 ? ';border-color:' + color : ''}"></span>`
}

import { dayItems, dayStatus, domainScore, reflectionText, commitmentText } from './calculations'

function matrix(w: WeekData) {
  let h =
    '<table class="matrix"><thead><tr><th class="lbl">Commitment</th>' +
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((L, i) => `<th title="${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]}">${L}</th>`).join('') +
    '<th>Held</th></tr></thead><tbody>'
  DOMAINS.forEach((d) => {
    const items = dayItems(w, d.key)
    h +=
      '<tr class="dhead"><td><span class="dname" style="color:' + d.color + '">' + d.name.toUpperCase() + '</span></td>' +
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((_, i) => `<td class="c">${statusSquare(d.color, dayStatus(w, d.key, i))}</td>`).join('') +
      '<td class="c"><b>' + domainScore(w, d.key) + '%</b></td></tr>'
    if (!items.length) {
      h += '<tr><td colspan="9" class="tiny" style="color:var(--muted)">No commitments set for ' + d.name + ' this week.</td></tr>'
    }
    items.forEach((it) => {
      const c = w.checks[d.key]
      h +=
        '<tr><td>' + esc(it.label) + '<span class="kind">' + it.kind + '</span></td>' +
        ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((_, i) => {
          const on = !!(c[i] || {})[it.id]
          return `<td class="c"><span class="tick${on ? ' on' : ''}" style="${on ? 'background:' + d.color : ''}"></span></td>`
        }).join('') +
        '<td class="c tiny">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].filter((_, i) => (c[i] || {})[it.id]).length + '/7</td></tr>'
    })
  })
  return h + '</tbody></table>'
}

function historyTable(store: AppStore, curKey: string, staticOnly: boolean) {
  const keys = Object.keys(store.weeks).sort()
  const rows = keys.map((k) => {
    const w = store.weeks[k]
    const per = DOMAINS.map((d) => ({ c: d.color, v: domainScore(w, d.key) }))
    const tot = Math.round(per.reduce((a, p) => a + p.v, 0) / 5)
    const cmt = commitmentText(w)
    return { k, per, tot, w, cmt }
  })
  if (rows.length < 1) return ''
  let h =
    '<div class="card"><h2>Week History</h2><p class="tiny" style="margin:2px 0 10px">Your stewardship trend across every week you have reviewed.</p>' +
    '<table class="htable"><thead><tr><th>Week commencing</th><th>Faith · Fitness · Family · Freedom · Finances</th><th>Held</th><th>Trend</th><th>Commitment</th></tr></thead><tbody>'
  rows.forEach((r, i) => {
    const prev = i > 0 ? rows[i - 1].tot : null
    const diff = prev === null ? null : r.tot - prev
    const tr =
      diff === null
        ? '<span class="flat">—</span>'
        : diff > 0
        ? '<span class="trend up">▲ ' + diff + '</span>'
        : diff < 0
        ? '<span class="trend down">▼ ' + Math.abs(diff) + '</span>'
        : '<span class="trend flat">= 0</span>'
    h +=
      '<tr' + (r.k === curKey ? ' style="background:#FBF7EA"' : '') + '>' +
      '<td>' + (staticOnly ? '<b>' + prettyWeek(r.k) + '</b>' : '<a href="#" data-goweek="' + r.k + '" style="font-weight:600;text-decoration:none">' + prettyWeek(r.k) + '</a>') + (r.k === curKey ? ' <span class="tiny">(this report)</span>' : '') + '</td>' +
      '<td><div class="mini">' + r.per.map((p) => `<i style="background:linear-gradient(90deg,${p.c} ${p.v}%,#EEF1F6 ${p.v}%)" title="${p.v}%"></i>`).join('') + '</div></td>' +
      '<td><b>' + r.tot + '%</b></td><td>' + tr + '</td>' +
      '<td class="tiny">' + (r.cmt ? esc(r.cmt).slice(0, 70) : '—') + '</td></tr>'
  })
  return h + '</tbody></table></div>'
}

export function buildReport(
  store: AppStore,
  curKey: string,
  week: WeekData,
  includeHistory: boolean,
  note: string
) {
  const scores = DOMAINS.map((d) => ({ d, v: domainScore(week, d.key) }))
  const low = scores.slice().sort((a, b) => a.v - b.v)[0]
  const high = scores.slice().sort((a, b) => b.v - a.v)[0]
  const total = Math.round(DK.reduce((a, k) => a + domainScore(week, k as DomainKey), 0) / 5)
  const payload = includeHistory
    ? store
    : { weeks: (() => {
        const o: Record<string, WeekData> = {}
        o[curKey] = week
        return o
      })(), current: curKey, step: 0, mode: store.mode }
  const json = JSON.stringify(payload).replace(/</g, '\\u003c')
  const anyManual = DK.some((k) => week.manual[k as DomainKey].some((v) => v !== null))

  let body =
    '<div class="masthead"><div class="brandline"><div>' +
    '<div class="kicker">Steward &nbsp;|&nbsp; Lead &nbsp;|&nbsp; Leave a Legacy</div>' +
    '<h1>The Weekly Stewardship Review™</h1>' +
    '<div class="sub">Coach report · Week commencing ' + prettyWeek(curKey) + '</div>' +
    '</div><div class="logo">COACH TAF<small>IT\'S YOUR TIME</small></div></div></div>'

  if (note && note.trim()) {
    body +=
      '<div class="note" style="margin-top:16px"><div class="nh">Note from me</div>' + esc(note.trim()).replace(/\n/g, '<br>') + '</div>'
  }

  body +=
    '<div class="card" style="margin-top:16px"><h2>Held Capacity</h2>' +
    '<p class="tiny" style="margin:2px 0 12px">Full box = executed · half box = partial effort · blank = missed.</p>' +
    '<div class="bars">' + scores.map((s) =>
      '<div class="bar"><div class="k" style="color:' + s.d.color + '">' + s.d.name.toUpperCase() + '</div>' +
      '<div class="track"><div class="fill" style="width:' + s.v + '%;background:' + s.d.color + '"></div></div>' +
      '<div class="v">' + s.v + '%</div></div>'
    ).join('') + '</div>' +
    '<div class="hr"></div>' +
    '<div class="bar"><div class="k">OVERALL</div><div class="track"><div class="fill" style="width:' + total + '%;background:#D4A437"></div></div><div class="v">' + total + '%</div></div>' +
    (total > 0
      ? '<div class="leak"><div class="lh">Operational Leak</div><b>' + low.d.name.toUpperCase() + '</b> received the least attention at <b>' + low.v + '%</b>' +
        (high.v > low.v ? ', while <b>' + high.d.name.toUpperCase() + '</b> held strongest at <b>' + high.v + '%</b>' : '') +
        '. ' + esc(low.d.strap) + ' is where equity drained.</div>'
      : '') +
    '</div>'

  body += '<div class="card"><h2>The Steward Wheel™</h2><div class="wheelwrap">' + buildWheelSVG(week, false) + '</div></div>'

  body +=
    '<div class="card"><h2>Weekly 5F Targets</h2>' +
    DOMAINS.map((d, i) => {
      const t = week.targets[d.key].trim() || week.focus[d.key].map((x) => d.habits[x]).join('  ·  ')
      return '<div class="tg" style="border-color:var(--line)"><div class="k" style="color:' + d.color + '">' + (i + 1) + '. ' + d.name.toUpperCase() + '</div>' +
        '<div class="v' + (t ? '' : ' empty') + '">' + (t ? esc(t) : 'Not selected') + '</div></div>'
    }).join('') + '</div>'

  body +=
    '<div class="card"><h2>Day-by-day execution</h2>' + matrix(week) +
    (anyManual ? '<p class="tiny" style="margin-top:10px">Some days were coloured in directly on the wheel rather than ticked item by item — the day squares reflect that.</p>' : '') +
    '</div>'

  const rt = reflectionText(week)
  const ct = commitmentText(week)
  body +=
    '<div class="card"><h2>Review &amp; Reflect</h2>' +
    '<div class="qbox"><div class="qh">Reflection</div><div class="qs">Which of the Five Fs received the least attention this week?</div>' +
    '<p style="margin:0">' + (rt ? esc(rt).replace(/\n/g, '<br>') : '<span class="tiny">Not answered</span>') + '</p></div>' +
    '<div class="qbox"><div class="qh">Commitment</div><div class="qs">One thing I will do differently next week</div>' +
    '<p style="margin:0">' + (ct ? esc(ct).replace(/\n/g, '<br>') : '<span class="tiny">Not answered</span>') + '</p></div>' +
    '</div>'

  if (includeHistory) body += historyTable(store, curKey, true)

  body +=
    '<div class="card no-print" style="text-align:center">' +
    '<p class="tiny" style="margin-bottom:10px">Coach: this report has the raw data inside it. Download it and use <b>Restore</b> in the Weekly Stewardship Review app to open the full interactive wheel.</p>' +
    '<button class="btn gold" id="dl">Download data file (.json)</button></div>'

  body +=
    '<footer class="sig"><p style="margin-bottom:4px"><i>“Every day is a trust. Every week is a review.”</i> — Coach Taf</p><b>COACH TAF</b></footer>'

  return (
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Stewardship Review — week commencing ' + curKey + '</title>' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Lora:ital@1&display=swap" rel="stylesheet">' +
    '<style>' + reportCss + '</style></head><body><div class="wrap">' + body + '</div>' +
    '<script type="application/json" id="wsr-data">' + json + '</script>' +
    '<script>document.getElementById("dl").addEventListener("click",function(){' +
    'var d=document.getElementById("wsr-data").textContent;' +
    'var b=new Blob([d],{type:"application/json"});var a=document.createElement("a");' +
    'a.href=URL.createObjectURL(b);a.download="stewardship-data-' + curKey + '.json";a.click();URL.revokeObjectURL(a.href);});' +
    '</script></body></html>'
  )
}
