import { RotateCw, RotateCcw, Check, Play, Pause } from 'lucide-react'
import { useStore } from '../store'
import { SLOTS, EXTRAS, THEMES, FLOORS } from '../data/catalog'
import { footprint, chairPos, doorMax } from '../lib/geometry'
import { Segmented, Switch, Slider, Num, Section } from './controls'

const WHY = {
  sofa: '3-fold foam: 152 × 63.33 as a sofa, 152 × 190 (queen) as a bed. Press B to fold it.',
  desk: 'Sits under the window, so daylight comes from the side of your hands and the front stays open.',
  bedtable: 'In the corner by the pillow, as on your plan.',
  wardrobe: 'Updated size: 160 cm long, 60 cm deep (newer than the drawing).',
  niche: 'The 49 cm return beside pillar 1. 40 cm deep, used as open shelving.',
  chair: 'Sized to park in the 16 cm between desk and open bed.',
  foot: 'Somewhere for bedding to go when the bed becomes a sofa.',
  corner: 'The one empty corner that nothing else needs.',
  rug: 'Defines the sofa zone.',
}

export default function Inspector() {
  const selected = useStore((s) => s.selected)
  const exists = useStore((s) => selected && s.items[selected])
  return <aside className="inspector">{exists ? <ItemPanel id={selected} /> : <ScenePanel />}</aside>
}

function ItemPanel({ id }) {
  const s = useStore()
  const it = s.items[id]
  const b = footprint(s, id)
  const slots = Object.entries(SLOTS).filter(([, v]) => v.item === id)
  const pos = id === 'chair' ? chairPos(s) : it
  const w = b.x1 - b.x0, d = b.y1 - b.y0
  const editable = it.source === 'plan' || id === 'foot' || id === 'rug' || id === 'corner'
  const move = (axis, edge, size) => {
    const centre = axis === 'x' ? (b.x0 + b.x1) / 2 : (b.y0 + b.y1) / 2
    s.setItem(id, { [axis]: pos[axis] + (edge + size / 2 - centre) })
  }
  return (
    <>
      <div className="title"><h3>{it.name}</h3><span className={'pill ' + it.source}>{it.source === 'plan' ? 'On your plan' : 'Suggested'}</span></div>
      {WHY[id] && <p className="why">{WHY[id]}</p>}

      {slots.map(([k, slot]) => (
        <Section key={k} title={slot.label}>
          <div className="options">
            {slot.options.map((o) => (
              <button key={o.id} className={s.slots[k] === o.id ? 'on' : ''} onClick={() => s.setSlot(k, o.id)}>
                <span>{o.label}{o.size && <em>{o.size}</em>}</span>{s.slots[k] === o.id && <Check size={14} />}
              </button>
            ))}
          </div>
          <p className="why">{slot.options.find((o) => o.id === s.slots[k])?.why}</p>
        </Section>
      ))}

      {id === 'bedtable' && s.slots.bedsideTop === 'vinyl' && <button className="btn wide" onClick={() => s.set({ spin: !s.spin })}>{s.spin ? <><Pause size={13} />Stop record</> : <><Play size={13} />Play record</>}</button>}
      {id === 'desk' && s.slots.keys === 'tray' && <Switch label="Keyboard tray pulled out" on={s.playKeys} onChange={(playKeys) => s.set({ playKeys })} />}
      {id === 'sofa' && <Section title="Mode"><Segmented value={s.mode} onChange={(mode) => s.set({ mode })} options={[['sofa', 'Sofa'], ['bed', 'Bed']]} /></Section>}
      {id === 'wardrobe' && <Section title="Doors"><Slider label="Open" value={s.wardrobeOpen} min={0} max={100} onChange={(wardrobeOpen) => s.set({ wardrobeOpen })} format={(v) => v + '%'} /></Section>}

      <Section title="Position (cm)">
        <div className="grid2">
          <Num label="From left" value={b.x0} disabled={!it.movable} onChange={(v) => move('x', v, w)} />
          <Num label="From back" value={b.y0} disabled={!it.movable} onChange={(v) => move('y', v, d)} />
          <Num label="To right" value={s.room.w - b.x1} disabled={!it.movable} onChange={(v) => move('x', s.room.w - v - w, w)} />
          <Num label="To front" value={s.room.d - b.y1} disabled={!it.movable} onChange={(v) => move('y', s.room.d - v - d, d)} />
        </div>
        {it.rotatable && <div className="grid2">
          <button className="btn" onClick={() => s.setItem(id, { rot: (it.rot + 270) % 360 })}><RotateCcw size={13} />Left</button>
          <button className="btn" onClick={() => s.setItem(id, { rot: (it.rot + 90) % 360 })}><RotateCw size={13} />Right (R)</button>
        </div>}
      </Section>

      <Section title="Size (cm)">
        {id === 'chair' ? <p className="why">{w} × {d}, set by the chair you pick.</p> : <div className="grid2">
          <Num label="Width" value={it.w} min={5} max={400} disabled={!editable} onChange={(v) => s.resize(id, 'w', v)} />
          <Num label={id === 'sofa' ? 'Length' : 'Depth'} value={it.d} min={5} max={400} disabled={!editable} onChange={(v) => s.resize(id, 'd', v)} />
          <Num label={id === 'sofa' ? 'Panel' : 'Height*'} value={it.h} min={1} max={320} disabled={!editable || id === 'foot' || id === 'corner' || id === 'rug'} onChange={(v) => s.resize(id, 'h', v)} />
        </div>}
        {it.source === 'plan' && <p className="note">* Heights aren’t on the plan. These are assumptions; edit them.</p>}
      </Section>

      <div className="grid2">
        <button className="btn" onClick={() => s.resetItem(id)}>Reset</button>
        {!it.structural && <button className="btn" onClick={() => s.toggleHidden(id)}>{s.hidden[id] ? 'Show' : 'Hide'}</button>}
      </div>
    </>
  )
}

const clock = (t) => `${String(Math.floor(t)).padStart(2, '0')}:${String(Math.round((t % 1) * 60)).padStart(2, '0')}`

function ScenePanel() {
  const s = useStore()
  const door = doorMax(s)
  return (
    <>
      <div className="title"><h3>Room, light & style</h3></div>
      <p className="why">Click anything in the room to edit or swap it. Drag to move; arrows nudge 1 cm.</p>

      <Section title="Palette">
        <div className="themes">{Object.entries(THEMES).map(([k, t]) => (
          <button key={k} className={s.theme === k ? 'on' : ''} onClick={() => s.set({ theme: k })}>
            <i>{[t.wall, t.wood[0], t.fabric, t.cushion[0], t.cushion[1]].map((c, i) => <b key={i} style={{ background: c }} />)}</i>{t.label}
          </button>))}
        </div>
        <Segmented value={s.floor} onChange={(floor) => s.set({ floor })} options={Object.entries(FLOORS).map(([k, v]) => [k, v.split(' ')[0], v])} />
      </Section>

      <Section title="Light">
        <Segmented value={s.time} onChange={(time) => s.set({ time })} options={[[10, 'Morning'], [17.25, 'Golden'], [19, 'Dusk'], [22, 'Night']]} />
        <Slider label="Time of day" value={s.time} min={6} max={23} step={0.25} onChange={(time) => s.set({ time })} format={clock} />
        <Slider label="Lamps" value={s.lamps} min={0} max={2} step={0.05} onChange={(lamps) => s.set({ lamps })} format={(v) => Math.round(v * 100) + '%'} />
        <div className="swatches"><span>LED colour</span>{['#ffa65c', '#ffd9b0', '#ff5e8a', '#7c6cff', '#4cc9f0'].map((c) => <button key={c} aria-label={c} className={s.ledColor === c ? 'on' : ''} style={{ background: c }} onClick={() => s.set({ ledColor: c })} />)}</div>
      </Section>

      <Section title="Details">
        {Object.entries(EXTRAS).map(([k, label]) => <Switch key={k} label={label} on={s.extras[k]} onChange={(v) => s.set({ extras: { ...s.extras, [k]: v } })} />)}
      </Section>

      <Section title="Door (82.5 cm)">
        <Segmented value={s.door.hinge} onChange={(hinge) => s.set({ door: { ...s.door, hinge } })} options={[['right', 'Hinge in corner'], ['left', 'Hinge left']]} />
        <Segmented value={s.door.swing} onChange={(swing) => s.set({ door: { ...s.door, swing } })} options={[['in', 'Swings in'], ['out', 'Swings out']]} />
        <Slider label="Open" value={s.door.open} min={0} max={90} onChange={(open) => s.set({ door: { ...s.door, open } })} format={(v) => v + '°'} />
        <p className={'note' + (s.door.open > door.angle ? ' bad' : '')}>{door.hit ? `Touches the ${door.hit} at ${Math.round(door.angle)}°.` : 'Clear to 90°.'}</p>
      </Section>

      <Section title="Room shell (cm)">
        <div className="grid2">
          <Num label="Width" value={s.room.w} min={250} max={450} onChange={(v) => s.setRoom('w', v)} />
          <Num label="Depth" value={s.room.d} min={250} max={450} onChange={(v) => s.setRoom('d', v)} />
          <Num label="Ceiling*" value={s.room.h} min={240} max={360} onChange={(v) => s.setRoom('h', v)} />
        </div>
        <div className="grid2">
          {[['start', 'Window from back'], ['width', 'Window width'], ['sill', 'Sill height'], ['height', 'Window height']].map(([k, label]) => <Num key={k} label={label} value={s.window[k]} min={0} max={300} onChange={(v) => s.set({ window: { ...s.window, [k]: v } })} />)}
        </div>
        <p className="note">Width and depth are scaled from the drawing. Ceiling and window are estimates; tape-measure them.</p>
      </Section>

      <Section title="Verify & render">
        <Slider label="Overlay your plan (top view)" value={s.overlay} min={0} max={100} onChange={(overlay) => { s.set({ overlay }); if (overlay && s.view !== 'top') s.setView('top') }} format={(v) => v + '%'} />
        <Switch label="Ambient occlusion + reflections" on={s.quality} onChange={(quality) => s.set({ quality })} />
        <button className="btn wide" onClick={() => s.reset()}>Reset whole room</button>
      </Section>
    </>
  )
}
