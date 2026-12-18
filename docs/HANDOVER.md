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

## Life on the terrace, sculpture and fixes (2026-12-18, PRs #23–#49)

Branch `master`; tests: `npm test` → 35 pass.

- **Sculpture (#23, #27):** capitals, the lamassu and the ornaments shade smooth. Each part keeps
  its own normals through the merge. Bones are tapered capsules with rounded ends; facets go by size
  (6, 10, 16). The halls' bull capitals switch to the 696-triangle far version beyond the field's
  radius plus 30 m, and at every tour stop they show that version. Caps: far Ox under 800, lamassu
  under 10,000 (`tests/huma-ox.test.mjs`).
- **Fixes:** the throne runner rug probes the floor at its middle (#29). The Harem enclosure has a
  north gate with steps on the hall's axis (#31; 55 doorways, 21 flights).
- **Life (#33–#49), all imagined, all walk-through:**
  - `people/paths.js`: corner-pinned curves and `follower`.
  - `people/animals.js`: a horse, camel, bull and ram, one for every second delegation.
  - `people/court.js` holds courtier knots, servant loops with jars, and Treasury scribes.
  - `people/work.js` holds the Unfinished Gate masons, the block carriers, the well, a gardener
    and children.
  - The court and the delegates share one crowd. `createCrowd` has poses: walk, sit, work, tend.
  - `smoke.js` draws incense and hearth smoke as soft points, marked by `markSmoke` on burners and
    fire stands.
  - `decor.js` hangs instanced valances in the Tachara and Hadish porticoes.
- **Loops:** each servant or worker loop was checked flat by probing the floor along it with the
  buildings only. The terrace trees are listed in `vegetation.js`, and in the browser a probe can
  also hit trees and banners.
- **Cost (overview):** about 1.37M triangles and 406 draw calls, against 1.20M and 395 before
  this work. Inside the Hundred Columns hall it is about 1.43M.

## Review of every object against Iranica (`0b3b2f5`…`88cf002`)

Babak: "we have to faithfully stick to one narrative" — Encyclopaedia Iranica (Shahbazi),
`research/sources/iranica-persepolis.txt`. Every building, the terrace and the setting were
checked against it; what changed and which sizes are estimates is listed in the PR body's
"Sourced vs estimated". Still open there: whether hall sizes are inside or centre-line
measures (Gate, Hundred Columns), the Tachara's height above the Apadana, the 26 m well
(Iranica gives no place for it), and the Tachara's sixth (north-west) doorway.

## Object inventory (2026-12-16): each object, its check, and the result

Source: Encyclopaedia Iranica (Shahbazi), `research/sources/iranica-persepolis.txt`. Every reading choice below is decided; none waits on anyone.

- **Terrace platform:** 300 × 455 m, retaining walls 12 m on the north and west with stepped crenellations. Iranica: "some 300 x 455 m"; "rose some 12 m above the ground, and had a battlement of multi-stepped crenellations". Kept.
- **Great Stairway:** double-reversed, 63 + 48 steps, 6.70 m long, 0.38 m tread (`great-stairway/config.js`). Iranica: "Each step is 6.70 m long, 10 cm high, and 38 cm wide." Kept. The rise is 12 m ÷ 111 = 0.108 m against Iranica's 10 cm, because the 12 m terrace height is also sourced.
- **Original south stair and foundation block:** about 14 m, blocked; the block is 7.20 × 2.50 m. Iranica: "a staircase some 14 m long"; "a huge rectangular block measuring 7.20 x2.50 m". Changed earlier.
- **Fortification:**
  - Iranica: "a curtain wall some 7 m in height and provided at intervals with towers standing 5 m high and a passageway running through the entire line".
  - Mud-brick, a 7 m curtain, 3 m thick (estimated), with towers 5 m above it, a passage and spearhead slots, along the top of the Royal Hill. Changed.
  - The hill line crosses the moat where it leaves the terrace corners; at each end a culvert mouth (a dark plate under a stone lintel) is drawn on both faces of the wall, which stays solid, to show the moat draining to the plain, as Iranica says (culvert size estimated).
  - **Decided:** "towers standing 5 m high" is read as 5 m above the wall.
  - **Decided:** the "triple wall" is Iranica's reading from the south (retaining wall, the Hadish and Treasury walls, the fortification). It needs no new object.
- **Eastern street:** Iranica: "A street 320 m long and 7.5-10 m wide separated the buildings on the Terrace from the eastern fortification". 320 m long; 9 m between the Treasury's wall and the fortification, paved from the Treasury's 2 m platform edge. Added.
- **Northeast Fortification chambers:** Iranica: "in two chambers of the Northeast Fortification of a part of the Persepolis Archive". Two rooms, each with a heap of tablets. Added; their size is estimated.
- **Moat:** Iranica: "a deep moat dug behind the eastern fortification wall and eventually into the plain". Behind the eastern wall, with culverts out at both ends. Kept.
- **Well:** Iranica: "A well 26 m deep and measuring 4.70 x 4.70 m at the opening was cut into the rock of the hill". 4.70 m square, 26 m deep, cut into a rock shelf on the hill above the moat. Added; its place is estimated, since Iranica gives none.
- **Gate of All Nations:** benches, the usher's stand, the east bulls, glazed panels. Changed earlier.
- **Apadana:** walls, windows, towers, stairs, south range. Changed earlier.
  - Throne set and guards. Added.
  - Storage jars and a guardroom with benches and a spear rack in the south range. Iranica: "a series of storage and guardrooms on the south". Added.
- **Tripylon:** stair head, hall, east corridor and stair. Changed earlier.
- **Hall of 100 Columns:** portico bulls, vestibules, annexes, windows and niches. Changed earlier.
  - Throne set, scaled to its 6.4 m bay, and guards. Added.
- **Tachara:** doors, side rooms, windows, plinths, floor. Changed earlier.
- **Hadish:** doors, windows, apartments, towers, balcony stairs. Changed earlier.
- **Palace H:** battlements with horns, reliefs. Changed earlier.
- **Treasury:** 120 × 72 m. Iranica: "a treasury along a west-east long axis (120 x 60 m), but he later enlarged it northwards"; the 72 m is the enlarged depth. Changed earlier. The 750-tablet heap in the west hall. Added.
- **Harem:** portico, monolith pillars, apartments. Changed earlier.
- **Unfinished Gate:** at the end of Army Street, 92 m by 9.70 m (`ARMY_STREET`). Iranica: "a passageway 92 m long and 9.70 m wide (called “Army Street”), which led to the “Unfinished Gate”". Changed earlier.
- **Royal tombs:** Artaxerxes III's overlooks the Hundred Columns; Artaxerxes II's overlooks the south-east corner. Façades follow the Tachara's, as Iranica says. Kept.
- **Other side rooms:** furnished by imagination since 2026-12-18 (Babak: "use your sound imagination"), overriding the earlier decision to leave them empty; see "Imagined furnishings" below.
- **People:**
  - **Delegations:** Persian ushers lead Median delegates carrying gifts. Changed.
  - **Guards:** Persians and Medes with spears, quivers and shields, at the posts, the thrones and on the wall. Changed.
- **Nature:**
  - **Trees, river, grass, clouds, birds, hill:** redrawn. Changed.
  - **Sun:** Nowruz at latitude 29.9° N gives the sun 60° high at noon, rising due east at 6 and setting due west at 18. `src/lib/sun.js` gives about 61°, from east at 6 to west at 18. Kept.
  - **Plain and far ridges:** the Marvdasht plain (Iranica) as fields ringed by ranges. Kept; the field pattern is an estimate.
  - **Sky colours:** an artistic choice. Kept.
  - **Banners, road, apron, garden beds:** checked for overlaps; the road was turned so it leads into the stairway apron (seen from above). Changed.
- **Frame cost** (`752ed18`, measured with `renderer.info`): about 360 draw calls and 620k triangles in the overview, 212 calls inside the Apadana.
- **Walks with the furniture loaded** (rerun at the review-fix commit): into the Apadana guardroom and along it, through the storerooms, up to both thrones (Hundred Columns dais at 0.8), into the Treasury west hall and an archive chamber. All pass.
- **Corners:** the hill line's inner face now meets the terrace corner (its offset is half the wall's thickness); seen from above at the north-east and south-east corners.
- **Review:** oc-review of `21f1398..HEAD`; fixed in their own commit: buried street, road rule off the road, feet sliding against legs, doubled corner tower, wind bending tufts at random, second patrol without its offset. A re-review of the fixes (`752ed18..8b6aec9`) found one more: the well shaft sank under its shelf; fixed and seen open. Its listed bare numbers are named where they carry meaning (offsets, clearances, the street's start, the birds' bob and bank, cloud puffs, reeds); the points of shape outlines (jar profile, tree and frond curves, throne trims) stay as shape data.

### Buildings against Iranica's figures (checked in the code at `0f69182`)

- **Gate of All Lands:** Iranica: "a four-columned square hall (measuring 612 sq. m)"; "A stone bench 52 cm high and 52 cm wide". Drawn 25 × 25 m outside (625 m², 2% over) with four columns and the 0.52 m bench (`gate.js`). Matches.
- **Apadana:** Iranica: "a height of nearly 22 m, and stood on a podium 3 m higher"; "a main square hall (60 x 60 m) with thirty-six columns"; "Its columns soared to a height of 19.50 meters"; stairs "Each is 81.67 m long, divided into three parts". Drawn with a 3 m podium, a 60 m hall, 36 + 3 × 12 columns of 19.5 m, `STAIR_LEN` 81.67 in three parts; the top is 22.9 m above the floor. Matches.
- **Hall of 100 Columns:** Iranica: "a square hall measuring 68.50 x 68.50 m., and provided with ten rows of ten columns, each nearly 14 m high". Drawn `HALF` 34.25 (68.5 m), 10 × 10 columns, `COLUMN_H` 14. Matches.
- **Tripylon:** Iranica: "a platform 2.60 m. higher than the level of the Apadāna courtyard. Its main hall (measuring 15.46 x 15.46 m) had three doorways, four columns". Drawn `PODIUM_H` 2.6, `HALL_INNER` 15.46, three doorways, four columns. Matches.
- **Tachara:** Iranica: "a platform 2.20-3.00 m. higher"; "measures 40 x 30 m"; "a main hall with twelve columns". Drawn on a 2.5 m platform 42 × 32 m (the 40 × 30 m building with a 1 m margin), twelve hall columns. Matches.
- **Hadish:** Iranica: "twice the size of the Tačara and stood on a platform ... 18 m. higher than the level of the plain. It had a thirty-six" column hall. Drawn 48 × 62 m (2.2 times the Tachara's platform), floor 18 m above the plain, 36-column hall. Matches.
- **Harem:** Iranica: "The two flanking pillars of the northern portico are the largest monoliths at Persepolis (each is 8.20 m long, 1.20 m wide". Drawn `MONOLITH` 8.2 × 1.2. Matches.
- **Palace H:** Iranica: "alternately smaller and larger crenellations"; "Only its western and southern battlements remain". Drawn with alternating battlements (`palace-h.js`). Matches; its size is estimated.
- **Royal tombs:** façades follow the Tachara's, as Iranica says the tomb of Darius copies it. Matches; their size is estimated.

### Labels and rooms checked

- **Changed / Kept labels:** checked against this branch's history (`git log master..HEAD` per building file): the ten buildings marked "Changed earlier" each have 2-10 commits here; the tombs, marked "Kept", have none. Every "Added" object is a new file or block in this branch.
- **Doorways walked:** the walk test in `npm test` walks the page's own walker through all 54 named doorways (from one side or the other) and 20 stair flights on every run (26 tests pass at `68394cd`). It leaves out the archive chambers' entrances, which are not named doorways, and furnishings.
- **Railings:** a grid of downward probes under each flagged railing finds solid support under every one.
- **Palace H:** Iranica gives no measurements for it, so its size stays an estimate; this cannot be closed from the source.

### Furnishings against Iranica's text

Iranica gives no sizes for furnishings, so every size below is an estimate. What each one is, and where it stands, follows the text:
- **Throne sets (Apadana, Hundred Columns):** Iranica: "the king sat upon the throne under the royal canopy"; "Above the canopy hovers the symbol of the Royal Glory, holding a ring"; "before the king stand a pair of incense burners". Drawn as a throne on a dais under a canopy, the winged Royal Glory with its ring above, and two burners in front. Matches.
- **Throne guards:** Iranica: the throne scene shows "a “Mede” holding a highly ornamented battle-ax and a quiver, and two “Persian” guards"; "lance-bearers". Drawn as Persian and Median guards with spears, quivers and shields, two behind the dais and two before it. Matches.
- **Treasury tablets:** Iranica: "an archive consisting of 750 small Elamite clay tablets was found left heaped up in a western columned hall". Drawn as `TABLETS.count` 750 in a heap in the west hall. Matches.
- **Archive chambers' tablets:** Iranica: "in two chambers of the Northeast Fortification ... the Persepolis Archive". Drawn as a heap in each of two chambers. Matches.
- **Apadana storage and guardrooms:** Iranica: "a series of storage and guardrooms on the south". Jars in the storerooms, benches and a spear rack in the guardroom. Iranica names the rooms but not what was in them; the jars, benches and rack are my reading of "storage" and "guard".
- **Treasury jars and hall rugs:** removed (`if not sure remove`): Iranica names neither.
- **Tripylon north portico bench:** Iranica: "A stone bench abuts the walls on other sides". Drawn 0.52 m, as the Gate's, against the hall's north wall either side of the doorway (#20). Matches; size borrowed from the Gate.

### Imagined furnishings (#20, 2026-12-18)

Babak asked for furniture where rooms need it, "use your sound imagination". None of it is in Iranica; every piece and size is an estimate, sized against the 1.8 m figures (`src/scene/interior/pieces.js`, placed by `residences.js`):
- **Tachara:** a runner down the hall, four fire-stands in the bays; each side chamber has a couch with a table, a rug, a chest and a fire-stand.
- **Hadish:** a runner, four fire-stands, couch-and-table sets in the four corner bays; each flanking apartment has a set, rug, chest and fire-stand at its south end.
- **Harem:** each of the ten apartments has a rug between its columns, a couch and a chest.
- **Treasury east hall:** stacks of chests and rings of jars in the bays; the middle aisle is clear. This brings back storage the earlier `if not sure remove` took out.
- **Apadana, Hundred Columns:** a runner from the north doorway to the throne's incense burners. The burners were cut from about 2.1 m to about 1.65 m, below a standing figure's eye.
- **Throne cloth:** the canopy and seat cushion used the banner texture, so "PĀRSA" lettering tiled across them; they are now plain red cloth.
- **Proof:** `tests/walkable.test.mjs` now builds the furnishings, and every doorway and flight still walks.
- **Walks:** the guardroom, storeroom and throne walks in the checks above were rerun at `8b6aec9`, after the benches, rack and jars were placed (they were added in `45ebbcb`).

### Audit flags at `cde70a7`

The geometry audit finds nothing floating. Its 11 "past platform" flags are all stair railings standing on their own flights or landings, outside the building's platform box the audit measures against:
- **Apadana (6):** the balustrades and posts on the north stair's top landing (z −121.3) and the east stair's (x −12.9).
- **Tripylon (2):** the parapet of its north stair, and its relief face.
- **Tachara (1):** the parapet of its south stair (z 40).
- **Hadish (2):** the parapets of its two balcony stairs (x −20.1 and 44).
- **Rechecked at `68394cd`:** the Apadana north stair and the Hadish balcony stair seen from the side; each railing stands on its stair wall or landing block. All walks (both thrones, Treasury west hall, archive chamber, Apadana guardroom with its benches, storerooms) rerun and pass.

## Fortification, setting, interiors and guards (`21f1398`…`24e7c24`)

- **Fortification** (`src/scene/fortification.js`): the mud-brick line on the terrace's south and east and over the Royal Hill (hill line x 300, estimated), stepping with `hillHeight`, spearhead slots. Decided: "towers standing 5 m high" is read as 5 m above the 7 m wall. The 320 m eastern street and the two Northeast Fortification archive chambers are in `src/scene/fortification-rooms.js`.
- **Nature** (`src/scene/nature/`): tree shapes, the river (its course is shared through `riverX`), wind-blown grass, a ring of clouds, flapping birds kept above roofs and hill, and the hill's rocks and scrub; `ground-rules.js` keeps plants off the terrace, stairs, apron and road.
- **People** (`src/scene/people/`): `figure.js` dresses Persians and Medes as on the reliefs; `guards.js` places the guard posts, throne guards and the wall patrol.
- **Interiors** (`src/scene/interior/`): thrones with canopy, Royal Glory and incense burners in the Apadana and Hundred Columns; the Treasury's tablet heap. Floors are found by raycast (`floorFinder`). The Apadana's storage and guardrooms are furnished from `rooms.js`; other side rooms are left empty by decision.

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
