// Primitives. Everything inside the room is modelled in centimetres.
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useStore } from '../store'
import { THEMES } from '../data/catalog'
import * as T from '../lib/textures'

const geo = new Map()

// Cubic UV projection in metres, with grain running along the longer side of each face.
function boxUV(g, s) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
    const axis = a.indexOf(Math.max(...a))
    let [u, v] = [0, 1, 2].filter((k) => k !== axis)
    if (s[v] > s[u]) [u, v] = [v, u]
    const c = [p.getX(i), p.getY(i), p.getZ(i)]
    uv.setXY(i, c[u] / 100, c[v] / 100)
  }
}

function boxGeo(s, r) {
  const key = s.join(',') + ':' + r
  if (!geo.has(key)) {
    const rr = Math.max(0, Math.min(r, Math.min(...s) / 2 - 0.01))
    const g = rr > 0 ? new RoundedBoxGeometry(s[0], s[1], s[2], r > 2 ? 5 : 2, rr) : new THREE.BoxGeometry(...s)
    boxUV(g, s)
    geo.set(key, g)
  }
  return geo.get(key)
}

/** Box: s = [width, height, depth], p = centre. */
export function B({ s, p = [0, 0, 0], r = 0.4, m, cast = true, ...rest }) {
  return <mesh geometry={boxGeo(s, r)} position={p} material={m} castShadow={cast} receiveShadow {...rest} />
}

/** Cylinder: r = radius or [top, bottom], h = height. */
export function C({ r, h, p = [0, 0, 0], m, seg = 40, open = false, cast = true, ...rest }) {
  const [a, b] = Array.isArray(r) ? r : [r, r]
  return (
    <mesh position={p} material={m} castShadow={cast} receiveShadow {...rest}>
      <cylinderGeometry args={[a, b, h, seg, 1, open]} />
    </mesh>
  )
}

/** Thin rod between two points. */
export function Rod({ a, b, r = 0.8, m }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A)
    return { len: D.length(), pos: A.addScaledVector(D, 0.5).toArray(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()) }
  }, [a.join(), b.join()])
  return <mesh position={pos} quaternion={quat} material={m} castShadow><cylinderGeometry args={[r, r, len, 12]} /></mesh>
}

/** Soft pillow that pinches at the seams. */
export function Pillow({ s, p, m, rot }) {
  const g = useMemo(() => {
    const geom = new THREE.BoxGeometry(s[0], s[1], s[2], 24, 8, 24)
    const q = geom.attributes.position
    for (let i = 0; i < q.count; i++) {
      const u = q.getX(i) / (s[0] / 2), v = q.getZ(i) / (s[2] / 2)
      const puff = 0.12 + 0.88 * Math.pow(Math.max(0, (1 - u ** 4) * (1 - v ** 4)), 0.5)
      q.setXYZ(i, q.getX(i) * (1 - 0.07 * v * v), q.getY(i) * puff, q.getZ(i) * (1 - 0.07 * u * u))
    }
    geom.computeVertexNormals()
    return geom
  }, [s.join()])
  return <mesh geometry={g} position={p} rotation={rot} material={m} castShadow receiveShadow />
}

const std = (o) => new THREE.MeshStandardMaterial(o)
const matCache = new Map()

export function useMats() {
  const id = useStore((s) => s.theme)
  return useMemo(() => {
    if (!matCache.has(id)) {
      const t = THEMES[id] || THEMES.walnut
      const weave = T.weave(), plaster = T.plaster()
      const cloth = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.95, bumpMap: weave, bumpScale: 1.2, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.4) })
      matCache.set(id, {
        t,
        wood: std({ map: T.veneer(t.wood), roughness: 0.48 }),
        front: id === 'japandi' ? std({ map: T.veneer(t.wood), roughness: 0.55 }) : std({ color: t.front, roughness: 0.6, bumpMap: plaster, bumpScale: 0.15 }),
        wall: std({ color: t.wall, roughness: 0.94, bumpMap: plaster, bumpScale: 0.6 }),
        feature: std({ color: t.feature, roughness: 0.94, bumpMap: plaster, bumpScale: 1 }),
        fabric: cloth(t.fabric),
        c1: cloth(t.cushion[0]), c2: cloth(t.cushion[1]), c3: cloth(t.cushion[2]),
        curtain: new THREE.MeshPhysicalMaterial({ color: t.curtain, roughness: 1, bumpMap: weave, bumpScale: 0.8, side: THREE.DoubleSide }),
        sheer: std({ color: '#f7f3ea', transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }),
        metal: std({ color: t.metal, roughness: 0.4, metalness: 0.7 }),
        brass: std({ color: '#b8924f', roughness: 0.3, metalness: 1 }),
        chrome: std({ color: '#d5d7da', roughness: 0.2, metalness: 1 }),
        black: std({ color: '#141416', roughness: 0.45 }),
        white: std({ color: '#efece6', roughness: 0.5 }),
        ceramic: std({ color: '#d9cfc0', roughness: 0.3 }),
        terracotta: std({ color: '#a9603f', roughness: 0.85 }),
        soil: std({ color: '#2b1d13', roughness: 1 }),
        leaf: std({ color: '#35603a', roughness: 0.55, side: THREE.DoubleSide }),
        leaf2: std({ color: '#5d7c45', roughness: 0.6, side: THREE.DoubleSide }),
        paper: std({ color: '#f3eee2', roughness: 0.9 }),
        plush: cloth('#b08a5e'),
        skirting: std({ color: '#7d6c58', roughness: 0.6 }),
        cap: std({ color: '#2a2b2f', roughness: 0.9 }),
      })
    }
    return matCache.get(id)
  }, [id])
}

/** Lamp strength 0..1 from the clock, scaled by the user's dimmer. */
export function useLamp() {
  const time = useStore((s) => s.time), lamps = useStore((s) => s.lamps)
  const dusk = THREE.MathUtils.smoothstep(time, 15.5, 19.5), dawn = 1 - THREE.MathUtils.smoothstep(time, 6, 8)
  return lamps * (0.12 + 0.88 * Math.max(dusk, dawn))
}

/** Emissive surface that blooms. */
export function Glow({ color = '#ffc48a', k = 3 }) {
  const col = useMemo(() => new THREE.Color(color).multiplyScalar(k), [color, k])
  return <meshBasicMaterial color={col} toneMapped={false} side={THREE.DoubleSide} />
}
