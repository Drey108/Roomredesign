# Drishan's Room

A to-scale 3D planner for the room, built with React and Three.js. Fold the sofa-cum-bed, swap furniture and lights, move things around, and check what fits before buying anything.

![Overview of the room](docs/preview.jpg)

## Setup

You need:

- [Node.js](https://nodejs.org) **20.19 or newer in the 20.x line, or 22.12 and newer** (the LTS download is fine). Check with `node -v`.
- [Git](https://git-scm.com/downloads)
- A recent Chrome, Edge or Firefox with hardware acceleration on

Then:

```bash
git clone https://github.com/Drey108/Roomredesign.git
cd Roomredesign
npm install
npm run dev
```

Open **http://localhost:5199**. If that port is busy, the terminal prints the address to use instead. Stop the server with `Ctrl + C`.

No account, API key or `.env` file is needed.

To make a production build:

```bash
npm run build     # output goes to dist/
npm run preview   # serves that build locally
```

## Using it

| Do this | How |
|---|---|
| Look around | Drag to orbit, scroll to zoom, right-drag to pan |
| Select something | Click it, or pick it in the left sidebar |
| Move it | Drag it (snaps to walls and furniture), or arrow keys for 1 cm, `Shift` + arrows for 10 cm |
| Rotate / hide | `R` / `H` (not every item can be rotated) |
| Swap an item | "Swap items" in the sidebar, or the right panel |
| Sofa ↔ bed | `B` |
| Camera views | `1` to `7` (overview, corner, doorway, desk, sofa, wardrobe, top plan) |
| Show dimensions | `D` |
| Measure between two points | `M`, then click twice. Corners snap. `Esc` exits |
| Search every command | `Ctrl + K` (`Cmd + K` on Mac) |
| Save a high-resolution image | **Render** button |

Swappable spots include the bedside tabletop (vinyl player, reading lamp, mushroom lamp, speaker, plant), the wall above the sofa, desk setup and light, keyboard, chair, window dressing, foot-of-bed piece, corner, rug, wardrobe fronts and ceiling. There are also four palettes, three floors and a time-of-day slider.

Changes save in your browser. **Reset whole room** (bottom of the right panel) restores the defaults.

![Sofa unfolded into a bed](docs/bed.jpg)

## Measurements

All values are in cm. The floor plan was traced at 4 px = 1 cm.

| Item | Size | Source |
|---|---|---|
| Room | 330 × 298 | Scaled from the drawing (not labelled) |
| Sofa-cum-bed | 152 × 63.33 folded, 152 × 190 open | Drawing |
| Desk | 58 × 109 | Drawing |
| Bedside table | 52 × 46 | Drawing |
| Wardrobe (sliding) | 160 long × 60 deep | Updated after the drawing |
| Wardrobe shelf niche | 40 × 49 | Drawing |
| Pillar 1 | 16 × 49 | Drawing |
| Room door | 82.5 wide | Label on the drawing |

With those numbers: 41 cm between the open bed and the wardrobe, 16 cm between the desk and the open bed, and 101 cm at the foot of the bed.

### Check these with a tape measure

- **Room width and depth.** They are not written on the drawing.
- **All heights**, including the 290 cm ceiling. These are assumptions.
- **Window** (180 wide × 125 high, 90 cm sill). Estimated from a photo.
- **Door hinge side.** The drawing puts it in the corner. Its arc is drawn at half scale.
- **The rest of the drawing.** The wardrobe size on it was out of date. In the "Overlay your plan" view the old wardrobe still appears.
- **Shelf niche depth.** It sits 4 cm behind the 60 cm wardrobe front. Set its width to 44 if it should be flush.

Most of these can be edited in the app. To change the defaults, edit `src/data/spec.js`.

## Project layout

```
public/            floor plan and posters
src/
  data/spec.js     measurements and default positions
  data/catalog.js  swappable items, palettes, floors
  lib/geometry.js  clearances, door swing and fit checks
  lib/textures.js  procedural textures
  scene/           room, lighting, camera, furniture
  ui/              sidebar, inspector, command menu
  store.js         app state, saved to localStorage
```

Coordinates: `x` is the distance from the window wall, `y` is the distance from the sofa wall.

To replace a poster, overwrite `frank.jpg`, `weeknd.jpg` or `tyler.jpg` in `public/posters/`. A 4:5 image fits best.

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` or `npm run dev` fails on the Node version | Update Node (see Setup) |
| Slow or choppy | Turn off "Ambient occlusion + reflections" at the bottom of the right panel |
| Black or blank 3D view | Turn on hardware acceleration in the browser, then reload |
| Room looks wrong after pulling changes | Click "Reset whole room" |
