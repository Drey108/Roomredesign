import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { B, C, Rod, Glow, useMats, useLamp } from '../prims'
import { Keyboard } from './Desk'
import { useStore } from '../../store'
import { rugTex } from '../../lib/textures'

export function Bedside({ w, d, h }) {
  const M = useMats()
  const slot = useStore((s) => s.slots.bedsideTop)
  return (
    <group>
      <B s={[w, 2.4, d]} p={[0, h - 1.2, 0]} r={0.8} m={M.wood} />
      <B s={[w, 2, d]} p={[0, 11, 0]} r={0.6} m={M.wood} />
      <B s={[w - 3, 14, d - 4]} p={[0, h - 9.4, -1.4]} m={M.wood} />
      <B s={[w - 5, 11.6, 1.4]} p={[0, h - 9.4, d / 2 - 2.6]} m={M.front} />
      <C r={1.3} h={2} p={[0, h - 9.4, d / 2 - 1]} rotation={[Math.PI / 2, 0, 0]} m={M.brass} />
      {[-1, 1].flatMap((a) => [-1, 1].map((b) => <C key={a + ':' + b} r={[1.7, 1.1]} h={h - 2} p={[a * (w / 2 - 2.4), (h - 2) / 2, b * (d / 2 - 2.4)]} m={M.wood} />))}
      {slot === 'vinyl'
        ? Array.from({ length: 12 }, (_, i) => <B key={i} s={[1.4, 31, 31]} p={[-17 + i * 1.9, 27.6, -4]} r={0.2} m={[M.c1, M.black, M.paper, M.c2][i % 4]} />)
        : <group><B s={[20, 4, 28]} p={[-8, 14, 0]} m={M.c2} /><B s={[18, 3, 25]} p={[-8, 17.5, 0]} m={M.paper} /><B s={[18, 12, 26]} p={[13, 18, -2]} r={3} m={M.fabric} /></group>}
      <group position={[0, h, 0]}><Tabletop slot={slot} /></group>
    </group>
  )
}

function Tabletop({ slot }) {
  const M = useMats()
  const lamp = useLamp()
  const spin = useStore((s) => s.spin)
  const disc = useRef()
  useFrame((_, dt) => { if (disc.current && spin) disc.current.rotation.y -= dt * (33.33 / 60) * Math.PI * 2 })
  if (slot === 'vinyl') return (
    <group>
      <B s={[36, 5.6, 37]} p={[0, 3.6, 0]} r={1.2} m={M.wood} />
      {[-15, 15].flatMap((x) => [-15, 15].map((z) => <C key={x + ':' + z} r={1.8} h={0.9} p={[x, 0.45, z]} m={M.black} />))}
      <B s={[34, 0.5, 35]} p={[0, 6.6, 0]} r={0.2} m={M.black} />
      <group ref={disc} position={[-3, 7.5, 0]}>
        <C r={15.2} h={0.5} seg={64} m={M.black} />
        {[7.5, 9.5, 11.5, 13.5].map((r) => <mesh key={r} position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.metal}><ringGeometry args={[r, r + 0.12, 64]} /></mesh>)}
        <C r={5} h={0.14} p={[0, 0.3, 0]} m={M.c1} />
        <B s={[3.4, 0.1, 0.9]} p={[2.2, 0.42, 0]} m={M.paper} />
      </group>
      <C r={0.35} h={2} p={[-3, 8.4, 0]} m={M.chrome} />
      <C r={2.4} h={3} p={[14, 8.3, -12]} m={M.chrome} />
      <Rod a={[14, 10, -12]} b={[13, 9.8, 4]} r={0.45} m={M.chrome} />
      <Rod a={[13, 9.8, 4]} b={[7.5, 8.6, 9]} r={0.45} m={M.chrome} />
      <B s={[2.2, 1, 3]} p={[7.2, 8.4, 9.4]} m={M.black} />
      <C r={1.5} h={0.8} p={[13, 7.2, 13]} m={M.brass} />
    </group>
  )
  if (slot === 'lamp') return (
    <group>
      <C r={8} h={2} p={[0, 1, 0]} m={M.brass} />
      <C r={1} h={34} p={[0, 18, 0]} m={M.brass} />
      <C r={[7, 11]} h={13} p={[0, 39.5, 0]} open m={M.c1} />
      <mesh position={[0, 36, 0]}><sphereGeometry args={[3.6, 24, 16]} /><Glow k={0.4 + 4 * lamp} /></mesh>
      <pointLight position={[0, 33, 0]} color="#ffb46b" intensity={1 * lamp} distance={2.6} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
      <B s={[15, 2, 10]} p={[15, 1, 12]} m={M.black} />
    </group>
  )
  if (slot === 'mushroom') return (
    <group>
      <C r={[4, 8]} h={22} p={[0, 11, 0]} m={M.ceramic} />
      <mesh position={[0, 20, 0]} scale={[1, 0.95, 1]} castShadow={false}>
        <sphereGeometry args={[14, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f6d3a4" emissive="#ff9d48" emissiveIntensity={0.15 + 1.5 * lamp} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 17, 0]} color="#ff9f55" intensity={0.8 * lamp} distance={2.4} />
    </group>
  )
  if (slot === 'speaker') return (
    <group>
      <B s={[18, 18, 17]} p={[-9, 9, -6]} r={4} m={M.fabric} />
      <C r={5.5} h={0.6} p={[-9, 9, 2.8]} rotation={[Math.PI / 2, 0, 0]} m={M.black} />
      {[0, 1, 2].map((i) => <B key={i} s={[18 - i, 3.2, 24 - i]} p={[12, 1.6 + i * 3.3, 3]} r={0.3} m={[M.c2, M.paper, M.c1][i]} />)}
    </group>
  )
  if (slot === 'plant') return (
    <group>
      <B s={[40, 1.2, 28]} p={[0, 0.6, 4]} m={M.black} />
      <C r={[8, 6]} h={13} p={[-8, 7.7, 0]} m={M.terracotta} />
      <Leaves n={22} p={[-8, 15, 0]} spread={10} size={7} />
      <B s={[7.5, 0.9, 15]} p={[11, 1.8, 6]} r={0.4} m={M.chrome} />
    </group>
  )
  return null
}

function leafShape(split) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.75, 0.05, 0.75, 0.75, 0, 1.15)
  s.bezierCurveTo(-0.75, 0.75, -0.75, 0.05, 0, 0)
  if (split) for (const [x, y] of [[0.25, 0.45], [-0.25, 0.45], [0.2, 0.72], [-0.2, 0.72]]) { const h = new THREE.Path(); h.absellipse(x, y, 0.13, 0.04, 0, Math.PI * 2, true, x > 0 ? 0.5 : -0.5); s.holes.push(h) }
  const g = new THREE.ShapeGeometry(s, 16), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 0.35 - p.getY(i) ** 2 * 0.18)
  g.computeVertexNormals()
  return g
}

function Leaves({ n, p, spread, size, split }) {
  const M = useMats()
  const g = useMemo(() => leafShape(split), [split])
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const a = i * 2.39996, k = (i + 1) / n
        return (
          <group key={i} position={[Math.cos(a) * spread * 0.35 * k, k * spread * 0.7, Math.sin(a) * spread * 0.35 * k]} rotation={[0, -a + Math.PI / 2, 0]}>
            <mesh geometry={g} rotation={[0.35 + (1 - k) * 0.9, 0, 0]} scale={size * (1.15 - k * 0.4)} material={i % 3 ? M.leaf : M.leaf2} castShadow />
          </group>
        )
      })}
    </group>
  )
}

export function Chair() {
  const M = useMats()
  const v = useStore((s) => s.slots.chair)
  if (v === 'stool') return (
    <group>
      <C r={17} h={5} p={[0, 43.5, 0]} m={M.c1} />
      {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return <Rod key={i} a={[Math.cos(a) * 10, 41, Math.sin(a) * 10]} b={[Math.cos(a) * 15, 0, Math.sin(a) * 15]} r={1.6} m={M.wood} /> })}
    </group>
  )
  // Chairs face -x, toward the desk.
  if (v === 'wood') return (
    <group>
      <B s={[43, 3.5, 44]} p={[0, 44, 0]} r={1.2} m={M.wood} />
      <B s={[36, 3, 38]} p={[-1, 47, 0]} r={1.4} m={M.c2} />
      {[-19, 19].flatMap((x) => [-20, 20].map((z) => <C key={x + ':' + z} r={[1.8, 1.3]} h={43} p={[x, 21.5, z]} m={M.wood} />))}
      {[-18, 18].map((z) => <Rod key={z} a={[18.5, 44, z]} b={[19.5, 80, z]} r={1.4} m={M.wood} />)}
      <B s={[3, 11, 44]} p={[19.8, 76.5, 0]} r={1.4} m={M.wood} />
    </group>
  )
  return (
    <group>
      {Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * 2 / 5 + 0.63, x = Math.cos(a) * 25.5, z = Math.sin(a) * 25.5; return <group key={i}><Rod a={[0, 9, 0]} b={[x, 6, z]} r={1.7} m={M.metal} /><mesh position={[x, 2.6, z]} material={M.black} castShadow><sphereGeometry args={[2.5, 16, 12]} /></mesh></group> })}
      <C r={2.6} h={32} p={[0, 25, 0]} m={M.chrome} />
      <B s={[44, 7, 46]} p={[-2, 45, 0]} r={3.4} m={M.fabric} />
      <Rod a={[14, 43, 0]} b={[22, 62, 0]} r={1.6} m={M.metal} />
      <group position={[22.5, 71, 0]} rotation={[0, 0, -0.09]}><B s={[5, 34, 40]} r={2.4} m={M.fabric} /></group>
    </group>
  )
}

export function Foot() {
  const M = useMats()
  const foot = useStore((s) => s.slots.foot)
  const stand = useStore((s) => s.slots.keys === 'stand')
  const w = useStore((s) => s.items.foot.w), d = useStore((s) => s.items.foot.d)
  if (stand) return (
    <group>
      {[-30, 30].map((x) => <group key={x}><Rod a={[x, 1, -17]} b={[x, 62, 17]} r={1.4} m={M.metal} /><Rod a={[x, 1, 17]} b={[x, 62, -17]} r={1.4} m={M.metal} /></group>)}
      <Rod a={[-30, 32, 0]} b={[30, 32, 0]} r={1} m={M.metal} />
      <group rotation={[0, Math.PI / 2, 0]}><Keyboard p={[0, 62.5, 0]} /></group>
    </group>
  )
  if (foot === 'pouf') return (
    <group>
      <B s={[46, 40, 46]} p={[0, 20, 0]} r={17} m={M.c1} />
    </group>
  )
  if (foot === 'crate') return (
    <group>
      <B s={[50, 2, 36]} p={[0, 15, 0]} m={M.wood} />
      {[-24, 24].map((x) => <B key={x} s={[2, 30, 36]} p={[x, 29, 0]} m={M.wood} />)}
      {[-17, 17].map((z) => <B key={z} s={[46, 12, 2]} p={[0, 22, z]} m={M.wood} />)}
      {[-21, 21].flatMap((x) => [-14, 14].map((z) => <C key={x + ':' + z} r={1.4} h={14} p={[x, 7, z]} m={M.metal} />))}
      {Array.from({ length: 22 }, (_, i) => <B key={i} s={[1.2, 31, 31]} p={[-21.5 + i * 2, 32, 0]} r={0.2} m={[M.c1, M.black, M.paper, M.c2, M.c3][i % 5]} />)}
    </group>
  )
  return (
    <group>
      <B s={[w, 14, d]} p={[0, 34, 0]} r={2} m={M.wood} />
      <B s={[w - 2, 7, d - 2]} p={[0, 41.5, 0]} r={3.4} m={M.fabric} />
      <B s={[w - 3, 2, d - 3]} p={[0, 10, 0]} m={M.wood} />
      {[-w / 2 + 2, w / 2 - 2].map((x) => <B key={x} s={[3, 29, d - 2]} p={[x, 14.5, 0]} m={M.wood} />)}
      {[-26, -10, 12, 27].map((x, i) => <B key={x} s={[11, 7, 26]} p={[x, 14.5, 0]} r={3.4} m={i < 2 ? M.white : M.black} />)}
    </group>
  )
}

export function Corner() {
  const M = useMats()
  const v = useStore((s) => s.slots.corner)
  const lamp = useLamp()
  if (v === 'monstera') return (
    <group>
      <C r={[17, 13]} h={34} p={[0, 17, 0]} m={M.ceramic} />
      <C r={16} h={1} p={[0, 33, 0]} m={M.soil} />
      {[[0, 55], [2.2, 72], [4.1, 88], [5.4, 64]].map(([a, y], i) => <group key={i}><Rod a={[0, 33, 0]} b={[Math.cos(a) * 9, y, Math.sin(a) * 9]} r={0.7} m={M.leaf2} /><Leaves n={4} p={[Math.cos(a) * 9, y, Math.sin(a) * 9]} spread={13} size={16} split /></group>)}
    </group>
  )
  if (v === 'snake') return (
    <group>
      <C r={[15, 12]} h={30} p={[0, 15, 0]} m={M.terracotta} />
      {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 2 + (i % 4) * 2.5, hh = 34 + (i * 13) % 30; return <group key={i} position={[Math.cos(a) * r, 28, Math.sin(a) * r]} rotation={[Math.sin(a) * 0.12, a, Math.cos(a) * 0.12]}><mesh position={[0, hh / 2, 0]} scale={[3.8, hh / 2, 0.7]} material={i % 2 ? M.leaf : M.leaf2} castShadow><sphereGeometry args={[1, 16, 24]} /></mesh></group> })}
    </group>
  )
  if (v === 'floorlamp') return (
    <group>
      <C r={15} h={3} p={[0, 1.5, 0]} m={M.metal} />
      <C r={1.1} h={132} p={[0, 69, 0]} m={M.brass} />
      <mesh position={[0, 142, 0]}><cylinderGeometry args={[13, 17, 26, 48, 1, true]} /><meshStandardMaterial color="#efe2c8" emissive="#ffb066" emissiveIntensity={0.1 + 0.9 * lamp} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <pointLight position={[0, 142, 0]} color="#ffb46b" intensity={1.5 * lamp} distance={3} />
    </group>
  )
  if (v === 'guitar') return (
    <group rotation={[0, 2.2, 0]}>
      <Rod a={[-14, 1, 10]} b={[0, 30, -4]} m={M.metal} /><Rod a={[14, 1, 10]} b={[0, 30, -4]} m={M.metal} /><Rod a={[0, 1, -16]} b={[0, 30, -4]} m={M.metal} />
      <group position={[0, 30, 0]} rotation={[-0.1, 0, 0]}>
        <C r={18} h={9} p={[0, 15, 0]} rotation={[Math.PI / 2, 0, 0]} m={M.wood} />
        <C r={13} h={9.1} p={[0, 37, 0]} rotation={[Math.PI / 2, 0, 0]} m={M.wood} />
        <C r={4.5} h={0.4} p={[0, 28, 4.7]} rotation={[Math.PI / 2, 0, 0]} m={M.black} />
        <B s={[5, 48, 2.6]} p={[0, 56, 3.4]} m={M.black} /><B s={[8, 13, 2.4]} p={[0, 85, 3]} m={M.wood} />
      </group>
    </group>
  )
  return null
}

export function Rug({ w, d }) {
  const v = useStore((s) => s.slots.rug)
  const map = useMemo(() => rugTex(v), [v])
  return (
    <mesh position={[0, 0.45, 0]} receiveShadow>
      <boxGeometry args={[w, 0.7, d]} />
      <meshStandardMaterial map={map} roughness={1} bumpMap={map} bumpScale={1.5} />
    </mesh>
  )
}
