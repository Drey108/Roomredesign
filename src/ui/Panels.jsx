import { Search, Eye, EyeOff, Ruler, Camera, Sofa, BedDouble, Box, Lamp, SlidersHorizontal, CircleAlert, TriangleAlert, Info, CircleCheck, ChevronRight, PencilRuler, Command } from 'lucide-react'
import { useStore } from '../store'
import { SLOTS } from '../data/catalog'
import { checks, clearances } from '../lib/geometry'
import { VIEWS } from '../scene/Scene'
import { Segmented } from './controls'

export function applyFix(fix) {
  const s = useStore.getState()
  if (fix.slot) s.setSlot(...fix.slot)
  if (fix.wardrobe) s.resize('wardrobe', 'd', fix.wardrobe)
}

const ICON = { error: [CircleAlert, '#eb5757'], warn: [TriangleAlert, '#f2994a'], info: [Info, '#8a8f98'] }

export function Sidebar() {
  const s = useStore()
  const list = checks(s)
  const row = (id) => {
    const it = s.items[id]
    return (
      <div key={id} className={'nav' + (s.selected === id ? ' on' : '')} onClick={() => s.select(id)}>
        <Box size={14} /><span>{it.name}</span>
        {!it.structural && <button className="eye" title="Show / hide (H)" onClick={(e) => { e.stopPropagation(); s.toggleHidden(id) }}>{s.hidden[id] ? <EyeOff size={13} /> : <Eye size={13} />}</button>}
      </div>
    )
  }
  const ids = Object.keys(s.items)
  return (
    <aside className="sidebar">
      <div className="workspace"><i>D</i><span>Drishan’s Room</span></div>
      <button className="search" onClick={() => s.set({ cmd: true })}><Search size={14} /><span>Quick actions</span><kbd>Ctrl K</kbd></button>
      <div className="scroll">
        <div className={'nav' + (!s.selected ? ' on' : '')} onClick={() => s.select(null)}><SlidersHorizontal size={14} /><span>Room, light & style</span></div>

        <h5>Fit checks <em>{list.filter((c) => c.level !== 'info').length || ''}</em></h5>
        {list.every((c) => c.level === 'info') && <div className="check ok"><CircleCheck size={14} color="#4cb782" /><div><b>Everything fits</b></div></div>}
        {list.map((c, i) => {
          const [I, color] = ICON[c.level]
          return (
            <div key={i} className="check" onClick={() => c.target && s.select(c.target)}>
              <I size={14} color={color} />
              <div><b>{c.title}</b><p>{c.detail}</p>{c.fix && <button className="fix" onClick={(e) => { e.stopPropagation(); applyFix(c.fix) }}>{c.fix.label}</button>}</div>
            </div>
          )
        })}

        <h5>Swap items</h5>
        {Object.entries(SLOTS).map(([k, slot]) => (
          <label key={k} className="swap">
            <span onClick={() => s.select(slot.item || null)}>{slot.label}</span>
            <select value={s.slots[k]} onChange={(e) => s.setSlot(k, e.target.value)}>{slot.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
          </label>
        ))}

        <h5>From your plan</h5>
        {ids.filter((id) => s.items[id].source === 'plan').map(row)}
        <h5>Suggested pieces</h5>
        {ids.filter((id) => s.items[id].source === 'add').map(row)}
      </div>
    </aside>
  )
}

export function TopBar() {
  const s = useStore()
  const sel = s.selected && s.items[s.selected]
  return (
    <header className="topbar">
      <div className="crumbs"><span>Room</span><ChevronRight size={13} /><span>{s.room.w} × {s.room.d} cm</span>{sel && <><ChevronRight size={13} /><b>{sel.name}</b></>}</div>
      <div className="tabs">{Object.entries(VIEWS).map(([k, v], i) => <button key={k} title={`${v.label} (${i + 1})`} className={s.view === k ? 'on' : ''} onClick={() => s.setView(k)}>{v.label}</button>)}</div>
      <div className="actions">
        <Segmented value={s.mode} onChange={(mode) => s.set({ mode })} options={[['sofa', <><Sofa size={14} />Sofa</>, 'Toggle (B)'], ['bed', <><BedDouble size={14} />Bed</>, 'Toggle (B)']]} />
        <button className={'btn icon' + (s.dims ? ' on' : '')} title="Dimensions (D)" onClick={() => s.set({ dims: !s.dims })}><PencilRuler size={15} /></button>
        <button className={'btn icon' + (s.measuring ? ' on' : '')} title="Measure (M)" onClick={() => s.set({ measuring: !s.measuring, measure: [], selected: null })}><Ruler size={15} /></button>
        <button className="btn primary" title="Save a high-resolution PNG" onClick={() => s.set({ renderNonce: s.renderNonce + 1 })}><Camera size={14} />Render</button>
      </div>
    </header>
  )
}

export function StatusBar() {
  const s = useStore()
  return (
    <div className="status">
      {clearances(s).slice(0, 4).map(([label, v]) => <span key={label}>{label}<b className={v < 20 ? 'bad' : v < 60 ? 'meh' : ''}>{v} cm</b></span>)}
    </div>
  )
}
