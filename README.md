# MNM Map — RPG Journey Cartographer

A client-side web app for drawing simple RPG maps and recalling your campaign journey — with **zero login required**. Every map, icon, curve, shape, numbered waypoint, and memory note encodes into a single self-contained **Seed Key** (`MNM1-…`) that recreates your exact map whenever you paste it back in.

## Features

- **Live Visual Style Switching**: Switch your map's rendering aesthetic at any time without losing or redrawing a single element:
  - **Parchment & Ink** *(default)* — Warm aged vellum, iron-gall ink edges, serif cartography, wax-seal waypoints, and compass rose.
  - **Modern Vector** — Clean, crisp geometric vector canvas with modern sans typography.
  - **Tabletop Grid** — Tactile RPG graph-paper notebook with drafting-pen ink and boxed tabletop key numbers.
- **Full Drawing Toolset on an Infinite Canvas**:
  - **Fantasy RPG Icons** in six categories: Terrain, Harvesting (Mining, Woodcutting, Herbalism), NPC (12 trades), Crafting stations, Dungeon, and Quests & Foes. Select a placed icon to name it right under the icon and drag its corner handle to resize it.
  - **Numbered Journey Waypoints & Auto Trail** (`1 → 2 → 3…`) with session tags and `◀ Prev Stop` / `Next Stop ▶` playback.
  - **Location Notes & Hover Tooltips** — attach campaign memories to any icon, waypoint, shape, or route; search and jump to them from the **Journey Log**.
  - **Text Labels** (standard, region banners, italic callouts) with inline double-click editing.
  - **Lines, Bendable Bézier Curves, Freehand Smooth Sketching, Rectangles and Ellipses** with draggable control & resize handles. Hold `Ctrl` (or `Shift`) while dragging to get a perfect square or circle.
  - **Infinite Pan & Zoom** (`Space` + drag, scroll-wheel zoom, `Fit Map`, and toggleable square grid with adjustable square size and optional snap-to-grid).
- **Self-Contained Seed Keys (`MNM1-…`)**:
  - Compact LZ77-compressed + CRC32-verified URL-safe seed string.
  - Copy the seed key (or a direct `#seed=…` share link) and paste it back anytime to recreate the exact map — works 100% offline with no accounts or backend database.

## Running Locally

Zero dependencies or build steps are required (Node.js 18+):

```bash
npm run dev
```

Then open the local URL printed in the terminal (default `http://127.0.0.1:4173`).

You can also deploy the repository directly to **GitHub Pages** from the `main` branch root (`/`).

## Running Tests

```bash
npm test
```

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `V` | Select / Move / Edit handles |
| `H` or hold `Space` | Pan infinite canvas |
| `I` | RPG Icon stamp |
| `W` | Journey Waypoint (`#1, #2…`) |
| `T` | Text label |
| `L` | Straight line / road / arrow |
| `C` | Bendable Bézier curve |
| `P` | Freehand smooth sketch |
| `R` | Rectangle (hold `Ctrl` for a square) |
| `E` | Ellipse (hold `Ctrl` for a circle) |
| `Ctrl/Cmd + Z` | Undo (`Ctrl/Cmd + Shift + Z` to Redo) |
| `Ctrl/Cmd + D` | Duplicate selected element |
| `Delete` / `Backspace` | Delete selected element |
| `+` / `-` / `0` | Zoom in / Zoom out / Fit map |