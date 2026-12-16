# Experience Design — "Pārsa: The Last Nowruz"

## 1. Concept

A single-page, real-time 3D reconstruction of Persepolis in spring 330 BCE,
seen before Alexander's fire. The user enters an aerial view of the ceremonial
citadel alive with delegations, banners and long afternoon light, can orbit,
select monuments, read their history, follow a guided tour, change the hour of
the day, and cut roofs away to see the hypostyle halls.

- **Tone**: quiet, ceremonial, golden late-afternoon; museum-quality editorial UI.
- **Truthfulness**: each monument card includes attested basis, builder, date and
  a visible "Interpretive reconstruction" note; colors and roofs are explicitly
  presented as reconstructions.
- No third-party runtime resources: Three.js, fonts and all textures are local
  (procedural CanvasTextures; @fontsource woff2 copied to `vendor/fonts/`).

## 2. Scene composition

1. **Landscape** — layered plain, field mosaic, river, cypress/palm groves,
   distant ridges, and the Royal Hill with rock-cut tomb facades.
2. **Terrace** — 12 m limestone platform with crenellated retaining walls,
   paved spine, fortification walls and towers.
3. **Monuments** — ten labelled structures built from reusable architectural
   components: Persian columns with addorsed-bull capitals, lamassu, crenellated
   parapets, relief friezes, glazed-brick bands, gold doors, cedar roofs.
4. **Life** — delegations winding toward the Apadana carrying gifts, Persian
   and Median guards with spears and shields, fluttering winged-disc banners,
   a few birds wheeling over the hill.
5. **Light** — shader sky dome, sun disc, directional shadows, hemisphere fill,
   distance haze; a 6:00–18:00 slider repositions the sun and re-tints sky and
   light with warm dawn/golden dusk palettes.

## 3. Interaction and UI

- **Intro overlay** (skippable, keyboard accessible): title, one-paragraph
  framing, "Enter the city". Dismissed automatically by any WebMCP tool call.
- **Top bar**: brand ornament + title; buttons: Monuments (mobile), Roofs,
  Labels, Tour, Reset view.
- **Monument rail** (left, desktop): 10 entries; selecting flies the camera and
  opens the info panel.
- **Info panel** (right / mobile bottom sheet): name, Old Persian epithet,
  builder & date, 3–5 concise facts, source attribution, "Fly here" and
  previous/next stop.
- **Bottom bar**: guided tour transport (previous / stop count / next), time
  slider with clock label, hint text (drag to orbit, scroll to zoom, click a
  monument).
- **Labels**: projected HTML tags over monuments (toggleable, hidden behind
  camera, clickable).
- **Roofs toggle**: hide/show all roofs and ceilings (cutaway) to expose the
  forest of columns; labelled "Roofs".
- **Responsive**: below 860 px the rail collapses behind a menu button, info
  becomes a bottom sheet, controls condense.
- **Accessibility**: real buttons, focus rings, aria-labels, reduced-motion
  path (loading shortcut, tour jumps without animated easing when requested),
  sufficient contrast, no color-only selection cues.

## 4. Art direction

- Palette: warm limestone `#d8cfbe`, dark basalt-grey `#9c9588`, cedar
  `#6e4428`, mudbrick `#c9a36b`, gold `#c9a24a`, turquoise glaze `#2b8f96`,
  lapis `#1f4e79`, terracotta `#b3573a`, cypress `#3d5b3b`, sky dawn
  `#f0b27a` → noon `#8fc3e8` → dusk `#e08a5a`.
- Typography (self-hosted): **Cinzel** 600/700 for display, **Spectral**
  400/500/600 for body.
- UI: dark seal-glass panels (`rgba(18,15,12,.72)`), hairline gold borders,
  stepped-merlon / rosette CSS ornament, restrained motion.
- The page serves `/llms.txt` and registers WebMCP tools.

## 5. WebMCP tool contract

All tools use `document.modelContext.registerTool` (guarded; absent API just
disables registration). Every input schema is closed (`additionalProperties: false`)
and every output shape is documented and covered by node tests.

| Tool | Input | Output |
|---|---|---|
| `describe_scene` | `{}` | `{title, period, setting, monumentCount, monuments:[names], capabilities:[...], caveat}` |
| `list_monuments` | `{}` | `{count, monuments:[{id,name,oldPersian,builtBy,date,summary}]}` |
| `get_monument` | `{id}` | `{ok:true, id, name, oldPersian, builtBy, date, summary, facts:[...], sources:[...]}` or `{ok:false, error:"unknown_monument", validIds:[...]}` |
| `focus_monument` | `{id}` | `{ok:true, selected:id, camera:{target,position}}` or `{ok:false, error:"unknown_monument", validIds}` |
| `set_hour` | `{hour: number 6..18}` | `{ok:true, hour, phase}` or `{ok:false, error:"invalid_hour", min:6, max:18}` |
| `set_display` | `{labels?: boolean, roofs?: boolean}` | `{ok:true, labels:boolean, roofs:boolean}` or `{ok:false, error:"invalid_input"}` |
| `start_tour` | `{index?: integer 0..11}` or `{}` | `{ok:true, active:boolean, index, stop:{id,name}}` or `{ok:false, error:"invalid_index", min, max}` |
| `set_mode` | `{mode: "fly" \| "walk"}` | `{ok:true, mode}` or `{ok:false, error:"invalid_mode", validModes}` |
| `walk` | `{forward: number ±200, turn?: number ±180}` | `{ok:true, moved, blocked, position:[x,y,z], heading}` or `{ok:false, error:"not_walking" \| "invalid_input"}` |

Walk mode puts the camera at eye height (1.7 m) on the ground before the Great
Stairway: W/S or ↑/↓ move, A/D step aside, ←/→ turn, the mouse looks after a click
(pointer lock), Shift runs,
Esc returns to the aerial view. The walker follows the ground, climbs steps up to
0.5 m and is stopped by walls; door leaves and the dark panels behind doorways are
hidden while walking so every hall can be entered. Service ranges, annexes and
apartments are built as four walls (`addHollowBlock`), so all 56 doorways lead into a
room; `tests/walkable.test.mjs` walks every doorway and stair flight.

No tool performs irreversible or external actions; all are read-only or
view-state changes.

## 6. Performance and quality targets

- Target 60 fps on a mid-range laptop integrated GPU; ~150–250k triangles,
  ≤ 80 draw calls where instancing applies, one 2048 shadow map.
- First load under ~1.5 MB gzipped (Three.js ~600 KB, fonts ~100 KB, app ~100 KB).
- Works offline after load; serves cleanly from any static server.
- Deterministic procedural generation (seeded PRNG) for repeatable visuals/tests.
