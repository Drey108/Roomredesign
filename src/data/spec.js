// All lengths in cm. Plan coordinates: x = from the LEFT (window) wall, y = from the BACK wall.
// Traced from Frame 1.jpg: 4 px = 1 cm, wall outline px x 204→1524, y 132→1324.
export const ROOM = { w: 330, d: 298, h: 290 }
export const PLAN_IMAGE = { src: '/plan.jpg', w: 1748 / 4, h: 1456 / 4, x: -204 / 4, y: -132 / 4 }
export const DOOR = { width: 82.5, height: 210, thick: 3.5 }
export const WINDOW = { start: 55, width: 180, sill: 90, height: 125 } // estimate from photo

const at = (left, top, w, d, h) => ({ x: left + w / 2, y: top + d / 2, w, d, h, rot: 0 })

// source: 'plan' = footprint on the drawing, 'add' = suggested piece
export const ITEMS = {
  sofa:     { name: 'Sofa-cum-bed', source: 'plan', ...at(77, 7, 152, 190, 18), movable: true, rotatable: false },
  desk:     { name: 'Desk', source: 'plan', ...at(3, 96, 58, 109, 75), movable: true, rotatable: true },
  bedtable: { name: 'Bedside table', source: 'plan', ...at(8, 2, 52, 46, 50), movable: true, rotatable: true },
  wardrobe: { name: 'Wardrobe', source: 'plan', ...at(270, 49, 60, 160, 240), movable: true, rotatable: false, anchorX: 'right' },
  niche:    { name: 'Wardrobe niche', source: 'plan', ...at(274, 0, 40, 49, 240), movable: false, anchorX: 'right' },
  pillar1:  { name: 'Pillar 1', source: 'plan', ...at(314, 0, 16, 49, 290), structural: true, anchorX: 'right' },
  pillar2:  { name: 'Wall pier (back-left)', source: 'plan', ...at(0, 0, 6, 48, 290), structural: true },
  pillar3:  { name: 'Wall pier (front-left)', source: 'plan', ...at(0, 248, 5.5, 50, 290), structural: true, anchorY: 'front' },
  chair:    { name: 'Desk chair', source: 'add', x: 88, y: 150, w: 56, d: 56, h: 88, rot: 0, movable: true, rotatable: true },
  foot:     { name: 'Foot-of-bed piece', source: 'add', ...at(105, 262, 90, 36, 45), movable: true, rotatable: true, anchorY: 'front' },
  corner:   { name: 'Front-left corner', source: 'add', x: 31, y: 252, w: 46, d: 46, h: 120, rot: 0, movable: true, rotatable: true, anchorY: 'front' },
  rug:      { name: 'Rug', source: 'add', x: 153, y: 138, w: 170, d: 120, h: 1, rot: 0, movable: true, rotatable: true, flat: true },
}
