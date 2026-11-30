import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { footprint, isPresent, chairPos } from '../lib/geometry'
import Sofabed from './furniture/Sofabed'
import Desk from './furniture/Desk'
import { Wardrobe, Niche } from './furniture/Wardrobe'
import { Bedside, Chair, Foot, Corner, Rug } from './furniture/Pieces'

const MODELS = { sofa: Sofabed, desk: Desk, bedtable: Bedside, wardrobe: Wardrobe, niche: Niche, chair: Chair, foot: Foot, corner: Corner, rug: Rug }
const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const hitV = new THREE.Vector3()

const toPlan = (ray) => {
  const s = useStore.getState()
  if (!ray.intersectPlane(floor, hitV)) return null
  return { x: hitV.x * 100 + s.room.w / 2, y: hitV.z * 100 + s.room.d / 2 }
}

// Snap an edge to walls and neighbouring furniture within 2 cm, otherwise to a 1 cm grid.
function snap(id, x, y) {
  const s = useStore.getState()
  const b = footprint(s, id), hw = (b.x1 - b.x0) / 2, hd = (b.y1 - b.y0) / 2
  const offY = id === 'sofa' && s.mode === 'sofa' ? -s.items.sofa.d / 3 : 0
  const xs = [0, s.room.w], ys = [0, s.room.d]
  for (const o of Object.keys(s.items)) if (o !== id && o !== 'rug' && isPresent(s, o)) { const f = footprint(s, o); xs.push(f.x0, f.x1); ys.push(f.y0, f.y1) }
  const axis = (c, half, lines) => {
    let best = Math.round(c), dist = 2
    for (const l of lines) for (const t of [l + half, l - half]) if (Math.abs(t - c) < dist) { best = t; dist = Math.abs(t - c) }
    return best
  }
  return { x: axis(x, hw, xs), y: axis(y + offY, hd, ys) - offY }
}

function Item({ id }) {
  const it = useStore((s) => s.items[id])
  const present = useStore((s) => isPresent(s, id))
  const measuring = useStore((s) => s.measuring)
  const chairX = useStore((s) => id === 'chair' ? chairPos(s).x : 0)
  const chairY = useStore((s) => id === 'chair' ? chairPos(s).y : 0)
  const drag = useRef(null), ref = useRef()
  const Model = MODELS[id]
  const x = id === 'chair' ? chairX : it.x, y = id === 'chair' ? chairY : it.y

  useFrame((_, dt) => {
    if (!ref.current) return
    const k = drag.current ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 9)
    ref.current.position.x += (x - ref.current.position.x) * k
    ref.current.position.z += (y - ref.current.position.z) * k
  })

  const down = (e) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const s = useStore.getState()
    s.select(id)
    const p = toPlan(e.ray)
    if (!it.movable || !p) return
    drag.current = { dx: p.x - x, dy: p.y - y, start: p, moved: false }
    e.target.setPointerCapture(e.pointerId)
    s.set({ dragging: true })
  }
  const move = (e) => {
    const g = drag.current
    if (!g) return
    e.stopPropagation()
    const p = toPlan(e.ray)
    if (!p || (!g.moved && Math.hypot(p.x - g.start.x, p.y - g.start.y) < 2)) return
    g.moved = true
    useStore.getState().setItem(id, snap(id, p.x - g.dx, p.y - g.dy))
  }
  const up = (e) => {
    if (!drag.current) return
    drag.current = null
    e.target.releasePointerCapture?.(e.pointerId)
    useStore.getState().set({ dragging: false })
  }
  const handlers = measuring ? {} : { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerOver: (e) => { e.stopPropagation(); document.body.style.cursor = it.movable ? 'grab' : 'pointer' }, onPointerOut: () => { document.body.style.cursor = '' }, onClick: (e) => e.stopPropagation() }

  if (!present) return null
  return (
    <group ref={(g) => { if (g && !ref.current) g.position.set(x, 0, y); ref.current = g }} rotation={[0, -it.rot * Math.PI / 180, 0]} userData={{ audit: id }} {...handlers}>
      <Model w={it.w} d={it.d} h={it.h} />
    </group>
  )
}

export default function Items() {
  return <>{Object.keys(MODELS).map((id) => <Item key={id} id={id} />)}</>
}
