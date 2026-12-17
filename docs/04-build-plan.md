# Technical Plan and Repository Organisation

## 1. Stack

- **Runtime**: plain ES modules bundled by Vite.
- **Styling**: StyleX (`@stylexjs/stylex`) with `@stylexjs/unplugin`; a small
  `styles/global.css` keeps @font-face, resets, vendor slider pseudo-elements and
  reduced-motion rules that StyleX cannot express.
- **3D**: Three.js (vendored from npm into `vendor/` with `OrbitControls` and
  `BufferGeometryUtils` addons; aliased in `vite.config.js`).
- **Fonts**: `@fontsource/cinzel` + `@fontsource/spectral` woff2 copied to
  `vendor/fonts/`; no Google Fonts/CDN at runtime.
- **Preview**: `npm start` / `npm run dev` (Vite dev server),
  `npm run build` + `npm run preview` for the production bundle.
- **Tests**: `node --test` for data, tool contract and small pure helpers.
- **Browser proof**: headless Chromium screenshot/console check when available
  locally; fallback is contract tests + module syntax checks.

## 2. File tree

```
persepolis/
  AGENTS.md                 folder confinement rule
  index.html                shell, intro, UI containers (styles bound via data-sx)
  styles/global.css         @font-face, resets, slider vendor pseudos, reduced motion
  src/styles/               StyleX tokens + style modules per UI area
  src/
    main.js                 bootstrap, render loop, wiring
    config/
      constants.js          palette, dimensions, sun/time presets, defaults
      monuments.js          monument content + positions + camera presets
    lib/
      math.js               seeded rng, clamp, lerp, easing
      textures.js           procedural canvas textures (stone, reliefs, glaze, ground, banner)
      materials.js          shared materials
    scene/
      setup.js              renderer, camera, controls, resize, lights, shadows
      sky.js                gradient sky + sun + fog time-of-day
      terrain.js            plain, river, Royal Hill, distant ridges
      terrace.js            platform, retaining walls, battlements, stairs
      vegetation.js         instanced cypress/palms + gardens
      buildings/
        gate.js             Gate of All Nations
        apadana.js          Apadana + porticoes + stairways
        hundred-columns.js  Throne Hall
        tripylon.js         Central Palace
        tachara.js          Palace of Darius
        hadish.js           Palace of Xerxes
        service.js          Treasury, Harem, Palace H
        tombs.js            rock-cut tomb facades
      elements/
        column.js           instanced Persian columns and wild-type capitals
        lamassu.js          winged human/bull guardian
        architecture.js     wall/podium/merlon/stair/door helpers
      life.js               delegations, guards, banners, birds, animation
      world.js              assembles scene, exposes registry + selectables
    ui/
      intro.js              landing overlay
      hud.js                top bar, rail, bottom bar, sliders, toggles
      infoPanel.js          monument details
      labels.js             projected HTML labels
      tour.js               guided tour + camera flight controller
    webmcp/
      tools.js              pure tool descriptors + register(api, controller)
  public/llms.txt           agent-facing site description + tool list
  docs/                     research, layout, experience, build plan (this folder)
  research/                 cached source extracts & plan images (not shipped UI)
  tests/                    node --test suites
  vendor/                   three.module.js, addons, fonts (third-party)
  vite.config.js            Vite + StyleX plugin, three aliases
  package.json
```

## 3. Geometry strategy

- Reusable primitives merged/cached and instanced:
  - column shrines (base + fluted shaft + double-bull capital) instanced per
    style; special columns are the same instances with shared buffers.
  - merlons, tree cypresses, guards, delegation figures via instanced or cloned
    low-poly meshes.
- Walls as boxes with procedural ashlar texture; doorways as segments with
  lintel, cavetto cornice, gold doors; flat roofs via boxes + crenellated edges.
- Reliefs/glaze as CanvasTextures on thin panels (frieze strips, stair parapets,
  glazed tile bands) rather than high-poly sculpt.
- Every building is a `THREE.Group` tagged `userData.monumentId`, added to a
  registry of bounding boxes for raycasting and label anchors.
- Roof meshes tagged `userData.roof = true` so the cutaway toggle can hide them.
- Seed fixed for scattered trees, people positions, texture noise.

## 4. Performance budget

- ≤ 250k triangles, ≤ ~120 draw calls (instancing does the heavy lifting).
- One 2048² directional shadow map covering the terrace.
- No post-processing; tone mapping + fog + shader sky only.
- Textures: 1024 ground, 512–1024 facades/reliefs, repeat wrapping; shared.
- RequestAnimationFrame loop with delta-clamped animation; no per-frame allocations.

## 5. Delivery slices (documentation first, then code)

1. **Slice A – Research & docs** (done before code): fetch sources, study plan,
   write docs 01–04 + `research/README.md`, install dependencies.
2. **Slice B – Shell & landscape**: server, index, styles, renderer/camera, sky,
   terrain, terrace platform + stairs + retaining walls; verify render.
3. **Slice C – Core architecture**: columns, architecture helpers, lamassu,
   Gate, Apadana, Hundred Columns; labels/roof toggle wiring.
4. **Slice D – Remaining site**: Tripylon, Tachara, Hadish, Treasury/Harem/
   Palace H, tombs, fortifications, vegetation.
5. **Slice E – Life & polish**: delegations, guards, banners, birds, material
   and lighting tuning, responsive/mobile, intro.
6. **Slice F – Tools, llms.txt, tests, proof**: WebMCP tools + pure tests,
   `/llms.txt`, node test suite, local server & headless browser screenshot,
   final self-review (line counts ≤200, no dead code, no external hosts).

## 6. Test plan

- `tests/content.test.mjs`: every monument has unique id, required fields,
  non-empty facts and sources; camera presets valid; footprints inside terrace
  bounds where applicable.
- `tests/tools.test.mjs`: pure tool descriptors + controller contract with a
  fake controller: closed schemas, valid/invalid inputs, exact answer shapes.
- `tests/math.test.mjs`: seeded PRNG determinism, clamp/lerp/sun-phase helper.
- Syntax check all modules with `node --check`; verify no `http(s)://` assets in
  shipped HTML/CSS/JS (sources in docs excluded); verify `/llms.txt` lists all
  registered tool names.
