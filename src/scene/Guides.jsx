import { Suspense } from 'react'
import { Html, Line, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store'
import { footprint, isPresent } from '../lib/geometry'
import { PLAN_IMAGE } from '../data/spec'

export const fmt = (n) => String(Math.round(n * 10) / 10)

const Tag = ({ p, children, tone = '' }) => <Html position={p} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}><span className={'tag ' + tone}>{children}</span></Html>

function Dist({ a, b, y = 2, tone = 'red' }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const color = tone === 'red' ? '#ff6b6b' : '#8b95f5'
  const nx = -(b[1] - a[1]) / (len || 1) * 3, ny = (b[0] - a[0]) / (len || 1) * 3
  return (
    <group>
      <Line points={[[a[0], y, a[1]], [b[0], y, b[1]]]} color={color} lineWidth={1.4} depthTest={false} renderOrder={1000} />
      {[a, b].map((p, i) => <Line key={i} points={[[p[0] - nx, y, p[1] - ny], [p[0] + nx, y, p[1] + ny]]} color={color} lineWidth={1.4} depthTest={false} renderOrder={1000} />)}
      <Tag p={[(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2]} tone={tone}>{fmt(len)}</Tag>
    </group>
  )
}

function Selected() {
  const s = useStore()
  const id = s.selected
  if (!id || !s.items[id] || !isPresent(s, id)) return null
  const b = footprint(s, id)
  const h = id === 'sofa' ? (s.mode === 'bed' ? s.items.sofa.h : s.items.sofa.h * 2 + s.items.sofa.d / 3) : id.startsWith('pillar') ? s.room.h : s.items[id].h
  const ring = (y) => [[b.x0, y, b.y0], [b.x1, y, b.y0], [b.x1, y, b.y1], [b.x0, y, b.y1], [b.x0, y, b.y0]]
  const line = (pts, k) => <Line key={k} points={pts} color="#7b86ee" lineWidth={1.5} depthTest={false} renderOrder={999} />
  // Nearest obstacle (wall or furniture) in each direction.
  const others = Object.keys(s.items).filter((o) => o !== id && o !== 'rug' && isPresent(s, o)).map((o) => footprint(s, o))
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2
  const inY = others.filter((o) => o.y0 < cy && o.y1 > cy), inX = others.filter((o) => o.x0 < cx && o.x1 > cx)
  const L = Math.max(0, ...inY.filter((o) => o.x1 <= b.x0 + 0.01).map((o) => o.x1))
  const R = Math.min(s.room.w, ...inY.filter((o) => o.x0 >= b.x1 - 0.01).map((o) => o.x0))
  const U = Math.max(0, ...inX.filter((o) => o.y1 <= b.y0 + 0.01).map((o) => o.y1))
  const D = Math.min(s.room.d, ...inX.filter((o) => o.y0 >= b.y1 - 0.01).map((o) => o.y0))
  return (
    <group>
      {line(ring(0.8), 'a')}{line(ring(h), 'b')}
      {ring(0).slice(0, 4).map((p, i) => line([p, [p[0], h, p[2]]], i))}
      {b.x0 - L > 0.2 && <Dist a={[L, cy]} b={[b.x0, cy]} />}
      {R - b.x1 > 0.2 && <Dist a={[b.x1, cy]} b={[R, cy]} />}
      {b.y0 - U > 0.2 && <Dist a={[cx, U]} b={[cx, b.y0]} />}
      {D - b.y1 > 0.2 && <Dist a={[cx, b.y1]} b={[cx, D]} />}
      <Tag p={[cx, h + 12, cy]} tone="blue">{fmt(b.x1 - b.x0)} × {fmt(b.y1 - b.y0)} × {fmt(h)} cm</Tag>
    </group>
  )
}

function AllDims() {
  const s = useStore()
  if (!s.dims && s.view !== 'top') return null
  const { w, d, h } = s.room
  const y = s.view === 'top' ? h + 5 : 2
  const bed = footprint(s, 'sofa'), ward = footprint(s, 'wardrobe'), desk = footprint(s, 'desk')
  return (
    <group>
      <Dist a={[0, -22]} b={[w, -22]} y={2} tone="blue" />
      <Dist a={[-26, 0]} b={[-26, d]} y={2} tone="blue" />
      {['sofa', 'desk', 'bedtable', 'wardrobe', 'niche', 'pillar1'].filter((id) => id !== s.selected && isPresent(s, id)).map((id) => {
        const b = footprint(s, id)
        return <Tag key={id} p={[(b.x0 + b.x1) / 2, y, (b.y0 + b.y1) / 2]}><b>{s.items[id].name}</b><br />{fmt(b.x1 - b.x0)} × {fmt(b.y1 - b.y0)}</Tag>
      })}
      {!s.selected && <>
        <Dist a={[bed.x1, 55]} b={[ward.x0, 55]} y={y} />
        <Dist a={[desk.x1, 112]} b={[bed.x0, 112]} y={y} />
        <Dist a={[165, bed.y1]} b={[165, d]} y={y} />
        <Dist a={[302, ward.y1]} b={[302, d]} y={y} />
      </>}
    </group>
  )
}

function Measure() {
  const pts = useStore((s) => s.measure)
  const pairs = []
  for (let i = 0; i < pts.length; i += 2) pairs.push(pts.slice(i, i + 2))
  return pairs.map(([a, b], i) => b
    ? <Dist key={i} a={[a.x, a.y]} b={[b.x, b.y]} y={Math.max(a.h, b.h) + 1.5} tone="blue" />
    : <Tag key={i} p={[a.x, a.h + 4, a.y]} tone="blue">● pick second point</Tag>)
}

function Overlay() {
  const opacity = useStore((s) => s.overlay) / 100, room = useStore((s) => s.room)
  const map = useTexture(PLAN_IMAGE.src)
  map.colorSpace = THREE.SRGBColorSpace
  if (!opacity) return null
  const { x, y, w, h } = PLAN_IMAGE
  return <mesh position={[x + w / 2, room.h + 2, y + h / 2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={900}><planeGeometry args={[w, h]} /><meshBasicMaterial map={map} transparent opacity={opacity} depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
}

export default function Guides() {
  return <><Selected /><AllDims /><Measure /><Suspense fallback={null}><Overlay /></Suspense></>
}
