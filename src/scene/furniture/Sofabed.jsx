import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { B, C, Pillow, useMats } from '../prims'
import { useStore } from '../../store'

const mix = THREE.MathUtils.lerp

// Three foam panels. Sofa: two stacked as the seat, the third upright as the backrest.
export default function Sofabed({ w, d, h }) {
  const M = useMats()
  const teddy = useStore((s) => s.extras.teddy)
  const seg = d / 3, z0 = -d / 2
  const refs = [useRef(), useRef(), useRef()]
  const bedStuff = useRef(), sofaStuff = useRef()
  const t = useRef(useStore.getState().mode === 'bed' ? 1 : 0)

  useFrame((_, dt) => {
    const goal = useStore.getState().mode === 'bed' ? 1 : 0
    t.current = THREE.MathUtils.damp(t.current, goal, 4.5, Math.min(dt, 0.05))
    if (Math.abs(t.current - goal) < 0.001) t.current = goal
    const k = t.current, arc = Math.sin(Math.PI * k)
    const poses = [
      // [from y, z, rx] → [to y, z, rx]
      [[h / 2, z0 + seg / 2, 0], [h / 2, z0 + seg / 2, 0]],
      [[h * 1.5, z0 + seg / 2, 0], [h / 2, z0 + seg * 1.5, 0]],
      [[h * 2 + seg / 2, z0 + h / 2, Math.PI / 2], [h / 2, z0 + seg * 2.5, 0]],
    ]
    poses.forEach(([a, b], i) => {
      const r = refs[i].current
      r.position.set(0, mix(a[0], b[0], k) + arc * 14 * i, mix(a[1], b[1], k))
      r.rotation.x = mix(a[2], b[2], k)
    })
    bedStuff.current.visible = k > 0.85
    sofaStuff.current.visible = k < 0.15
  })

  return (
    <group>
      {refs.map((r, i) => (
        <group key={i} ref={r}>
          <B s={[w, h, seg]} r={4.5} m={M.fabric} />
          {[-h / 2 + 2.2, h / 2 - 2.2].map((y) => <B key={y} s={[w - 8, 0.5, 0.5]} p={[0, y, seg / 2]} r={0.2} m={M.c3} cast={false} />)}
        </group>
      ))}
      <group ref={sofaStuff}>
        <Pillow s={[44, 15, 42]} p={[-44, h * 2 + 22, z0 + h + 9]} rot={[1.32, 0, 0.08]} m={M.c1} />
        <Pillow s={[44, 15, 42]} p={[42, h * 2 + 22, z0 + h + 9]} rot={[1.3, 0, -0.1]} m={M.c2} />
        <Pillow s={[36, 13, 26]} p={[14, h * 2 + 14, z0 + h + 15]} rot={[1.2, 0, -0.04]} m={M.c3} />
        {[-1, 1].map((sd) => <C key={sd} r={8.5} h={seg - h - 3} p={[sd * (w / 2 - 9), h * 2 + 8.4, z0 + h + (seg - h) / 2]} rotation={[Math.PI / 2, 0, 0]} m={M.c3} />)}
        {teddy && <Teddy p={[-12, h * 2, z0 + h + 24]} />}
      </group>
      <group ref={bedStuff}>
        <Pillow s={[58, 14, 36]} p={[-36, h + 5, z0 + 24]} m={M.c3} />
        <Pillow s={[58, 14, 36]} p={[36, h + 5, z0 + 24]} m={M.c3} />
        <B s={[w - 1, 4, d * 0.6]} p={[0, h + 1.6, d / 2 - d * 0.3 - 0.5]} r={2} m={M.c2} />
        <B s={[w - 0.6, 5.2, 24]} p={[0, h + 2, d / 2 - d * 0.6 + 8]} r={2.4} m={M.c3} />
        <B s={[w - 0.4, 5.6, 30]} p={[0, h + 1.8, d / 2 - 26]} r={2.6} m={M.c1} />
        {teddy && <Teddy p={[0, h + 3, z0 + 46]} />}
      </group>
    </group>
  )
}

function Teddy({ p }) {
  const M = useMats()
  const ball = (r, pos, m = M.plush, sc) => <mesh position={pos} scale={sc} material={m} castShadow><sphereGeometry args={[r, 24, 18]} /></mesh>
  return (
    <group position={p} rotation={[0, 0.25, 0]}>
      {ball(8, [0, 8, 0], M.plush, [1, 1.1, 0.9])}
      {ball(6.5, [0, 21, 1])}
      {ball(2.6, [-5, 26.5, 0])}{ball(2.6, [5, 26.5, 0])}
      {ball(2.8, [0, 19.5, 6.4], M.c3)}
      {ball(0.8, [0, 20.6, 9], M.black)}{ball(0.7, [-2.4, 23, 6.6], M.black)}{ball(0.7, [2.4, 23, 6.6], M.black)}
      {ball(3.4, [-7, 3.4, 7], M.plush, [1, 1, 1.5])}{ball(3.4, [7, 3.4, 7], M.plush, [1, 1, 1.5])}
      {ball(2.8, [-8.5, 11, 3], M.plush, [1, 1.8, 1])}{ball(2.8, [8.5, 11, 3], M.plush, [1, 1.8, 1])}
    </group>
  )
}
