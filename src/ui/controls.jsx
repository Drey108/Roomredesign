import { useEffect, useState } from 'react'

export function Segmented({ value, options, onChange }) {
  return <div className="seg">{options.map(([v, label, title]) => <button key={v} title={title} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>{label}</button>)}</div>
}

export function Switch({ on, onChange, label }) {
  return <button className="row switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}><span>{label}</span><i className={on ? 'on' : ''} /></button>
}

export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => v }) {
  return (
    <label className="slider">
      <div className="row"><span>{label}</span><em>{format(value)}</em></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} style={{ '--p': `${((value - min) / (max - min)) * 100}%` }} />
    </label>
  )
}

// Commits on Enter or blur so partial typing never moves furniture.
export function Num({ label, value, onChange, step = 0.5, min = -50, max = 600, unit = 'cm', disabled }) {
  const clean = String(Math.round(value * 100) / 100)
  const [text, setText] = useState(clean)
  useEffect(() => setText(clean), [clean])
  const commit = (raw = text) => {
    const v = parseFloat(raw)
    if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v)))
    else setText(clean)
  }
  return (
    <label className={'num' + (disabled ? ' off' : '')}>
      <span>{label}</span>
      <input type="number" step={step} value={text} disabled={disabled}
        onChange={(e) => { setText(e.target.value); if (!e.nativeEvent.inputType) commit(e.target.value) }}
        onBlur={() => commit()} onKeyDown={(e) => { if (e.key === 'Enter') commit() }} />
      <em>{unit}</em>
    </label>
  )
}

export function Section({ title, children, aside }) {
  return <section className="section"><header><h4>{title}</h4>{aside}</header>{children}</section>
}
