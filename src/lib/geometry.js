import { DOOR } from '../data/spec'

// Axis-aligned footprint {x0,y0,x1,y1} of an item in plan cm.
export function footprint(s, id) {
  const it = s.items[id]
  let { x, y, w, d, rot } = it
  if (id === 'chair') {
    const size = chairSize(s.slots.chair)
    w = size.w; d = size.d
    ;({ x, y } = chairPos(s))
  }
  if (id === 'foot') ({ w, d } = footSize(s))
  if (id === 'sofa' && s.mode === 'sofa') { y = y - d / 2 + d / 6; d = d / 3 }
  if (rot % 180 !== 0) [w, d] = [d, w]
  return { x0: x - w / 2, y0: y - d / 2, x1: x + w / 2, y1: y + d / 2 }
}

export const chairSize = (v) => v === 'wood' ? { w: 43, d: 46 } : v === 'stool' ? { w: 34, d: 34 } : { w: 56, d: 56 }
export const footSize = (s) => s.slots.keys === 'stand' ? { w: 95, d: 40 }
  : s.slots.foot === 'pouf' ? { w: 46, d: 46 } : s.slots.foot === 'crate' ? { w: 50, d: 36 } : { w: s.items.foot.w, d: s.items.foot.d }

// In bed mode the chair parks against the bed edge unless moved by hand.
export function chairPos(s) {
  const c = s.items.chair
  if (s.mode === 'sofa') return { x: c.x, y: c.y }
  if (s.chairBed) return s.chairBed
  const bed = s.items.sofa
  return { x: bed.x - bed.w / 2 - chairSize(s.slots.chair).w / 2, y: c.y }
}

export function isPresent(s, id) {
  if (s.hidden[id]) return false
  if (id === 'chair') return s.slots.chair !== 'none'
  if (id === 'foot') return s.slots.foot !== 'none' || s.slots.keys === 'stand'
  if (id === 'corner') return s.slots.corner !== 'none'
  if (id === 'rug') return s.slots.rug !== 'none'
  return true
}

const overlap = (a, b) => ({ x: Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y: Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) })

// Largest angle (deg) the door can open before the leaf touches furniture.
export function doorMax(s) {
  if (s.door.swing === 'out') return { angle: 90, hit: null }
  const right = s.door.hinge === 'right'
  const hx = right ? s.room.w : s.room.w - DOOR.width
  const boxes = ['wardrobe', 'foot', 'corner', 'sofa', 'chair'].filter((id) => isPresent(s, id)).map((id) => [id, footprint(s, id)])
  for (let a = 0; a <= 90; a += 0.25) {
    const t = (a * Math.PI) / 180, c = Math.cos(t), sn = Math.sin(t)
    for (let r = 4; r <= DOOR.width + 0.01; r += 0.5) {
      for (const off of [0, DOOR.thick]) {
        const x = right ? hx - r * c + off * sn : hx + r * c - off * sn
        const y = s.room.d - r * sn - off * c
        const hit = boxes.find(([, b]) => x > b.x0 + 0.05 && x < b.x1 - 0.05 && y > b.y0 + 0.05 && y < b.y1 - 0.05)
        if (hit) return { angle: Math.max(0, a - 0.25), hit: hit[0] }
      }
    }
  }
  return { angle: 90, hit: null }
}

// Longest main wardrobe (cm) that still lets the door open to 90°.
export function wardrobeClearLength(s) {
  for (let d = Math.floor(s.items.wardrobe.d); d > 80; d--) {
    const w = s.items.wardrobe
    const test = { ...s, items: { ...s.items, wardrobe: { ...w, d, y: w.y - w.d / 2 + d / 2 } } }
    if (doorMax(test).hit !== 'wardrobe') return d
  }
  return null
}

const f1 = (n) => Math.round(n * 10) / 10

export function clearances(s) {
  const bed = footprint({ ...s, mode: 'bed' }, 'sofa'), sofa = footprint({ ...s, mode: 'sofa' }, 'sofa')
  const desk = footprint(s, 'desk'), ward = footprint(s, 'wardrobe'), table = footprint(s, 'bedtable')
  return [
    ['Bed ↔ wardrobe aisle', f1(ward.x0 - bed.x1)],
    ['Bed foot ↔ front wall', f1(s.room.d - bed.y1)],
    ['Desk ↔ open bed', f1(bed.x0 - desk.x1)],
    ['Desk ↔ wardrobe', f1(ward.x0 - desk.x1)],
    ['Bedside table ↔ bed', f1(bed.x0 - table.x1)],
    ['Sofa front ↔ front wall', f1(s.room.d - sofa.y1)],
    ['Wardrobe end ↔ front wall', f1(s.room.d - ward.y1)],
  ]
}

export function checks(s) {
  const out = []
  const add = (level, title, detail, target, fix) => out.push({ level, title, detail, target, fix })
  const door = doorMax(s)
  if (door.angle < 85) {
    const len = door.hit === 'wardrobe' ? wardrobeClearLength(s) : null
    add('error', `Door stops at ${Math.round(door.angle)}°`, `The ${DOOR.width} cm leaf hits the ${door.hit}.${len ? ` A ${len} cm wardrobe (now ${s.items.wardrobe.d}) clears it, or swing the door outward.` : ''}`, door.hit, len ? { label: `Shorten to ${len} cm`, wardrobe: len } : null)
  }
  const bed = footprint({ ...s, mode: 'bed' }, 'sofa'), ward = footprint(s, 'wardrobe')
  const aisle = f1(ward.x0 - bed.x1)
  if (aisle < 60) add('info', `Aisle is ${aisle} cm with the bed open`, 'Passable sideways. Keep it empty.', 'wardrobe')
  add('info', `About ${s.items.wardrobe.w - 9} cm inside the wardrobe`, 'Sliding tracks take 8–10 cm. Use 40–42 cm hangers.', 'wardrobe')

  const ids = ['sofa', 'desk', 'bedtable', 'wardrobe', 'chair', 'foot', 'corner', 'pillar1', 'pillar2', 'pillar3'].filter((id) => isPresent(s, id))
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j]
    if (a.startsWith('pillar') && b.startsWith('pillar')) continue
    if ([a, b].includes('chair') && [a, b].includes('desk')) continue // seat tucks under the top
    const v = overlap(footprint(s, a), footprint(s, b))
    if (v.x > 0.05 && v.y > 0.05) add('warn', `${s.items[a].name} overlaps ${s.items[b].name.toLowerCase()}`, `By ${f1(Math.min(v.x, v.y))} cm in ${s.mode} mode.`, a === 'sofa' || a.startsWith('pillar') ? b : a)
  }
  for (const id of ids) {
    const b = footprint(s, id)
    if (b.x0 < -0.05 || b.y0 < -0.05 || b.x1 > s.room.w + 0.05 || b.y1 > s.room.d + 0.05) add('warn', `${s.items[id].name} goes through a wall`, 'Move it back inside.', id)
  }
  if (!['lamp', 'mushroom'].includes(s.slots.bedsideTop) && s.slots.bedsideWall !== 'sconce') add('warn', 'No reading light at the pillow', 'Add the sconce or a bedside lamp.', 'bedtable', { label: 'Add sconce', slot: ['bedsideWall', 'sconce'] })
  if (s.slots.deskLight === 'bar' && !['monitor', 'dual'].includes(s.slots.desk)) add('warn', 'Light bar has no monitor', 'It clips onto a screen.', 'desk')
  if (s.slots.keys === 'tray' && s.playKeys && s.mode === 'bed') add('warn', 'Can’t play with the bed open', 'The tray slides into the 16 cm gap.', 'desk')
  if (s.slots.keys === 'stand' && s.slots.foot !== 'none') add('info', 'X-stand replaces the foot piece', 'Only one fits there.', 'foot')
  const rank = { error: 0, warn: 1, info: 2 }
  return out.sort((a, b) => rank[a.level] - rank[b.level])
}
