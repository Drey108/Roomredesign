import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { B, C, Rod, Glow, useMats, useLamp } from '../prims'
import { useStore } from '../../store'
import { screen } from '../../lib/textures'

// Local axes: x = depth (user sits at +x), z = length.
export default function Desk({ w, d, h }) {
  const M = useMats()
  const slots = useStore((s) => s.slots)
  const ex = useStore((s) => s.extras)
  const lamp = useLamp()
  const color = useStore((s) => s.ledColor)
  const top = h
  return (
    <group>
      <B s={[w, 3, d]} p={[0, h - 1.5, 0]} r={0.8} m={M.wood} />
      {[-d / 2 + 2.5, d / 2 - 2.5].map((z) => (
        <group key={z}>
          {[-w / 2 + 4, w / 2 - 4].map((x) => <B key={x} s={[3, h - 3, 3]} p={[x, (h - 3) / 2, z]} m={M.metal} />)}
          <B s={[w - 11, 3, 2]} p={[0, h - 4.5, z]} m={M.metal} />
          <B s={[w - 11, 2, 2]} p={[0, 8, z]} m={M.metal} />
        </group>
      ))}
      <B s={[1.5, 14, d - 8]} p={[-w / 2 + 5, h - 17, 0]} m={M.wood} />
      {slots.keys === 'tray' && <Tray w={w} d={d} h={h} />}
      {slots.desk !== 'none' && <Screens kind={slots.desk} top={top} w={w} />}
      {slots.desk !== 'none' && (
        <group>
          <B s={[34, 0.4, 70]} p={[9, top + 0.2, 0]} r={0.15} m={M.black} />
          <B s={[13, 1.8, 36]} p={[13, top + 1.3, -3]} r={0.7} m={M.white} />
          <B s={[11, 2.8, 6.4]} p={[13, top + 1.7, -28]} r={1.4} m={M.white} />
        </group>
      )}
      {slots.deskLight === 'architect' && (
        <group position={[-w / 2 + 10, top, d / 2 - 11]}>
          <C r={7} h={1.6} p={[0, 0.8, 0]} m={M.metal} />
          <Rod a={[0, 1, 0]} b={[-2, 32, 2]} m={M.metal} />
          <Rod a={[-2, 32, 2]} b={[10, 46, -14]} m={M.metal} />
          <group position={[12, 44, -17]} rotation={[0.3, 0, 0.35]}>
            <C r={[3, 8]} h={10} open m={M.metal} />
            <mesh position={[0, -4.2, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[6.4, 24]} /><Glow k={0.3 + 4 * lamp} /></mesh>
          </group>
          <pointLight position={[13, 36, -19]} color="#ffb46b" intensity={0.8 * lamp} distance={2.2} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
        </group>
      )}
      {slots.deskLight === 'bar' && (
        <group position={[-w / 2 + 18, top + 52, 0]}>
          <C r={1.4} h={45} rotation={[Math.PI / 2, 0, 0]} m={M.black} />
          <B s={[1, 0.4, 42]} p={[1, -1.3, 0]} cast={false}><Glow k={0.4 + 4 * lamp} /></B>
          <pointLight position={[8, -6, 0]} color="#ffd2a1" intensity={0.55 * lamp} distance={1.6} />
        </group>
      )}
      {slots.deskLight === 'dome' && (
        <group position={[-w / 2 + 13, top, d / 2 - 13]}>
          <C r={7} h={1.5} p={[0, 0.8, 0]} m={M.brass} />
          <C r={0.9} h={24} p={[0, 13, 0]} m={M.brass} />
          <mesh position={[0, 25, 0]} material={M.c1} castShadow><sphereGeometry args={[9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, 25.2, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[7.5, 24]} /><Glow k={0.3 + 3.5 * lamp} /></mesh>
          <pointLight position={[0, 21, 0]} color="#ffb46b" intensity={0.65 * lamp} distance={2} />
        </group>
      )}
      {ex.speakers && [-1, 1].map((sd) => (
        <group key={sd} position={[-w / 2 + 11, top, sd * (d / 2 - (sd > 0 && slots.deskLight !== 'none' ? 26 : 8))]}>
          <B s={[13, 20, 12]} p={[0, 10, 0]} r={1} m={M.black} />
          <C r={4} h={0.5} p={[6.7, 7, 0]} rotation={[0, 0, Math.PI / 2]} m={M.chrome} />
          <C r={1.6} h={0.5} p={[6.7, 15, 0]} rotation={[0, 0, Math.PI / 2]} m={M.chrome} />
        </group>
      ))}
      {ex.mug && (
        <group>
          <C r={4} h={9} p={[12, top + 4.9, 40]} m={M.c1} />
          <B s={[21, 1.6, 15]} p={[14, top + 1, -43]} r={0.4} m={M.c2} />
        </group>
      )}
      {ex.headphones && (
        <group position={[w / 2 - 16, h - 4, d / 2 - 7]}>
          <mesh position={[0, -9, 0]} material={M.black} castShadow><torusGeometry args={[9, 1.2, 12, 32, Math.PI]} /></mesh>
          {[-9, 9].map((x) => <C key={x} r={5} h={4.5} p={[x, -11, 0]} rotation={[Math.PI / 2, 0, 0]} m={M.black} />)}
        </group>
      )}
      {ex.led && <>
        <B s={[0.6, 0.6, d - 8]} p={[-w / 2 + 3.8, h - 11, 0]} cast={false}><Glow color={color} k={0.5 + 3 * lamp} /></B>
        <pointLight position={[-w / 2 - 1, h - 12, 0]} color={color} intensity={0.25 * lamp} distance={1.2} />
      </>}
    </group>
  )
}

function Screens({ kind, top, w }) {
  const M = useMats()
  const map = useMemo(() => screen(), [])
  const Panel = ({ sw, sh, p, ry = 0 }) => (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[2, sh, sw]} r={0.6} m={M.black} />
      <mesh position={[1.05, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[sw - 1.4, sh - 1.4]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  )
  const x = -w / 2 + 14
  if (kind === 'laptop') return (
    <group>
      <B s={[18, 10, 22]} p={[x + 3, top + 5, 0]} m={M.metal} />
      <B s={[23, 1.4, 33]} p={[x + 7, top + 10.7, 0]} m={M.chrome} />
      <group position={[x - 4.5, top + 11.4, 0]} rotation={[0, 0, 0.18]}><Panel sw={33} sh={22} p={[0, 11, 0]} /></group>
    </group>
  )
  const arm = (z) => <><C r={1.5} h={26} p={[-w / 2 + 6, top + 13, z]} m={M.metal} /><Rod a={[-w / 2 + 6, top + 25, z]} b={[x - 1, top + 29, z]} r={1.2} m={M.metal} /></>
  if (kind === 'dual') return <group>{arm(0)}<Panel sw={54} sh={32} p={[x + 1, top + 29, -26.8]} ry={0.14} /><Panel sw={54} sh={32} p={[x + 1, top + 29, 26.8]} ry={-0.14} /></group>
  return <group>{arm(0)}<Panel sw={61} sh={36} p={[x, top + 30, 0]} /></group>
}

function Tray({ w, d, h }) {
  const M = useMats()
  const ref = useRef()
  useFrame((_, dt) => {
    const goal = useStore.getState().playKeys ? 30 : 1
    ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, goal, 6, dt)
  })
  return (
    <group ref={ref} position={[1, 0, 0]}>
      <B s={[40, 1.6, Math.min(100, d - 8)]} p={[0, h - 15.8, 0]} m={M.wood} />
      <Keyboard p={[0, h - 15, 0]} />
    </group>
  )
}

/** 61-key arranger, 95 × 36 × 10 cm. Keys face +x. */
export function Keyboard({ p, rot }) {
  const M = useMats()
  const white = 36, kw = 84 / white
  return (
    <group position={p} rotation={rot}>
      <B s={[36, 6, 95]} p={[0, 3, 0]} r={1.5} m={M.black} />
      {Array.from({ length: white }, (_, i) => <B key={i} s={[14, 1.2, kw - 0.18]} p={[9, 6.5, -42 + kw * (i + 0.5)]} r={0.15} m={M.white} cast={false} />)}
      {Array.from({ length: white - 1 }, (_, i) => [0, 1, 3, 4, 5].includes(i % 7) && <B key={i} s={[8.6, 1.4, kw * 0.58]} p={[6.3, 7.4, -42 + kw * (i + 1)]} r={0.15} m={M.black} cast={false} />)}
      <B s={[5, 0.4, 14]} p={[-10, 6.2, 0]} m={M.chrome} cast={false} />
      {[-34, -27, 27, 34].map((z) => <C key={z} r={1.4} h={1.4} p={[-10, 6.6, z]} m={M.chrome} />)}
    </group>
  )
}
