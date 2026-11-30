import { useEffect, useRef, useState, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { CameraControls, Environment, Lightformer, OrthographicCamera, MapControls, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, N8AO, Bloom, ToneMapping, Vignette, SMAA } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { useStore } from '../store'
import { footprint } from '../lib/geometry'
import Room from './Room'
import Items from './Items'
import Guides from './Guides'

RectAreaLightUniformsLib.init()

// Camera presets in metres, room centred on the origin.
export const VIEWS = {
  overview: { label: 'Overview', p: [-1.15, 3.9, 4.35], t: [0.1, 0.5, -0.05], fov: 37 },
  corner: { label: 'Corner', p: [-4.0, 3.4, 3.6], t: [0.2, 0.55, -0.15], fov: 35 },
  door: { label: 'Doorway', p: [0.55, 1.62, 1.42], t: [-0.4, 0.75, -0.8], fov: 74 },
  desk: { label: 'Desk', p: [0.75, 1.55, 0.85], t: [-1.5, 0.82, -0.05], fov: 55 },
  sofa: { label: 'Sofa', p: [-0.15, 1.45, 1.42], t: [-0.1, 0.9, -1.4], fov: 60 },
  wardrobe: { label: 'Wardrobe', p: [-1.4, 1.75, 0.95], t: [1.2, 0.95, -0.25], fov: 62 },
  top: { label: 'Top plan' },
}

function CameraRig() {
  const view = useStore((s) => s.view), nonce = useStore((s) => s.viewNonce), dragging = useStore((s) => s.dragging)
  const room = useStore((s) => s.room)
  const size = useThree((s) => s.size)
  const ref = useRef()
  const first = useRef(true)
  const v = VIEWS[view] || VIEWS.overview
  const narrow = Math.max(1, 1.35 / (size.width / size.height))
  const fov = view === 'top' ? 36 : v.fov

  useEffect(() => {
    if (view === 'top' || !ref.current) return
    const k = view === 'overview' || view === 'corner' ? narrow : 1
    const p = v.p.map((c, i) => v.t[i] + (c - v.t[i]) * k)
    ref.current.setLookAt(...p, ...v.t, !first.current)
    first.current = false
  }, [view, nonce, narrow])

  if (view === 'top') {
    const zoom = Math.min(size.width / ((room.w + 110) / 100), size.height / ((room.d + 90) / 100))
    return <>
      <OrthographicCamera makeDefault position={[0, 12, 0]} rotation={[-Math.PI / 2, 0, 0]} zoom={zoom} near={0.1} far={40} />
      <MapControls makeDefault enabled={!dragging} enableRotate={false} screenSpacePanning target={[0, 0, 0]} />
    </>
  }
  return <>
    <PerspectiveCamera makeDefault fov={fov} near={0.05} far={60} />
    <CameraControls ref={(c) => { if (c && ref.current !== c) { ref.current = c; c.setLookAt(...v.p, ...v.t, false) } }} makeDefault enabled={!dragging} minDistance={0.5} maxDistance={11} maxPolarAngle={Math.PI / 2 - 0.02} smoothTime={0.35} />
  </>
}

function Lights() {
  const time = useStore((s) => s.time), win = useStore((s) => s.window), room = useStore((s) => s.room), blind = useStore((s) => s.slots.window)
  const scene = useThree((s) => s.scene)
  const sm = THREE.MathUtils.smoothstep
  const day = sm(time, 5.5, 8) * (1 - sm(time, 17.5, 19.8))
  const gold = sm(time, 15, 17.5) * (1 - sm(time, 18.5, 19.8))
  const elev = Math.max(0.18, Math.sin(Math.PI * (time - 5.5) / 14))
  const sunColor = useMemo(() => new THREE.Color('#fff1dc').lerp(new THREE.Color('#ff9a4a'), gold), [gold])
  const sky = day > 0.05 ? new THREE.Color('#cfe0ff').lerp(new THREE.Color('#ffc08a'), gold) : new THREE.Color('#5b6fb5')
  useEffect(() => { scene.environmentIntensity = 0.16 + 0.5 * day }, [day])
  const mid = (win.start + win.width / 2 - room.d / 2) / 100
  const sunZ = (time - 13) * 0.28
  return (
    <>
      <hemisphereLight args={['#dfe6ff', '#6b5440', 0.12 + 0.42 * day]} />
      <directionalLight position={day > 0.02 ? [-4.5, 0.6 + elev * 4.2, mid + sunZ] : [-4, 3.5, -1]} color={day > 0.02 ? sunColor : '#7d93d6'} intensity={day > 0.02 ? 5 * day : 0.35}
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.015} shadow-radius={4}
        shadow-camera-left={-3.2} shadow-camera-right={3.2} shadow-camera-top={3.2} shadow-camera-bottom={-3.2} shadow-camera-near={0.5} shadow-camera-far={14} />
      <rectAreaLight position={[-room.w / 200 + 0.09, (win.sill + win.height / 2) / 100, mid]} rotation={[0, -Math.PI / 2, 0]} width={win.width / 100} height={win.height / 100} color={sky} intensity={(0.4 + 4.2 * day) * (blind === 'blind' ? 0.7 : 1)} />
      {/* soft bounce fill from above */}
      <directionalLight position={[1.5, 5, 3]} intensity={0.18 + 0.3 * day} color="#fff4e6" />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.4} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 6, 1]} color="#fff3e2" />
        <Lightformer intensity={2.2} position={[-4, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[4, 2, 1]} color="#dce8ff" />
        <Lightformer intensity={0.8} position={[4, 1.5, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 3, 1]} color="#ffd9b3" />
        <Lightformer intensity={0.5} position={[0, 1, 5]} rotation={[0, Math.PI, 0]} scale={[8, 3, 1]} />
      </Environment>
    </>
  )
}

function Effects() {
  const quality = useStore((s) => s.quality), top = useStore((s) => s.view === 'top')
  return (
    <EffectComposer multisampling={0} key={`${quality}${top}`}>
      {quality && !top ? <N8AO aoRadius={0.28} distanceFalloff={0.5} intensity={2.4} quality="medium" halfRes={false} /> : <></>}
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.2} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.25} darkness={top ? 0 : 0.45} />
      <SMAA />
    </EffectComposer>
  )
}

// High-resolution still, like pressing F12 in Blender.
function Exporter() {
  const nonce = useStore((s) => s.renderNonce)
  const gl = useThree((s) => s.gl), setDpr = useThree((s) => s.setDpr)
  useEffect(() => {
    if (!nonce) return
    const before = gl.getPixelRatio()
    const sel = useStore.getState().selected
    useStore.getState().select(null)
    setDpr(Math.min(3, 3840 / gl.domElement.clientWidth))
    const t = setTimeout(() => {
      const a = document.createElement('a')
      a.download = `drishan-room-${useStore.getState().view}.png`
      a.href = gl.domElement.toDataURL('image/png')
      a.click()
      setDpr(before)
      useStore.getState().select(sel)
    }, 1400)
    return () => clearTimeout(t)
  }, [nonce])
  return null
}

// Exposes measured mesh bounds so dimensions can be verified.
function Audit() {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    window.__room = useStore
    window.__audit = (ids) => {
      const out = {}
      scene.updateMatrixWorld(true)
      scene.traverse((o) => {
        const id = o.userData.audit
        if (!id || (ids && !ids.includes(id))) return
        const box = new THREE.Box3()
        o.traverseVisible((m) => { if (m.isMesh) box.expandByObject(m, true) })
        const s = useStore.getState(), f = footprint(s, id)
        out[id] = { spec: [f.x1 - f.x0, f.y1 - f.y0], mesh: [(box.max.x - box.min.x) * 100, (box.max.z - box.min.z) * 100, box.max.y * 100], at: [box.min.x * 100 + s.room.w / 2, box.min.z * 100 + s.room.d / 2], expected: [f.x0, f.y0] }
      })
      return out
    }
  }, [scene])
  return null
}

export default function Scene() {
  const measuring = useStore((s) => s.measuring)
  const room = useStore((s) => s.room)

  const measureClick = (e) => {
    e.stopPropagation()
    if (e.delta > 4) return
    const s = useStore.getState()
    // Raycasts also hit hidden walls and shadow-only meshes, so take the first thing actually drawn.
    const drawn = (o) => { if (o.material?.colorWrite === false) return false; for (; o; o = o.parent) if (!o.visible) return false; return true }
    const point = e.intersections.find((i) => i.object.isMesh && drawn(i.object))?.point
    if (!point) return
    let x = point.x * 100 + room.w / 2, y = point.z * 100 + room.d / 2
    const h = Math.max(0, point.y * 100)
    // snap to wall and furniture corners
    const xs = [0, room.w], ys = [0, room.d]
    for (const id of Object.keys(s.items)) if (id !== 'rug') { const f = footprint(s, id); xs.push(f.x0, f.x1); ys.push(f.y0, f.y1) }
    const near = (v, l) => l.reduce((b, c) => Math.abs(c - v) < Math.abs(b - v) ? c : b, l[0])
    if (Math.abs(near(x, xs) - x) < 4) x = near(x, xs)
    if (Math.abs(near(y, ys) - y) < 4) y = near(y, ys)
    s.set({ measure: [...s.measure, { x, y, h }] })
  }

  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} gl={{ preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' }}
      onPointerMissed={(e) => { if (e.button === 0 && !useStore.getState().measuring) useStore.getState().select(null) }}
      style={{ cursor: measuring ? 'crosshair' : undefined }}>
      <color attach="background" args={['#0b0c0e']} />
      <CameraRig />
      <Lights />
      <group scale={0.01} position={[-room.w / 200, 0, -room.d / 200]}>
        <group onClick={measuring ? measureClick : undefined}>
          <Room />
          <Items />
        </group>
        <Guides />
      </group>
      <Effects />
      <Exporter />
      <Audit />
    </Canvas>
  )
}
