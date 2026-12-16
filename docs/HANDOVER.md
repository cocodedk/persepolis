# Handover — Persepolis visual fixes

## Current state (2026-12-16)

Branch `stylex-vite-plaster`, pushed; PR https://github.com/cocodedk/persepolis/pull/1.
Dev server: `npm start` / `npm run dev` → Vite at `http://127.0.0.1:4173/`.
Tests: `npm test` → 26 pass, 0 fail. `npm run validate:stairs` passes.

## Next session — start here

1. **Done 2026-12-16:** the 13 former false doorways now open into rooms (Babak: "let
   the area become accessible"): the blocks behind them are four-wall `addHollowBlock`s,
   and the Hadish corner towers moved to the apartments' outer corners. All 54 doorways
   and 20 flights are walked by `tests/walkable.test.mjs` (about 1 s).
2. **oc-review of `0650bae..6664857` was still running** when the session stopped
   (deepseek-v4.1-flash#max). If its log `/tmp/oc-review-0650bae..6664857.*.log` is gone,
   rerun: `scripts/blast.sh 0650bae > radius.txt`, then
   `oc-review 0650bae..HEAD --brief <brief> --radius radius.txt` (brief: walk-mode
   files, decided points below). Fix real findings in their own commit; re-review that
   commit only with `--previous`.
3. **Not proved:** WebMCP registration of `set_mode` / `walk` (headless Chrome has no
   `document.modelContext`, so `registeredTools` is empty) and mouse look (pointer lock
   needs a real click). The tool handlers are proved through `window.persepolis.tools`.
4. **Ask the reviewer flagged before:** `oc-review` warned of a key-shaped string in
   `research/sources/iranica-persepolis.html` (blob `b5bfa779b704`) in git history;
   check whether it is a real secret before anything else touches history.
5. `src/main.js` is 218 lines (was 223 before walk mode), still over the 200-line rule.

## Review of every object against Iranica (`0b3b2f5`…`88cf002`)

Babak: "we have to faithfully stick to one narrative" — Encyclopaedia Iranica (Shahbazi),
`research/sources/iranica-persepolis.txt`. Every building, the terrace and the setting were
checked against it; what changed and which sizes are estimates is listed in the PR body's
"Sourced vs estimated". Still open there: whether hall sizes are inside or centre-line
measures (Gate, Hundred Columns), the Tachara's height above the Apadana, the 26 m well
(Iranica gives no place for it), and the Tachara's sixth (north-west) doorway.

## Object inventory (2026-12-16): each object, its check, and the result

Checked against Encyclopaedia Iranica (Shahbazi), `research/sources/iranica-persepolis.txt`.

- **Terrace platform:** 300 × 455 m, retaining walls 12 m on the north and west with stepped crenellations. Kept.
- **Great Stairway:** a double-reversed stair at the north-west corner. Kept.
- **Original south stair and foundation block:** about 14 m, blocked; the block is 7.20 × 2.50 m. Changed earlier this session.
- **Fortification:**
  - Mud-brick, a 7 m curtain with towers, a passage and spearhead slots, running along the top of the Royal Hill. Changed.
  - The hill line now dams the moat at the corners. Changed.
  - Open: whether the towers are 5 m tall or 5 m above the wall.
  - Open: the "triple wall" seen from the south.
- **Eastern street:** 320 m long, drawn 7 m wide instead of Iranica's 7.5–10 m because the Treasury leaves no more room. Added.
- **Northeast Fortification chambers:** two rooms holding tablet heaps. Added.
- **Moat and well:**
  - The moat runs behind the eastern wall. Kept.
  - The 26 m well: Iranica gives no place for it. Open.
- **Gate, Apadana, Tripylon, Hundred Columns, Tachara, Hadish, Palace H, Treasury, Harem, Unfinished Gate, tombs:** the review of every building against its Iranica entry is listed in the PR. Changed where it differed.
  - The tombs: Artaxerxes III's overlooks the Hundred Columns and Artaxerxes II's the south-east corner. Kept.
- **Interiors:**
  - **Thrones:** a throne set and its guards in the Apadana and the Hundred Columns. Added.
  - **Treasury and archive:** tablets in the Treasury and the archive chambers. Added.
  - **Rugs:** in the Tachara, Hadish, Tripylon, Harem hall and Palace H. Added; estimated.
  - **Gate:** benches and the usher's stand. Kept.
  - **Apadana south range:** Iranica's "storage and guardrooms on the south" now hold storage jars, and guardroom benches with a spear rack (`src/scene/interior/rooms.js`). Added; floors checked at 15.0 m, walked into.
  - **Still empty:** the other buildings' small side rooms, for which Iranica names no contents. Open.
- **People:**
  - **Delegations:** Persian ushers lead Median delegates carrying gifts. Changed.
  - **Guards:** Persians and Medes with spears, quivers and shields, at the posts, the thrones and on the wall. Changed.
- **Nature:**
  - **Trees, river, grass, clouds, birds, hill:** redrawn. Changed.
  - **Sun:** Nowruz at latitude 29.9° N gives the sun 60° high at noon, rising due east at 6 and setting due west at 18; `src/lib/sun.js` gives about 61°, from east at 6 to west at 18. Kept.
  - **Fields and far ridges:** Persepolis lies 57 km north-east of Shiraz in the plain of Marvdasht (Iranica), shown as cultivated fields ringed by far ranges. Kept; the field pattern is an estimate.
  - **Sky colours:** an artistic choice, not a source claim. Kept.
  - **Banners, road, apron and garden beds:** checked for overlaps only. Kept.

## Fortification, setting, interiors and guards (`21f1398`…`24e7c24`)

- **Fortification** (`src/scene/fortification.js`): the mud-brick line on the terrace's south and east and over the Royal Hill (hill line x 300, estimated), stepping with `hillHeight`, spearhead slots. Open: Iranica's "towers standing 5 m high" is built as 5 m above the 7 m wall. The 320 m eastern street and the two Northeast Fortification archive chambers are in `src/scene/fortification-rooms.js`.
- **Nature** (`src/scene/nature/`): tree shapes, the river (its course is shared through `riverX`), wind-blown grass, a ring of clouds, flapping birds kept above roofs and hill, and the hill's rocks and scrub; `ground-rules.js` keeps plants off the terrace, stairs, apron and road.
- **People** (`src/scene/people/`): `figure.js` dresses Persians and Medes as on the reliefs; `guards.js` places the guard posts, throne guards and the wall patrol.
- **Interiors** (`src/scene/interior/`): thrones with canopy, Royal Glory and incense burners in the Apadana and Hundred Columns; the Treasury's tablet heap and jars; rugs. Floors are found by raycast (`floorFinder`). Not furnished: the side and storage rooms.

## Walk mode (commits `70ea630`, `2ebd4dc`)

- **Use:** top-bar *Walk* button or WebMCP `set_mode {mode:"walk"}`; starts on the
  ground before the Great Stairway facing east. W/S or ↑/↓ move, A/D step aside,
  ←/→ turn, mouse looks after a click, Shift runs, Esc or *Aerial view* returns.
- **Code:** `src/ui/walk.js` (raycast walker: 1.7 m eye, 0.5 m step-up, 0.35 m radius,
  rays only against meshes within 4 m, sub-stepped by 0.25 m), `src/ui/walkMode.js`
  (switching, input, hides `mats.door` and `mats.doorwayBack` while walking),
  `src/webmcp/walkTools.js`, `src/webmcp/controller.js`. Constants: `WALK`, `MODE`,
  `MAX_FRAME_DT`, `MAX_MOVE_DT` in `src/config/constants.js`.
- **Decided:** no phone/touch controls (Babak: "phone is not my concern"); people and
  banners (`life`, `decor` groups) are not solid.
- **Scene fixes found by walking:** Gate west bench split so it no longer blocks the
  main doorway; entrance steps for the Treasury (1 m) and Harem (0.8 m) platforms;
  Hundred Columns north stair gap closed; Palace H south flights unburied from the
  landing block.
- **Proof:** `tests/walkable.test.mjs` builds the terrace in Node and walks all 54
  doorways and 20 flights with `createWalker`; a live route up the Great Stairway into
  the Gate of All Nations was driven through the `walk` tool.

## Changes made in this session

### 1. Tooltips on monument labels
- `src/ui/labels.js`: replaced native `title` with a styled `.tip` element; shows on hover and keyboard focus.
- `styles/hud.css` (later migrated to StyleX): dark card, gold border, builder in gold, date below, small arrow.

### 2. CSS migrated to StyleX + Vite
- Added `vite.config.js` (Vite 8 + `@stylexjs/unplugin`; `three` and `three/addons/` aliased to `vendor/`).
- Added `src/styles/`: `tokens.stylex.js`, `base.stylex.js`, `hud.stylex.js`, `intro.stylex.js`, `panels.stylex.js`, `cx.js`, `apply.js`.
- Static HTML in `index.html` now uses `data-sx="key"` hooks; `apply.js` assigns compiled StyleX classes at startup.
- `styles/global.css` keeps only what StyleX cannot express: `@font-face`, element resets, scrollbar/selection/focus, slider vendor pseudo-elements, `.noscript`, reduced-motion.
- Deleted old `styles/{base,hud,panels,intro,responsive}.css` and `server.mjs`.
- `package.json` scripts: `start`/`dev` = Vite, `build`, `preview`; deps added: `vite`, `@stylexjs/unplugin`, `@stylexjs/stylex` (`three` was installed).
- Updated `docs/04-build-plan.md`; added `dist/` to `.gitignore`.
- UI state (active labels/roofs, open panels/rail, tooltip, loading/intro) is composed with `cx()` from StyleX styles instead of `classList` state classes.
- Verified desktop, mobile (390 px), hover tooltip, info panel, and production build with headless Chrome; no console errors.

### 3. PMREM environment lighting
- `src/scene/sky.js`: `createSky(scene, renderer)` builds a small env scene (sky dome + bright sun sphere) and renders it via `PMREMGenerator.fromScene(envScene, 0.03)`. Sets `scene.environment` and `environmentIntensity = 0.45`. Rebuilds are debounced 90 ms when the hour changes.
- `src/scene/world.js`: passes `stage.renderer` to `createSky`.
- Gives gold, glaze, door and water materials proper reflections; no console warnings after sigma reduced to 0.03.

### 4. Plaster instead of exposed brick
- Replaced `mats.mudbrick` with `mats.plaster` across `src/scene/buildings/{gate,apadana,hundred-columns,hadish,treasury,harem}.js` and `src/scene/terrace.js` (Tripylon and Tachara already used plaster).
- Added `makePlasterTexture()` in `src/lib/textures.js` (mottling, faint trowel sweeps, light rain staining); used by `plaster` material in `src/scene/materials.js` with tint `0xf4ead8`.
- Historically: Apadana walls were mud-brick core coated in smooth painted plaster + glazed-brick friezes, not exposed brick; stone platform/stairs/columns/doorways unchanged.

### 5. Floating banners near the stairway
- `src/scene/decor.js`: first two banners were at `[-167, 12.0, -160.6]` and `[-167, 12.0, -143.4]` — west of stairway outer parapet, 12 m above the ground approach.
- Moved to the shared upper landing: `[-153.5, 12.16, -160.6]` and `[-153.5, 12.16, -143.4]`.
- Raycast check confirms gap 0 against the upper landing surface.

## Resolved: floating stairway merlons

Fixed in `1337f44` (spine wall and parapet now follow the slope). The 25 spine
merlons were then removed: the source attests the battlement on the outer edge
only, so 44 merlons remain. Notes below are the original diagnosis.

User reports: "the triangular shapes alongside the stairways are floating almost anywhere you find them."

These are the four-stepped crenellations (merlons) on the stairway.

### Findings (verified)

- Great Stairway has 69 merlon instances in `FourSteppedCrenellations` (group `GreatStairway/Crenellations`, built by `src/scene/great-stairway/crenellations.js`).
- Raycast check: **25 of 69 merlons are floating**, all at `x ≈ -157.52` (the spine parapet centreline), spanning `z ≈ -176.84` to `-127.16`, base gap up to **5.24 m** above the parapet top.
- Their base `y` values follow the sloped stair profile (`8.5 → 13.09 → 8.5`), but the parapet mesh below them is flat at **y = 7.85**.
- Affected merlons are indices 43–67. Other 44 merlons (outer flight parapets + landing parapets) sit properly on their walls.

### Root cause

`src/scene/great-stairway/primitives.js` → `prismZ()` only evaluates `topAt`/`bottomAt` at the two endpoints `z0` and `z1` and extrudes a straight quad between them.

`src/scene/great-stairway/parapets.js` → `parapetRuns()` creates `SpineParapet` from `z = -179.94` to `z = -124.06` with `topAt: (zz) => upperFloorProfile(zz, cfg) + PH`. `upperFloorProfile` is piecewise (rises `lowerRise → totalRise` from `zLandN1 → zTop0`, flat across the upper landing, then falls to `zLandS0`). Because both endpoints evaluate to `lowerRise` (7.85), the extruded parapet top is a flat 7.85 level, while `crenellations.js` places merlons at the sampled `upperFloorProfile` height — so they hang in the air over the middle.

The same single-prism issue likely affects `SpineRetainingWall` in `src/scene/great-stairway/structure.js` (`buildRetainingWalls` uses one `prismZ` from `spineZ0` to `spineZ1` with `topAt: upperFloorProfile`), so check it too.

### Suggested fix

In `parapets.js` (and `structure.js` for the spine retaining wall), split the spine into segments at the profile breakpoints:
`[zLandN1, zTop0]`, `[zTop0, zTop1]`, `[zTop1, zLandS0]`
(or more samples if needed), building one `prismZ` per segment. Alternatively add a polyline-profile prism helper in `primitives.js`.

After the fix:
1. Re-run raycast check: all 69 stairway merlons should have base gap ≤ ~0.15 m above parapet (0 floating).
2. Run `npm test` and `npm run validate:stairs` (validator may also need a check that parapet profile matches `upperFloorProfile` at midpoints).
3. Screenshot stairway from inside/front and from west to confirm crenellations follow the slope.

### Useful commands / scripts

- Screenshot check helper scripts were left in `/tmp` (not repo): `/tmp/merlon-check.mjs`, `/tmp/parapet-verts2.mjs`, `/tmp/stairs-close.mjs`, `/tmp/float-check.mjs`, `/tmp/check-vite.mjs`, `/tmp/check-mobile.mjs`.
- Existing repo browser scripts use `scripts/cdp.mjs` (`launchChrome`) and expect Chrome at port 4173 dev server.
