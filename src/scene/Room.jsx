import { useRef, useMemo, Suspense } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshReflectorMaterial, useTexture, Line } from '@react-three/drei'
import * as THREE from 'three'
import { B, C, Rod, Glow, useMats, useLamp } from './prims'
import { Keyboard } from './furniture/Desk'
import { useStore } from '../store'
import { DOOR } from '../data/spec'
import * as T from '../lib/textures'

const TH = 10 // wall thickness
const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })

// Hides a wall (and what hangs on it) when the camera is outside it, while still casting shadows.
function Wall({ normal, point, shell, children }) {
  const vis = useRef(), shadow = useRef()
  const room = useStore((s) => s.room)
  const camera = useThree((s) => s.camera)
  useFrame(() => {
    const wx = (point[0] - room.w / 2) / 100, wz = (point[1] - room.d / 2) / 100
    const outside = (camera.position.x - wx) * normal[0] + (camera.position.z - wz) * normal[1] > 0
    vis.current.visible = !outside
    shadow.current.visible = outside
  })
  return (
    <>
      <group ref={vis}>{shell.map((p, i) => <B key={i} {...p} r={0} />)}{children}</group>
      <group ref={shadow}>{shell.map((p, i) => <B key={i} {...p} r={0} m={ghost} />)}</group>
    </>
  )
}

const seg = (x0, x1, y0, y1, z0, z1, m) => ({ s: [x1 - x0, y1 - y0, z1 - z0], p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], m })

export default function Room() {
  const M = useMats()
  const room = useStore((s) => s.room)
  const win = useStore((s) => s.window)
  const items = useStore((s) => s.items)
  const hinge = useStore((s) => s.door.hinge)
  const { w: W, d: D, h: H } = room
  const dx0 = W - DOOR.width, z0 = win.start, z1 = win.start + win.width, y0 = win.sill, y1 = win.sill + win.height
  const skirt = (x0, x1, a, b) => <B s={[x1 - x0, 8, b - a]} p={[(x0 + x1) / 2, 4, (a + b) / 2]} m={M.skirting} r={0} />
  const pier = (id) => { const p = items[id]; return <B s={[p.w, H, p.d]} p={[p.x, H / 2, p.y]} m={M.wall} r={0.3} /> }
  const cap = (x0, x1, a, b) => <B s={[x1 - x0, 0.6, b - a]} p={[(x0 + x1) / 2, H + 0.3, (a + b) / 2]} m={M.cap} r={0} cast={false} />
  return (
    <group>
      <Floor />
      <Wall normal={[0, -1]} point={[0, 0]} shell={[seg(-TH, W + TH, 0, H, -TH, 0, M.feature)]}>
        {cap(-TH, W + TH, -TH, 0)}{skirt(0, W, 0, 1)}
        <SofaWall />
        <BedsideWall />
      </Wall>
      <Wall normal={[-1, 0]} point={[0, 0]} shell={[seg(-TH, 0, 0, H, 0, z0, M.wall), seg(-TH, 0, 0, H, z1, D, M.wall), seg(-TH, 0, 0, y0, z0, z1, M.wall), seg(-TH, 0, y1, H, z0, z1, M.wall)]}>
        {cap(-TH, 0, 0, D)}{skirt(0, 1, 0, D)}
        {pier('pillar2')}{pier('pillar3')}
        <Window />
      </Wall>
      <Wall normal={[1, 0]} point={[W, 0]} shell={[seg(W, W + TH, 0, H, 0, D, M.wall)]}>
        {cap(W, W + TH, 0, D)}{skirt(W - 1, W, 0, D)}
        {pier('pillar1')}
      </Wall>
      <Wall normal={[0, 1]} point={[0, D]} shell={[seg(-TH, dx0, 0, H, D, D + TH, M.wall), seg(dx0, W + TH, DOOR.height, H, D, D + TH, M.wall)]}>
        {cap(-TH, W + TH, D, D + TH)}{skirt(0, dx0, D - 1, D)}
        <B s={[3, DOOR.height + 3, TH + 1]} p={[dx0 - 1.5, (DOOR.height + 3) / 2, D + TH / 2 - 0.4]} m={M.wood} />
        <B s={[DOOR.width + 3, 3, TH + 1]} p={[dx0 + DOOR.width / 2 - 1.5, DOOR.height + 1.5, D + TH / 2 - 0.4]} m={M.wood} />
        <B s={[9, 13, 1]} p={[hinge === 'right' ? dx0 - 12 : W - 4, 115, D - 0.5]} m={M.white} />
        <Door />
      </Wall>
      <SwingArc />
      <Ceiling />
      <mesh position={[W / 2, -9, D / 2]} receiveShadow material={M.cap}><boxGeometry args={[W + TH * 2, 14, D + TH * 2]} /></mesh>
    </group>
  )
}

function Floor() {
  const kind = useStore((s) => s.floor), room = useStore((s) => s.room), quality = useStore((s) => s.quality), view = useStore((s) => s.view)
  const map = useMemo(() => kind === 'tile' ? T.tiles() : kind === 'oak' ? T.planks('#b98f60', '#7a5632') : T.planks('#6d4c34', '#35200f'), [kind])
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(room.w, room.d)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * room.w / 100, uv.getY(i) * room.d / 100)
    return g
  }, [room.w, room.d])
  return (
    <mesh geometry={geom} rotation={[-Math.PI / 2, 0, 0]} position={[room.w / 2, 0, room.d / 2]} receiveShadow>
      {kind === 'tile' && quality && view !== 'top'
        ? <MeshReflectorMaterial key="r" map={map} resolution={512} blur={[300, 120]} mixBlur={1} mixStrength={0.7} mirror={0.2} roughness={0.35} metalness={0} />
        : <meshStandardMaterial key={kind} map={map} roughness={kind === 'tile' ? 0.22 : 0.55} />}
    </mesh>
  )
}

function curtainGeo(width, height, folds, depth) {
  const g = new THREE.PlaneGeometry(width, height, folds * 10, 20), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / width + 0.5, v = p.getY(i) / height + 0.5
    p.setZ(i, Math.sin(u * folds * Math.PI * 2) * depth * (1.1 - 0.35 * v) + Math.sin(u * 17 + v * 3) * 0.15)
  }
  g.computeVertexNormals()
  return g
}

function Drape({ z, width, top, bottom, x, folds, depth, m, cast = true }) {
  const g = useMemo(() => curtainGeo(width, top - bottom, folds, depth), [width, top, bottom, folds, depth])
  return <mesh geometry={g} position={[x, (top + bottom) / 2, z]} rotation={[0, Math.PI / 2, 0]} material={m} castShadow={cast} receiveShadow />
}

function Window() {
  const M = useMats()
  const win = useStore((s) => s.window), style = useStore((s) => s.slots.window), time = useStore((s) => s.time)
  const { start: z0, width: ww, sill, height: wh } = win
  const mid = z0 + ww / 2, cy = sill + wh / 2, top = sill + wh + 9
  const sky = useMemo(() => T.outside(time), [Math.round(time * 2)])
  return (
    <group>
      <mesh position={[-TH - 6, cy, mid]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[ww + 14, wh + 14]} /><meshBasicMaterial map={sky} toneMapped={false} color={time >= 19 ? '#aaa' : '#fff'} /></mesh>
      {[sill + 1.5, sill + wh - 1.5].map((y) => <B key={y} s={[5, 3, ww]} p={[-6, y, mid]} m={M.white} />)}
      {[0, 1 / 3, 2 / 3, 1].map((f) => <B key={f} s={[5, wh, 3]} p={[-6, cy, z0 + 1.5 + f * (ww - 3)]} m={M.white} />)}
      {Array.from({ length: 9 }, (_, i) => <C key={i} r={0.45} h={ww} seg={8} p={[-2, sill + (i + 1) * wh / 10, mid]} rotation={[Math.PI / 2, 0, 0]} m={M.metal} />)}
      <B s={[TH + 2, 2.4, ww + 3]} p={[-TH / 2 + 1, sill - 1.2, mid]} m={M.white} />
      {style === 'sheer' && <>
        <C r={0.9} h={ww + 14} p={[4.6, top, mid]} rotation={[Math.PI / 2, 0, 0]} m={M.brass} />
        {[z0 + 4, z0 + ww - 4].map((z) => <Drape key={z} z={z} width={21} top={top} bottom={2} x={2.9} folds={4} depth={1.9} m={M.curtain} />)}
        <Drape z={mid} width={ww - 24} top={top - 1} bottom={79} x={1.4} folds={15} depth={0.8} m={M.sheer} cast={false} />
      </>}
      {style === 'blind' && <>
        <B s={[5, 6, ww + 8]} p={[2.6, top, mid]} r={2} m={M.curtain} />
        <B s={[0.5, wh * 0.45, ww + 4]} p={[2, top - wh * 0.225, mid]} r={0} m={M.curtain} />
        <B s={[1.4, 1.6, ww + 4]} p={[2, top - wh * 0.45, mid]} m={M.wood} />
      </>}
    </group>
  )
}

function Door() {
  const M = useMats()
  const door = useStore((s) => s.door), room = useStore((s) => s.room), hooks = useStore((s) => s.extras.hooks)
  const right = door.hinge === 'right', dir = right ? -1 : 1
  const angle = (door.open * Math.PI / 180) * dir * (door.swing === 'out' ? -1 : 1)
  const cx = dir * DOOR.width / 2
  return (
    <group position={[right ? room.w : room.w - DOOR.width, 0, room.d]} rotation={[0, angle, 0]}>
      <B s={[DOOR.width - 0.4, DOOR.height - 1, DOOR.thick]} p={[cx, DOOR.height / 2, -DOOR.thick / 2]} m={M.wood} />
      {[-DOOR.thick - 2.4, 2.4].map((z) => <Rod key={z} a={[dir * (DOOR.width - 7), 102, z]} b={[dir * (DOOR.width - 20), 102, z]} r={1.1} m={M.chrome} />)}
      {hooks && <group position={[cx, 0, -DOOR.thick]}>
        <B s={[46, 5, 1.2]} p={[0, 165, -0.6]} m={M.metal} />
        {[-17, -6, 6, 17].map((x) => <Rod key={x} a={[x, 165, -1]} b={[x, 162, -5]} r={0.7} m={M.brass} />)}
        <B s={[30, 40, 13]} p={[-9, 139, -8]} r={6} m={M.black} />
        <B s={[22, 17, 5]} p={[-9, 130, -15]} r={2.4} m={M.black} />
      </group>}
    </group>
  )
}

function SwingArc() {
  const door = useStore((s) => s.door), room = useStore((s) => s.room)
  const right = door.hinge === 'right', out = door.swing === 'out' ? -1 : 1
  const pts = Array.from({ length: 46 }, (_, i) => { const t = i * 2 * Math.PI / 180; return [(right ? room.w : room.w - DOOR.width) + (right ? -1 : 1) * DOOR.width * Math.cos(t), 1, room.d - out * DOOR.width * Math.sin(t)] })
  return <Line points={pts} color="#5e6ad2" lineWidth={1} dashed dashSize={0.05} gapSize={0.035} transparent opacity={0.8} />
}

function Frame({ url, p }) {
  const M = useMats()
  const map = useTexture(url)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return (
    <group position={p}>
      <B s={[42, 52, 2.6]} r={0.5} m={M.black} />
      <mesh position={[0, 0, 1.36]}><planeGeometry args={[39, 49]} /><meshStandardMaterial map={map} roughness={0.55} emissive="#fff" emissiveMap={map} emissiveIntensity={0.12} /></mesh>
    </group>
  )
}

function SofaWall() {
  const M = useMats()
  const v = useStore((s) => s.slots.sofaWall), x = useStore((s) => s.items.sofa.x), lamp = useLamp()
  const select = useStore((s) => s.select)
  const click = (e) => { e.stopPropagation(); select('sofa') }
  if (v === 'posters') return (
    <group onClick={click}>
      <Suspense fallback={null}>
        {['frank', 'weeknd', 'tyler'].map((n, i) => <Frame key={n} url={`/posters/${n}.jpg`} p={[x + (i - 1) * 47, 146, 1.4]} />)}
      </Suspense>
      <B s={[100, 2, 3]} p={[x, 184, 6]} m={M.metal} />
      {[-40, 40].map((o) => <Rod key={o} a={[x + o, 184, 0]} b={[x + o, 184, 6]} r={0.5} m={M.metal} />)}
      <B s={[96, 0.4, 1.6]} p={[x, 182.8, 6]} cast={false}><Glow k={0.5 + 2.5 * lamp} /></B>
      <pointLight position={[x, 178, 14]} color="#ffd2a1" intensity={0.35 * lamp} distance={1.4} />
    </group>
  )
  if (v === 'keys') return (
    <group onClick={click}>
      {[-30, 30].map((o) => <B key={o} s={[3, 4, 12]} p={[x + o, 120, 6]} m={M.metal} />)}
      <group position={[x, 140, 1]} rotation={[Math.PI / 2, 0, 0]}><group rotation={[0, -Math.PI / 2, 0]}><Keyboard p={[0, 0, 0]} /></group></group>
    </group>
  )
  if (v === 'ledge') return (
    <group onClick={click}>
      <B s={[130, 2.4, 10]} p={[x, 128, 5]} m={M.wood} />
      <B s={[31, 31, 1.2]} p={[x - 38, 145, 3]} rotation={[-0.1, 0, 0]} m={M.c1} />
      <B s={[31, 31, 1.2]} p={[x - 12, 145, 4.5]} rotation={[-0.1, 0, 0]} m={M.black} />
      <B s={[26, 36, 1.6]} p={[x + 24, 147.5, 3]} rotation={[-0.08, 0, 0]} m={M.paper} />
      <C r={[5, 4]} h={9} p={[x + 52, 134, 5]} m={M.ceramic} />
    </group>
  )
  return null
}

function BedsideWall() {
  const M = useMats()
  const v = useStore((s) => s.slots.bedsideWall), x = useStore((s) => s.items.bedtable.x), lamp = useLamp()
  if (v === 'sconce') return (
    <group>
      <B s={[8, 14, 2]} p={[x - 14, 112, 1]} r={0.8} m={M.brass} />
      <Rod a={[x - 14, 114, 2]} b={[x - 6, 124, 14]} r={0.8} m={M.brass} />
      <Rod a={[x - 6, 124, 14]} b={[x + 5, 118, 20]} r={0.8} m={M.brass} />
      <group position={[x + 7, 115, 21]} rotation={[-0.3, 0, 0.4]}>
        <C r={[3.4, 8]} h={10} open m={M.c2} />
        <mesh position={[0, -4.4, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[6, 24]} /><Glow k={0.3 + 4 * lamp} /></mesh>
      </group>
      <pointLight position={[x + 10, 105, 26]} color="#ffb46b" intensity={0.8 * lamp} distance={2.2} />
    </group>
  )
  if (v === 'shelf') return (
    <group>
      <B s={[44, 2.4, 14]} p={[x, 103, 7]} m={M.wood} />
      <B s={[15, 20, 1.4]} p={[x - 10, 114, 3]} rotation={[-0.1, 0, 0]} m={M.black} />
      <C r={4} h={7} p={[x + 12, 108, 7]} m={M.ceramic} />
    </group>
  )
  return null
}

function Ceiling() {
  const M = useMats()
  const v = useStore((s) => s.slots.ceiling), room = useStore((s) => s.room), lamp = useLamp()
  const ref = useRef(), shade = useRef(), blades = useRef()
  const camera = useThree((s) => s.camera)
  useFrame((_, dt) => {
    const above = camera.position.y > room.h / 100 - 0.05
    ref.current.visible = !above; shade.current.visible = above
    if (blades.current) blades.current.rotation.y += dt * 2.4
  })
  const { w: W, d: D, h: H } = room
  return (
    <group>
      <group ref={ref}>
        <mesh position={[W / 2, H, D / 2]} rotation={[Math.PI / 2, 0, 0]} material={M.wall} receiveShadow><planeGeometry args={[W, D]} /></mesh>
        <group position={[W / 2, H, D / 2]}>
          {v === 'fan' && <>
            <C r={1.4} h={20} p={[0, -10, 0]} m={M.metal} />
            <group ref={blades} position={[0, -24, 0]}>
              <C r={[10, 12]} h={9} m={M.metal} />
              {[0, 1, 2].map((i) => <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}><B s={[48, 0.8, 13]} p={[36, 0, 0]} r={0.4} m={M.wood} /></group>)}
            </group>
          </>}
          {v === 'pendant' && <>
            <C r={0.4} h={30} p={[0, -15, 0]} m={M.black} />
            <mesh position={[0, -48, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[22, 48, 32]} /><meshStandardMaterial color="#f4ead7" emissive="#ffc582" emissiveIntensity={0.2 + 0.8 * lamp} roughness={1} /></mesh>
            <pointLight position={[0, -75, 0]} color="#ffc58a" intensity={2.4 * lamp} distance={5} />
          </>}
          {v === 'flush' && <>
            <C r={20} h={5} p={[0, -2.5, 0]} m={M.white} />
            <mesh position={[0, -5.2, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[18, 48]} /><Glow color="#ffd9b0" k={0.4 + 2 * lamp} /></mesh>
            <pointLight position={[0, -20, 0]} color="#ffd2a6" intensity={2.4 * lamp} distance={5} />
          </>}
        </group>
      </group>
      <group ref={shade}><mesh position={[W / 2, H + 1, D / 2]} material={ghost} castShadow><boxGeometry args={[W + 20, 1, D + 20]} /></mesh></group>
    </group>
  )
}
