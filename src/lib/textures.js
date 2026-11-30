import * as THREE from 'three'

// Procedural textures drawn on canvas. UVs across the app are in metres.
const cache = new Map()
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key) }

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

function tex(w, h, draw, { srgb = true, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

function grain(g, x, y, w, h, base, dark, n) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  g.fillStyle = base; g.fillRect(x, y, w, h)
  for (let i = 0; i < n; i++) {
    g.strokeStyle = dark; g.globalAlpha = 0.05 + rnd() * 0.28; g.lineWidth = 0.5 + rnd() * 2.2
    const yy = y + rnd() * h, amp = rnd() * 7, f = 0.004 + rnd() * 0.012, ph = rnd() * 9
    g.beginPath()
    for (let px = x; px <= x + w + 8; px += 8) g.lineTo(px, yy + Math.sin(px * f + ph) * amp)
    g.stroke()
  }
  g.restore()
}

export const veneer = ([base, dark]) => memo('v' + base, () => tex(1024, 512, (g, w, h) => grain(g, 0, 0, w, h, base, dark, 260), { repeat: [0.9, 1.8] }))

export const planks = (base, dark) => memo('p' + base, () => tex(1024, 1024, (g, w, h) => {
  const ph = h / 12
  for (let r = 0; r < 12; r++) {
    let x = -rnd() * 400
    while (x < w) {
      const len = 300 + rnd() * 450
      for (const off of [0, w]) {
        grain(g, x + off, r * ph, len, ph, base, dark, 26)
        g.globalAlpha = rnd() * 0.16; g.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; g.fillRect(x + off, r * ph, len, ph)
        g.globalAlpha = 0.55; g.fillStyle = '#1a0f08'; g.fillRect(x + off, r * ph, 2, ph); g.fillRect(x + off, r * ph, len, 1.5)
        g.globalAlpha = 1
      }
      x += len
    }
  }
}, { repeat: [1 / 1.8, 1 / 1.8] }))

export const tiles = () => memo('tile', () => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#d6cfbf'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) { g.globalAlpha = rnd() * 0.07; g.fillStyle = rnd() > 0.5 ? '#fffaf0' : '#9d907a'; const r = rnd() * 14; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill() }
  g.globalAlpha = 0.6; g.fillStyle = '#a39a88'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h)
}, { repeat: [1 / 0.6, 1 / 0.6] }))

// Grey height noise, used as bump map (fabric weave and plaster).
export const weave = () => memo('weave', () => tex(256, 256, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const v = ((x + y) / 4) % 2 ? 170 : 90, j = rnd() * 70 - 35
    g.fillStyle = `rgb(${v + j},${v + j},${v + j})`; g.fillRect(x, y, 4, 4)
  }
}, { srgb: false, repeat: [8, 8] }))

export const plaster = () => memo('plaster', () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 14000; i++) { const v = rnd() * 255; g.fillStyle = `rgba(${v},${v},${v},0.12)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, 7); g.fill() }
}, { srgb: false, repeat: [1.2, 1.2] }))

export const rugTex = (kind) => memo('rug' + kind, () => tex(850, 600, (g, w, h) => {
  const base = { oat: '#cdbfa3', lines: '#e8dfcc', checker: '#d9c3a0' }[kind] || '#cdbfa3'
  g.fillStyle = base; g.fillRect(0, 0, w, h)
  if (kind === 'checker') { g.fillStyle = '#a9532f'; for (let x = 0; x < 10; x++) for (let y = 0; y < 7; y++) if ((x + y) % 2) g.fillRect(x * 85, y * 85.7, 85, 85.7) }
  if (kind === 'lines') { g.strokeStyle = '#3c3832'; g.lineWidth = 7; for (let x = -h; x < w + h; x += 140) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke() } }
  if (kind === 'oat') { g.strokeStyle = '#8c7b5e'; g.lineWidth = 6; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2; g.strokeRect(52, 52, w - 104, h - 104) }
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(60,40,20,.12)'; g.fillRect(rnd() * w, rnd() * h, 5, 2) }
}))

export const screen = () => memo('screen', () => tex(960, 540, (g, w, h) => {
  g.fillStyle = '#0f1011'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#17181b'; g.fillRect(0, 0, 210, h)
  g.fillStyle = '#5e6ad2'; g.fillRect(24, 24, 28, 28)
  for (let i = 0; i < 11; i++) { g.fillStyle = '#4a4d55'; g.fillRect(24, 90 + i * 34, 70 + rnd() * 90, 9) }
  for (let i = 0; i < 13; i++) { const y = 70 + i * 34; g.fillStyle = ['#f2c94c', '#5e6ad2', '#4cb782', '#eb5757'][i % 4]; g.beginPath(); g.arc(250, y, 7, 0, 7); g.fill(); g.fillStyle = '#c9ccd4'; g.fillRect(274, y - 5, 140 + rnd() * 360, 10); g.fillStyle = '#4a4d55'; g.fillRect(870, y - 5, 60, 10) }
}))

export const outside = (time) => {
  const bucket = Math.round(time * 2) / 2
  return memo('sky' + bucket, () => tex(1024, 640, (g, w, h) => {
    const night = bucket >= 19 || bucket < 6, gold = bucket >= 16.5 && bucket < 19
    const stops = night ? ['#070b18', '#1a2140', '#33304a'] : gold ? ['#6d86b8', '#f0a668', '#ffd9a0'] : ['#8fbce8', '#cfe4f5', '#f6f6ee']
    const gr = g.createLinearGradient(0, 0, 0, h)
    stops.forEach((c, i) => gr.addColorStop(i / 2, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) { const x = rnd() * w, y = h * 0.62 + rnd() * h * 0.45; g.fillStyle = night ? '#080c10' : gold ? `rgba(70,${70 + rnd() * 40},35,.8)` : `rgba(${60 + rnd() * 50},${110 + rnd() * 60},60,.75)`; g.beginPath(); g.arc(x, y, 12 + rnd() * 34, 0, 7); g.fill() }
    if (night) for (let i = 0; i < 90; i++) { g.fillStyle = rnd() > 0.3 ? '#ffc877' : '#b9d4ff'; g.fillRect(rnd() * w, h * 0.55 + rnd() * h * 0.4, 5, 7) }
  }))
}
