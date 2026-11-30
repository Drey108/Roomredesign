// Swappable spots. size = W × D × H cm of the modelled asset.
const o = (id, label, size, why) => ({ id, label, size, why })
const none = o('none', 'Nothing', '', 'Leave it empty.')

export const SLOTS = {
  bedsideTop: { label: 'Bedside tabletop', item: 'bedtable', options: [
    o('vinyl', 'Vinyl player', '36 × 37 × 11', 'Compact turntable, fits the 52 × 46 top. Click the toggle to spin it.'),
    o('lamp', 'Reading lamp', 'ø20 × 46', 'Warm 2700K dome lamp for reading in bed.'),
    o('mushroom', 'Mushroom lamp', 'ø28 × 34', 'Soft ambient glow, no glare.'),
    o('speaker', 'Speaker + books', '36 × 18 × 22', 'Bluetooth speaker and a short book stack.'),
    o('plant', 'Plant + tray', 'ø20 × 34', 'A little green, plus a tray for phone and keys.'),
    none ] },
  bedsideWall: { label: 'Wall above bedside', item: 'bedtable', options: [
    o('sconce', 'Swing-arm sconce', '12 × 28', 'Reading light that frees the whole tabletop.'),
    o('shelf', 'Floating shelf', '44 × 14', 'Phone, glasses and a photo.'),
    none ] },
  sofaWall: { label: 'Wall above sofa', item: 'sofa', options: [
    o('posters', 'Three framed posters', '3 × 42 × 52', 'Frank Ocean, The Weeknd, Tyler. Slim black frames, 5 cm apart.'),
    o('keys', 'Keyboard wall cradle', '95 × 14', 'Shows off the 61-key and keeps it off the bed.'),
    o('ledge', 'Picture ledge', '130 × 10', 'Rotate records and prints.'),
    none ] },
  desk: { label: 'Desk setup', item: 'desk', options: [
    o('monitor', '27″ monitor', '61 × 36', 'On an arm, so the desktop stays clear.'),
    o('dual', 'Dual 24″', '2 × 54 × 32', 'Spans 108 of the 109 cm desk. Very tight.'),
    o('laptop', 'Laptop on stand', '34 × 24', 'What you have now, raised to eye height.'),
    none ] },
  deskLight: { label: 'Desk light', item: 'desk', options: [
    o('architect', 'Architect lamp', 'arm 45', 'Aim it where you work.'),
    o('bar', 'Monitor light bar', '45 × 9', 'Lights the desk with zero footprint. Needs a monitor.'),
    o('dome', 'Dome lamp', 'ø18 × 34', 'Small and warm.'),
    none ] },
  keys: { label: 'Keyboard (61-key)', item: 'desk', options: [
    o('tray', 'Pull-out desk tray', '95 × 37', 'Keys at about 67 cm, a normal playing height. Uses no floor, but knee room under it is tight.'),
    o('stand', 'X-stand', '95 × 40 × 72', 'Free-standing; replaces the foot-of-bed spot.'),
    none ] },
  chair: { label: 'Chair', item: 'chair', options: [
    o('task', 'Armless task chair', 'ø56 × 88', 'No arms, so it parks under the desk when the bed is open.'),
    o('wood', 'Wooden chair', '43 × 46 × 82', 'Smaller footprint, warmer look, less support.'),
    o('stool', 'Round stool', 'ø34 × 46', 'Disappears completely under the desk.'),
    none ] },
  window: { label: 'Window dressing', options: [
    o('sheer', 'Sheer + linen drapes', '', 'Diffuses glare behind the monitor.'),
    o('blind', 'Roller blind', '', 'Flat and tidy, takes no depth over the desk.'),
    none ] },
  foot: { label: 'Foot-of-bed piece', item: 'foot', options: [
    o('bench', 'Storage bench', '90 × 36 × 45', 'Swallows pillows and blanket in sofa mode. Shoes underneath.'),
    o('pouf', 'Pouf', 'ø46 × 40', 'Extra seat that moves anywhere.'),
    o('crate', 'Record crate', '50 × 36 × 48', 'Holds about 60 LPs next to the turntable.'),
    none ] },
  corner: { label: 'Front-left corner', item: 'corner', options: [
    o('monstera', 'Monstera', 'ø46 × 120', 'Soft shape against all the straight lines.'),
    o('snake', 'Snake plant', 'ø32 × 90', 'Survives neglect.'),
    o('floorlamp', 'Floor lamp', 'ø34 × 155', 'Warm corner light.'),
    o('guitar', 'Guitar on stand', '38 × 30 × 105', 'For the second instrument.'),
    none ] },
  rug: { label: 'Rug', item: 'rug', options: [
    o('oat', 'Oatmeal flatweave', '170 × 120', 'Low pile, so the foam bed lies flat and casters roll.'),
    o('lines', 'Berber lines', '170 × 120', 'Cream with charcoal diamonds.'),
    o('checker', 'Rust checker', '170 × 120', 'Picks up the poster oranges.'),
    none ] },
  wardrobe: { label: 'Wardrobe doors', item: 'wardrobe', options: [
    o('sliding', 'Sliding, with mirror', '3 panels', 'No swing into the 45 cm aisle. The mirror makes the room read wider.'),
    o('fluted', 'Sliding, fluted', '3 panels', 'Reeded fronts catch the light.'),
    ] },
  niche: { label: 'Wardrobe niche', item: 'niche', options: [
    o('books', 'Lit open shelves', '40 × 49', 'Reachable from the sofa; second bedside.'),
    o('closed', 'Closed cabinet', '40 × 49', 'Hide the clutter.'),
    ] },
  ceiling: { label: 'Ceiling', options: [
    o('fan', 'Ceiling fan', 'ø120', 'Matte three-blade fan.'),
    o('pendant', 'Paper pendant', 'ø45', 'Big soft light.'),
    o('flush', 'Flush disc', 'ø40', 'Quiet and flat.'),
    none ] },
}

export const DEFAULT_SLOTS = {
  bedsideTop: 'vinyl', bedsideWall: 'sconce', sofaWall: 'posters', desk: 'monitor', deskLight: 'architect',
  keys: 'tray', chair: 'task', window: 'sheer', foot: 'bench', corner: 'monstera', rug: 'oat',
  wardrobe: 'sliding', niche: 'books', ceiling: 'fan',
}

export const EXTRAS = { teddy: 'Teddy on sofa', headphones: 'Headphones', mug: 'Mug + notebook', speakers: 'Desk speakers', hooks: 'Backpack hooks', led: 'LED strips' }

export const THEMES = {
  walnut:   { label: 'Walnut & Oat',  wall: '#e9e3d8', feature: '#ded3c0', wood: ['#6b4a33', '#35220f'], front: '#d8cfbd', fabric: '#bdb09a', cushion: ['#a4552f', '#59633f', '#e4d9c3'], metal: '#232220', curtain: '#d9cdb6' },
  japandi:  { label: 'Japandi Oak',   wall: '#ece7de', feature: '#cfd2c2', wood: ['#c39b6c', '#8d6a43'], front: '#c9a577', fabric: '#d5cdbd', cushion: ['#7f8b6a', '#c0895f', '#eee6d6'], metal: '#2b2a27', curtain: '#e6ddcb' },
  midnight: { label: 'Midnight',      wall: '#c9c5bf', feature: '#2c3646', wood: ['#4a3022', '#1d120b'], front: '#353b47', fabric: '#4a4c54', cushion: ['#c8772f', '#8b3f35', '#c9c0ae'], metal: '#151517', curtain: '#6a6f7c' },
  terra:    { label: 'Terracotta',    wall: '#efe4d6', feature: '#bd7451', wood: ['#a8754a', '#6b4526'], front: '#e5d8c4', fabric: '#d9c7ac', cushion: ['#b4532e', '#d99a3c', '#52634d'], metal: '#33281f', curtain: '#ead9c2' },
}

export const FLOORS = { tile: 'Ivory tile (existing)', oak: 'Oak planks', walnut: 'Walnut planks' }
