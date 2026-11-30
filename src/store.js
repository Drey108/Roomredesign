import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ITEMS, ROOM, WINDOW } from './data/spec'
import { DEFAULT_SLOTS } from './data/catalog'

const initial = () => ({
  room: { ...ROOM },
  items: structuredClone(ITEMS),
  slots: { ...DEFAULT_SLOTS },
  extras: { teddy: true, headphones: true, mug: true, speakers: false, hooks: true, led: true },
  hidden: {},
  chairBed: null,
  mode: 'sofa',
  theme: 'walnut',
  floor: 'tile',
  time: 17.25,
  lamps: 1,
  ledColor: '#ffa65c',
  window: { ...WINDOW },
  door: { hinge: 'right', swing: 'in', open: 35 },
  wardrobeOpen: 0,
  playKeys: false,
  spin: true,
  dims: false,
  overlay: 0,
  quality: true,
})

export const useStore = create(persist((set) => ({
  ...initial(),
  selected: null, view: 'overview', viewNonce: 0, dragging: false, measuring: false, measure: [], cmd: false, renderNonce: 0,

  set: (patch) => set(patch),
  select: (selected) => set({ selected }),
  setView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1 })),
  setSlot: (k, v) => set((s) => ({ slots: { ...s.slots, [k]: v }, ...(k === 'foot' && v !== 'none' && s.slots.keys === 'stand' ? { slots: { ...s.slots, foot: v, keys: 'tray' } } : {}) })),
  setItem: (id, patch) => set((s) => {
    if (id === 'chair' && s.mode === 'bed' && ('x' in patch || 'y' in patch)) {
      const bed = s.items.sofa
      const cur = s.chairBed || { x: bed.x - bed.w / 2 - 28, y: s.items.chair.y }
      return { chairBed: { ...cur, ...patch } }
    }
    return { items: { ...s.items, [id]: { ...s.items[id], ...patch } } }
  }),
  // Wardrobe keeps its back end fixed when resized.
  resize: (id, key, val) => set((s) => {
    const it = s.items[id]
    const next = { ...it, [key]: val }
    if (key === 'w') next.x = it.anchorX === 'right' ? it.x + (it.w - val) / 2 : it.x - (it.w - val) / 2
    if (key === 'd') next.y = it.y - (it.d - val) / 2
    return { items: { ...s.items, [id]: next } }
  }),
  setRoom: (key, val) => set((s) => {
    const delta = val - s.room[key]
    const items = Object.fromEntries(Object.entries(s.items).map(([id, it]) => {
      if (key === 'w' && it.anchorX === 'right') return [id, { ...it, x: it.x + delta }]
      if (key === 'd' && it.anchorY === 'front') return [id, { ...it, y: it.y + delta }]
      return [id, it]
    }))
    return { room: { ...s.room, [key]: val }, items }
  }),
  toggleHidden: (id) => set((s) => ({ hidden: { ...s.hidden, [id]: !s.hidden[id] } })),
  resetItem: (id) => set((s) => ({ items: { ...s.items, [id]: structuredClone(ITEMS[id]) }, ...(id === 'chair' ? { chairBed: null } : {}) })),
  reset: () => set({ ...initial(), selected: null, measure: [] }),
}), {
  name: 'drishan-room-v1',
  version: 2,
  // v1: wardrobe corrected to 160 × 60. v2: doors are sliding. Other saved choices are kept.
  migrate: (s, from) => ({
    ...s,
    items: from < 1 ? { ...s.items, wardrobe: { ...ITEMS.wardrobe, x: ITEMS.wardrobe.x + (s.room.w - ROOM.w) } } : s.items,
    slots: s.slots.wardrobe === 'hinged' ? { ...s.slots, wardrobe: 'sliding' } : s.slots,
  }),
  partialize: (s) => Object.fromEntries(Object.keys(initial()).map((k) => [k, s[k]])),
}))
