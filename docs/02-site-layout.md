# Site Layout and World Coordinate Plan

World axes: **X = east**, **Z = south**, **Y = up**. Units are metres.
North is −Z. Origin is the centroid of the terrace top.

## 1. Terrace

- Top surface at **Y = 12**, footprint **X ∈ [−150, +150]**, **Z ∈ [−227, +227]**
  (300 m × 454 m). Plain ground at Y = 0.
- East side abutted by the Royal Hill (mesa/cliff rising toward X = +320).
- Retaining walls on north and west (limestone ashlar, 12 m) with stepped
  crenellations; fortification wall + towers along south and east and on the hill.
- Paved ceremonial spine: landing at NW stairs → Gate → south to Apadana forecourt
  → east past Tripylon to Hundred Column Hall forecourt; smaller paths to palaces.

## 2. Monument placement (centre, footprint, podium height above terrace)

The code's source of truth is `PLAN` in `src/config/constants.js`; this table mirrors it.

| ID | Monument | Centre (x, z) | Footprint (m) | Podium / floor Δ | Notes |
|---|---|---|---|---|---|
| `stairs` | Great Stairway | (−158, −152) | 15.1 × 71.9 (approach to −181) | 0 → 12.16 (12 m platform + 0.16 m paving) | Outside west wall at NW corner; four-flight double-reversed stairway (63 + 48 steps per route, 222 total) in `src/scene/great-stairway/`; shared upper landing opens through west rim z −161.7..−142.3; details in `05-great-stairway.md`. |
| `gate` | Gate of All Nations | (−112, −152) | 29 × 29 podium (25 m hall) | +0.5 | 20 m east of the terrace edge, facing the stair landing; west door toward stairs, south to Apadana, east to Army Street; columns 16.5 m; plain bulls at the west door, winged human-headed bulls at the east door. |
| `apadana` | Apadana | (−70, −64) | 96 × 96 podium (incl. porticos/towers) | +3.0 | Main hall 60 × 60, 6×6 columns 19.5 m; N/W/E porticos 2×6; N & E monumental stairways 82 m with sloped crenellated parapets; four corner towers; roof ~22 m. |
| `hundred-columns` | Hall of 100 Columns | (+62, −30) | 86 × 104 podium (70 × 70 hall + N portico) | +1.5 | 10×10 columns ~14 m, N portico 16 columns, N/S monumental doors, bull protomes at the N portico. |
| `tripylon` | Tripylon (Central Palace) | (+3, +16) | 26 × 28 podium | +2.6 | Main hall 15.46 m square, 4 columns, N portico 2 columns, N double stair; clear of the Hundred Column Hall and Hadish podiums. |
| `tachara` | Tachara (Palace of Darius) | (−70, +18) | 42 × 32 | +2.5 | Faces south, S portico, N rooms, 12 hall columns (3×4), S double stair, NW stair. |
| `hadish` | Hadish (Palace of Xerxes) | (+12, +62) | 48 × 62 | +6.0 (floor 18 m above the plain) | Highest palace, on the bedrock high point; 36-column hall, S balcony, N portico, W & E stairs. |
| `palace-h` | Palace H | (−58, +54) | 26 × 24 | +2.0 | Modest palace south of Tachara court (low detail). |
| `tripylon` east walk | — | — | — | — | Walk links Tripylon to Hundred Column Hall / Harem. |
| `treasury` | Treasury | (+86, +166) | 116 × 60 | +1.0 | SE corner; thick outer wall, NE entrance, interior columned halls. |
| `harem` | Harem of Xerxes | (−8, +164) | 68 × 58 | +0.8 | West of Treasury; courtyard, portico 2×4, hall 3×4, apartments. |
| `tombs` | Royal Tombs (Art. II & III) | (+176, −12) & (+176, +132) | 20 × 22 facade | y ≈ 34 | Carved into east cliff, facing west. |
| `fortifications` | Walls & towers | perimeter & ridge | — | — | South/E curtain, towers, NE gatehouse shell. |

## 3. Landscape

- **Royal Hill**: rises east of X = +150, height ~60–90 m, rocky pink-grey with
  talus slopes; cliff band around X = +165..+190 where tombs are carved.
- **Plain**: green/ochre field mosaic west and south, irrigated orchards with
  cypress and date palms, a narrow blue-green river band (Pulvar) far west,
  dusty processional road approaching the stairs from the west/north-west.
- **Distant mountains**: low-poly silhouettes on the west, north and south
  horizon to close the Marvdasht basin.
- **Gardens**: short cypress avenues inside terrace courts and along paths.

## 4. Route of the procession

Curve from the stair landing → Gate west door → Gate south door → Apadana
north forecourt → east side of Apadana → past Tripylon → Hundred Column Hall
north forecourt. Delegations walk this route in small groups; guards stand at
the Gate and stairways.

## 5. Camera presets (target, position)

- **Overview**: target (−15, 20, 0), position (−40, 190, 360) — whole terrace
  against the mountain with the plain behind the camera.
- **Gate**: target (−112, 22, −150), position (−192, 35, −222).
- **Apadana**: target (−70, 26, −62), position (−190, 56, 48) — three-quarter
  view of west/south facades.
- **Hundred Columns**: target (+62, 21, −46), position (+2, 32, −160).
- **Great Stairway**: target (−158, 7, −152), position (−232, 46, −212); six component camera presets are listed in `05-great-stairway.md`.
- **Tripylon**: target (+3, 16, 18), position (−15, 29, −40).
- **Tachara**: target (−70, 22, 18), position (−168, 46, 112).
- **Hadish**: target (12, 20, 66), position (−54, 34, 132).
- **Treasury**: target (92, 17, 158), position (20, 30, 96).
- **Harem**: target (−8, 20, 164), position (−118, 62, 292).
- **Royal Tombs**: target (166, 48, −10), position (96, 47, −34).
