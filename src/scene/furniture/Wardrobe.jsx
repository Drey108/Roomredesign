import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { B, C, Glow, useMats, useLamp } from '../prims'
import { useStore } from '../../store'

// Local axes: x = depth (front face at -x), z = length along the right wall.
export function Wardrobe({ w, d, h }) {
  const M = useMats()
  const style = useStore((s) => s.slots.wardrobe)
  const open = useStore((s) => s.wardrobeOpen) / 100
  const T = 1.8, inner = h - 10
  const shelfZ = d / 2 - d / 6
  return (
    <group>
      <B s={[w - 5, 6, d - 2]} p={[2.5, 3, 0]} m={M.black} />
      <B s={[T, h - 6, d]} p={[w / 2 - T / 2, (h + 6) / 2, 0]} m={M.wood} />
      {[-d / 2 + T / 2, d / 2 - T / 2].map((z) => <B key={z} s={[w, h - 6, T]} p={[0, (h + 6) / 2, z]} m={M.wood} />)}
      {[7, 200, h - T / 2].map((y) => <B key={y} s={[w - T, T, d - T * 2]} p={[0, y, 0]} m={M.wood} />)}
      <B s={[w - 10, inner - 60, T]} p={[3, 100, d / 6]} m={M.wood} />
      {[40, 75, 110, 150].map((y) => <B key={y} s={[w - 12, T, d / 3 - 3]} p={[3, y, shelfZ]} m={M.wood} />)}
      {[40, 75, 110, 150].map((y, i) => <B key={y} s={[34, 12, 34]} p={[3, y + 7, shelfZ]} r={3} m={[M.c1, M.c3, M.c2, M.fabric][i]} />)}
      <C r={1.2} h={d * 2 / 3 - 4} p={[3, 186, -d / 6]} rotation={[Math.PI / 2, 0, 0]} m={M.chrome} />
      {Array.from({ length: 13 }, (_, i) => {
        const z = -d / 2 + 8 + i * ((d * 2 / 3 - 16) / 12)
        return <B key={i} s={[42, 78 + (i % 4) * 11, 4.2]} p={[3, 143 - (i % 4) * 5.5, z]} r={1.8} m={[M.black, M.c1, M.c3, M.c2, M.fabric][i % 5]} />
      })}
      <B s={[38, 18, 60]} p={[3, 17, -d / 4]} r={2} m={M.fabric} />
      <Sliding w={w} d={d} h={h} open={open} fluted={style === 'fluted'} />
    </group>
  )
}

function Sliding({ w, d, h, open, fluted }) {
  const M = useMats()
  const pw = d / 3 + 1.5, front = -w / 2
  const refs = [useRef(), useRef(), useRef()]
  const base = [-(d - pw + 0.6) / 2, 0, (d - pw + 0.6) / 2]
  const lane = [2.2, 5.4, 2.2]
  useFrame((_, dt) => {
    // Middle panel slides over the third; first slides behind the middle.
    const goals = [base[0] + open * d / 3 * 0.96, base[1] + open * d / 3 * 0.96, base[2]]
    refs.forEach((r, i) => { r.current.position.z = THREE.MathUtils.damp(r.current.position.z, goals[i], 8, dt) })
  })
  const ph = h - 12
  return (
    <group>
      {[7.6, h - 2.6].map((y) => <B key={y} s={[7.4, 1.4, d - 3.6]} p={[front + 3.8, y, 0]} m={M.metal} />)}
      {refs.map((r, i) => (
        <group key={i} ref={r} position={[front + lane[i], 0, base[i]]}>
          <B s={[2, ph, pw - 0.6]} p={[0, 8.4 + ph / 2, 0]} m={M.front} />
          {fluted && Array.from({ length: Math.floor(pw / 3.4) }, (_, k) => <C key={k} r={1.35} h={ph - 4} seg={14} p={[-0.6, 8.4 + ph / 2, -pw / 2 + 2.4 + k * 3.4]} m={i === 1 ? M.wood : M.front} cast={false} />)}
          {!fluted && i === 1 && (
            <mesh position={[-1.08, 8.4 + ph / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[pw - 5, ph - 5]} />
              <MeshReflectorMaterial mirror={1} resolution={1280} mixStrength={1} blur={[0, 0]} color="#c9ccce" metalness={0.5} roughness={0} />
            </mesh>
          )}
          <B s={[1.2, 120, 1.4]} p={[-1.5, 105, pw / 2 - 2]} m={M.brass} />
        </group>
      ))}
    </group>
  )
}

export function Niche({ w, d, h }) {
  const M = useMats()
  const closed = useStore((s) => s.slots.niche === 'closed')
  const led = useStore((s) => s.extras.led)
  const color = useStore((s) => s.ledColor)
  const lamp = useLamp()
  const T = 1.8, shelves = [72, 112, 152, 192]
  const books = (y, n, z0, mats) => Array.from({ length: n }, (_, i) => <B key={i} s={[18, 20 + (i * 7) % 9, 3.2]} p={[2, y + (20 + (i * 7) % 9) / 2, z0 + i * 3.6]} r={0.3} m={mats[i % mats.length]} />)
  return (
    <group>
      <B s={[T, h, d]} p={[w / 2 - T / 2, h / 2, 0]} m={M.wood} />
      {[-d / 2 + T / 2, d / 2 - T / 2].map((z) => <B key={z} s={[w, h, T]} p={[0, h / 2, z]} m={M.wood} />)}
      <B s={[w - 1.6, 62, d - T * 2]} p={[0.8, 31, 0]} m={M.front} />
      <B s={[1.6, 1.4, 14]} p={[-w / 2 + 0.8, 55, 0]} m={M.brass} />
      {[...shelves, h - T / 2].map((y) => <B key={y} s={[w - T, T, d - T * 2]} p={[0, y, 0]} m={M.wood} />)}
      {closed ? <B s={[1.8, h - 64, d - 1]} p={[-w / 2 + 1.7, 62 + (h - 62) / 2, 0]} m={M.front} /> : (
        <group>
          {books(73, 7, -18, [M.c1, M.paper, M.c2, M.black])}
          <C r={[7, 5.5]} h={13} p={[0, 119.4, -8]} m={M.ceramic} />
          <mesh position={[0, 131, -8]} material={M.leaf} castShadow><icosahedronGeometry args={[8, 1]} /></mesh>
          {books(113, 4, 6, [M.paper, M.c1])}
          <B s={[24, 24, 2]} p={[6, 165, 4]} m={M.black} />
          <C r={9} h={0.4} p={[4.7, 165, 4]} rotation={[0, 0, Math.PI / 2]} m={M.c1} />
          {books(193, 9, -17, [M.black, M.c2, M.paper])}
          {led && shelves.slice(1).concat(h - 1).map((y) => <B key={y} s={[1, 0.5, d - 8]} p={[-w / 2 + 5, y - 1.3, 0]} cast={false}><Glow color={color} k={0.6 + 3 * lamp} /></B>)}
          {led && <pointLight position={[-4, 145, 0]} color={color} intensity={0.35 * lamp} distance={1.4} />}
        </group>
      )}
    </group>
  )
}
