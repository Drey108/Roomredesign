import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { SLOTS, THEMES, FLOORS } from '../data/catalog'
import { VIEWS } from '../scene/Scene'

function commands() {
  const s = useStore.getState()
  return [
    { g: 'Actions', label: s.mode === 'bed' ? 'Fold into sofa' : 'Unfold into bed', key: 'B', run: () => s.set({ mode: s.mode === 'bed' ? 'sofa' : 'bed' }) },
    { g: 'Actions', label: 'Toggle dimensions', key: 'D', run: () => s.set({ dims: !s.dims }) },
    { g: 'Actions', label: 'Measure distance', key: 'M', run: () => s.set({ measuring: true, measure: [], selected: null }) },
    { g: 'Actions', label: 'Render high-resolution PNG', run: () => s.set({ renderNonce: s.renderNonce + 1 }) },
    { g: 'Actions', label: 'Reset room', run: () => s.reset() },
    ...Object.entries(VIEWS).map(([k, v], i) => ({ g: 'View', label: v.label, key: String(i + 1), run: () => s.setView(k) })),
    ...Object.entries(SLOTS).flatMap(([k, slot]) => slot.options.filter((o) => o.id !== s.slots[k]).map((o) => ({ g: 'Swap', label: `${slot.label}: ${o.label}`, run: () => s.setSlot(k, o.id) }))),
    ...Object.entries(THEMES).map(([k, t]) => ({ g: 'Style', label: `Palette: ${t.label}`, run: () => s.set({ theme: k }) })),
    ...Object.entries(FLOORS).map(([k, v]) => ({ g: 'Style', label: `Floor: ${v}`, run: () => s.set({ floor: k }) })),
  ]
}

export default function CommandMenu() {
  const open = useStore((s) => s.cmd)
  return open ? <Palette /> : null
}

function Palette() {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const list = useRef()
  const words = q.toLowerCase().split(/\s+/)
  const found = commands().filter((c) => words.every((w) => (c.g + ' ' + c.label).toLowerCase().includes(w)))
  const close = () => useStore.getState().set({ cmd: false })
  const run = (c) => { if (c) { c.run(); close() } }
  useEffect(() => { list.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest' }) }, [i])
  const key = (e) => {
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((i + 1) % found.length) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((i - 1 + found.length) % found.length) }
    if (e.key === 'Enter') run(found[i])
  }
  return (
    <div className="scrim" onMouseDown={close}>
      <div className="cmd" onMouseDown={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Type a command or search…" value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} onKeyDown={key} />
        <div ref={list}>
          {found.map((c, n) => (
            <div key={c.g + c.label}>
              {c.g !== found[n - 1]?.g && <h6>{c.g}</h6>}
              <button className={n === i ? 'on' : ''} onMouseMove={() => setI(n)} onClick={() => run(c)}><span>{c.label}</span>{c.key && <kbd>{c.key}</kbd>}</button>
            </div>
          ))}
          {!found.length && <h6>No results</h6>}
        </div>
      </div>
    </div>
  )
}
