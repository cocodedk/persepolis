# Great Stairway (Stairs of All Nations) — Reconstruction Dossier

> Focused study for the procedural `createGreatStairway(options)` component.
> The component reconstructs the monumental double-reversing entrance stairway
> at the north-west corner of the Persepolis terrace, in front of the Gate of
> All Nations, as a functional Achaemenid structure (no ruin, no modern
> railings, no Apadana reliefs).

## 1. Sources consulted

- **Encyclopaedia Iranica, “PERSEPOLIS”** (Alireza Shapur Shahbazi, 2009;
  cached in `research/sources/iranica-persepolis.html` / `.txt`, section
  *“The Terrace stairway and the Gate of All Lands”*). This is the primary
  source for the staircase description and dimensions.
- **Erich F. Schmidt, *Persepolis I: Structures, Reliefs, Inscriptions***
  (Oriental Institute Publications 68, University of Chicago Press, 1953;
  catalogued at ISAC, University of Chicago). Cited as the standard
  archaeological publication of the terrace, stairways and parapets; the
  present model relies on the measurements quoted by Shahbazi from that
  publication.
- **Livius.org, “Persepolis, Stairs of All Nations”** (cached in
  `research/sources/livius-stairs.html`): confirms the western approach and
  that the first building encountered on the terrace was the Gate of All
  Nations.
- **Site plans** already cached in `research/sources/plan-of-persepolis.png`
  and `persepolis-map-main.jpg`, used only to confirm the north-west corner
  position, the double-reversal plan against the west terrace wall and the
  relationship to the Gate of All Nations.

## 2. Attested historical data

From Shahbazi / Encyclopaedia Iranica:

| Item | Attested value |
|---|---|
| Builder | Xerxes I (486–465 BCE) |
| Type | Monumental **double-reversed** staircase |
| Lower flight | 63 steps |
| Upper flight | 48 steps per route (111 per route; 222 total) |
| Step length (flight width) | 6.70 m |
| Tread depth | 0.38 m |
| Riser height | approximately 0.10 m |
| Terrace elevation reached | 12 m above the ground |
| Parapet battlement | four-stepped crenellations, each decorated on the outer face with a rectangular niche |
| Masonry | large irregular limestone blocks, dry jointed, metal clamps; often 4 or 5 consecutive steps hewn from one piece |
| Route geometry | lower flights ascend away from the central ground approach; at a landing each route turns 90° east, then 90° again to ascend 48 steps toward the centre and meet its mirror at the upper landing in front of the Gate |

Shahbazi quotes Herzfeld’s description, “perhaps the most perfect flight of
stairs ever built,” and notes that the low risers let large groups, including
elderly guests, climb ceremoniously without effort.

## 3. Coordinate system and placement in this project

World axes: **+X = east, +Z = south, +Y = up**, 1 unit = 1 metre. The western
terrace retaining wall is at **X = −150**, the centreline of the stairway is
**Z = −152** (NW corner of the terrace), and the Gate of All Nations lies east
on the terrace. Visitors approach from the west, facing east.

The terrace platform is 12.00 m high (`TERRACE.topY = 12`). The existing scene
adds a 0.16 m paving slab over the platform, giving a walkable terrace surface
at **12.16 m**. The integrated stairway is therefore built to a walkable
rise of **12.16 m** so the upper landing is geometrically flush with the rest
of the terrace; the uniform riser is `12.16 / 111 = 0.1095495 m` (lower rise
6.9016 m, upper rise 5.2584 m). On the default historical 12.00 m datum the
riser is `12 / 111 = 0.1081081 m` (nominal rounded 10 cm/step gives 11.10 m). The reusable
component defaults to the historical 12.00 m datum (`12 / 111 = 0.108108 m`)
when `terraceHeight` is not supplied. No single final step is oversized: both
flights use the same resolved uniform riser.

## 4. Plan derived from the double-reversal

Naming follows the specification: the **north (left) route** ascends north
(−Z) first; the **south (right) route** mirrors it.

```
                 (north, −Z)
        ┌────────────────────────┐  NorthIntermediateLanding (top = 6.90 m)
        │  turn east across it   │
        ├────────────┬───────────┤
  North │ lower      │  upper    │  Upper flights are closer to the
  route │ 63 steps   │  48 steps │  terrace wall (east) and converge
        │  ↑ north   │  ↓ south  │  toward the centre.
        ├────────────┼───────────┤
        │ central    │  shared   │
 ground │ entrance   │  upper    │ → east to terrace / Gate
approach│ (8 m)     │  landing  │
        ├────────────┼───────────┤
  South │ lower      │  upper    │  South route is the exact mirror
  route │ 63 steps   │  48 steps │  across Z = −152.
        │  ↓ south   │  ↑ north  │
        ├────────────┴───────────┤
        │  turn east across it   │  SouthIntermediateLanding (top = 6.90 m)
        └────────────────────────┘
```

Derived plan dimensions (all configurable):

- lower run `63 × 0.38 = 23.94 m`; upper run `48 × 0.38 = 18.24 m`;
  combined run per route `42.18 m`.
- lower rise `63 × r`; upper rise `48 × r`.
- central ground-level entrance width `8.00 m` (estimated ceremonial gap).
- intermediate landing depth along the stair axis `8.00 m` (estimated broad
  turning platform, full staircase width across X).
- flight width `6.70 m`; parapet thickness `0.55 m`; parapet height `0.95 m`
  (estimated Achaemenid proportions); separating spine wall thickness `0.55 m`.
- upper flight east edge sits 0.55 m west of the terrace wall so the east
  parapet integrates with the retaining wall; the shared upper landing opens
  through a 19.40 m gap in the west terrace parapet, aligned with the
  converging upper flight ends.
- ground approach: paved grey-limestone apron west of the staircase plus an
  8 m central tongue between the lower flight starts, flush at ground datum.

All estimated dimensions are isolated in `src/scene/great-stairway/config.js`
and can be overridden through `createGreatStairway(options)`.

## 5. Material and architectural choices

- **Limestone**: dedicated `MeshStandardMaterial` with procedural fine-grain
  mottling and subtle dry-jointed ashlar courses (no white marble, no glossy
  plastic). The final palette is matched to the adjacent cream/warm limestone
  terrace retaining wall in this reconstruction (`0xefe9dc`, roughness ≈ 0.88):
  the historical source describes polished grey limestone, but matching the
  existing terrace wall was requested so the stairway reads as one masonry
  fabric. Step blocks get small deterministic per-block tone variation.
- **Steps**: every step is real geometry with a horizontal tread and vertical
  riser. Steps are generated in irregular runs of 4 or 5 consecutive steps
  (hewn-block grouping); no texture/normal-map steps.
- **Parapets**: continuous ashlar walls following every flight slope and
  returning around the intermediate landings, plus the spine wall between
  routes. They never cross a flight opening or landing walkway.
- **Crenellations**: characteristic four-stepped Achaemenid merlons,
  instanced along the outer-edge parapet tops (flights and landings), each with
  an actual recessed rectangular niche on its outward face. The spine wall
  parapet stays plain: the source attests the battlement on the outer edge
  only. No European battlements, no railings.
- **Supporting masonry / retaining walls**: solid masses beneath upper flights,
  landings, outer walls, spine wall and the east wall abutting the terrace;
  abutments are face-to-face, never interpenetrating.
- **No prohibited decoration**: no Apadana procession reliefs, no lion/bull
  reliefs, no inscriptions, no columns/statues on landings, no modern paving.

## 6. Component API, debug mode and camera presets

`createGreatStairway(options)` returns a `THREE.Group` named `GreatStairway`
with the required named sub-groups:

`GroundApproach`, `NorthLowerFlight`, `NorthIntermediateLanding`,
`NorthUpperFlight`, `SouthLowerFlight`, `SouthIntermediateLanding`,
`SouthUpperFlight`, `CentralUpperLanding`, `SupportingMasonry`,
`RetainingWalls`, `Parapets`, `Crenellations`, plus `Debug` when
`debug: true`.

Debug mode overlays the symmetry centreline, flight and landing boundaries,
direction-of-ascent arrows, step-count and elevation labels, a one-metre
reference grid and a 1.75 m human reference figure.

Named camera presets (stored in `group.userData.cameraPresets` and exported
by `getStairwayCameraPresets()`): `orthographic-top`, `western-frontal`,
`northwestern-aerial`, `southwestern-aerial`, `ground-visitor`,
`upper-landing-west`.

## 7. Automated validation

`validateGreatStairway(group, options)` in
`src/scene/great-stairway/validate.js` checks programmatically:

1. exactly four flights and their names;
2. 63 risers per lower flight, 48 per upper flight, 111 per route;
3. identical route elevations and uniform riser (no oversized final step);
4. lower flights ascend away from the centre, upper flights toward it;
5. both intermediate landings and the shared upper landing are horizontal;
6. both upper flights meet the shared upper landing;
7. the upper landing is flush with the supplied terrace height;
8. no step intersects supporting walls, retaining walls or parapets;
9. parapets/crenellations do not block either route (sampled walkability);
10. north/south symmetry across the east–west centreline.

Run `node scripts/validate-stairway.mjs`, `npm test`, or `npm run check`.

## 8. Reference screenshots and proof script

`node scripts/stairway-proof.mjs` loads the running app through headless
Chromium/CDP, hides the UI and captures the six required presets:

- `screenshots/stairway-01-orthographic-top.png`
- `screenshots/stairway-02-western-frontal.png`
- `screenshots/stairway-03-northwestern-aerial.png`
- `screenshots/stairway-04-southwestern-aerial.png`
- `screenshots/stairway-05-ground-visitor.png`
- `screenshots/stairway-06-upper-landing-west.png`

It then reloads with `?stairDebug=1` and captures the debug overlay:
`stairway-debug-01-orthographic-top.png`, `-02-southwestern-aerial.png`,
`-03-ground-visitor.png`.

## 9. Assumptions and estimates (configurable)

- Central ground-level entrance gap: **8.00 m** (`centralEntranceWidth`).
- Intermediate landing depth along the stair axis: **8.00 m**
  (`intermediateLandingDepth`); full staircase width across X.
- Parapet height **0.95 m**, thickness **0.55 m**; separating spine wall
  **0.55 m**; ground approach depth **16 m**, width **52 m**.
- Four-stepped merlon: width 1.60 m, height 1.55 m, spacing 2.05 m,
  rectangular niche 0.60 × 0.26 m, recess depth 0.12 m.
- Ground approach paving thickness 0.08 m embedded to the terrain datum;
  landing slabs 0.16 m thick.
- Walk routes sample the centreline at 0.25 m spacing and require zero
  uncovered points and zero parapet-obstructed points.

Sources: Encyclopaedia Iranica “PERSEPOLIS” (Shahbazi), Erich F. Schmidt
*Persepolis I* (OIP 68, ISAC/University of Chicago), Livius.org “Stairs of All
Nations”, and the project site plans in `research/sources/`.
