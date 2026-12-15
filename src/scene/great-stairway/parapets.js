import { prismZ, prismX, addMerged } from './primitives.js';
import { lowerFloorAt, upperFloorProfile, spineBreaks } from './structure.js';

export function parapetRuns(cfg) {
  const { x, z } = cfg;
  const P = cfg.parapetThickness;
  const PH = cfg.parapetHeight;
  const runs = [];
  const constAt = (v) => () => v;

  for (const f of cfg.flights.filter((fl) => fl.stage === 'lower')) {
    const from = Math.min(f.startZ, f.endZ);
    const to = Math.max(f.startZ, f.endZ);
    runs.push({
      id: `${f.id}OuterParapet`, kind: 'flight-outer', axis: 'z', from, to,
      fixed: (x.xW + x.xL0) / 2, normal: [-1, 0],
      bottomAt: (zz) => lowerFloorAt(f, zz),
      topAt: (zz) => lowerFloorAt(f, zz) + PH,
      thickness: P, height: PH,
    });
  }

  const landN = cfg.landings.north;
  const landS = cfg.landings.south;
  const landTop = constAt(landN.topY);
  runs.push({
    id: 'NorthLandingNorthParapet', kind: 'landing', axis: 'x',
    from: x.xW, to: x.xE, fixed: z.zLandN0 + P / 2, normal: [0, -1],
    bottomAt: landTop, topAt: constAt(landN.topY + PH), thickness: P, height: PH,
  });
  runs.push({
    id: 'NorthLandingWestParapet', kind: 'landing', axis: 'z',
    from: z.zLandN0 + P, to: z.zLandN1, fixed: x.xW + P / 2, normal: [-1, 0],
    bottomAt: landTop, topAt: constAt(landN.topY + PH), thickness: P, height: PH,
  });
  runs.push({
    id: 'SouthLandingSouthParapet', kind: 'landing', axis: 'x',
    from: x.xW, to: x.xE, fixed: z.zLandS1 - P / 2, normal: [0, 1],
    bottomAt: landTop, topAt: constAt(landS.topY + PH), thickness: P, height: PH,
  });
  runs.push({
    id: 'SouthLandingWestParapet', kind: 'landing', axis: 'z',
    from: z.zLandS0, to: z.zLandS1 - P, fixed: x.xW + P / 2, normal: [-1, 0],
    bottomAt: landTop, topAt: constAt(landS.topY + PH), thickness: P, height: PH,
  });

  const breaks = spineBreaks(cfg);
  runs.push({
    id: 'SpineParapet', kind: 'spine', axis: 'z', from: breaks[0], to: breaks[breaks.length - 1], breaks,
    fixed: (x.xL1 + x.xU0) / 2, normal: [-1, 0],
    bottomAt: (zz) => upperFloorProfile(zz, cfg),
    topAt: (zz) => upperFloorProfile(zz, cfg) + PH,
    thickness: P, height: PH,
  });

  for (const f of cfg.flights.filter((fl) => fl.stage === 'upper')) {
    const from = Math.min(f.startZ, f.endZ);
    const to = Math.max(f.startZ, f.endZ);
    runs.push({
      id: `${f.id}EastParapet`, kind: 'flight-east', axis: 'z', from, to,
      fixed: (x.xU1 + x.xE) / 2, normal: [1, 0],
      bottomAt: (zz) => lowerFloorAt(f, zz),
      topAt: (zz) => lowerFloorAt(f, zz) + PH,
      thickness: P, height: PH,
    });
  }
  return runs;
}

export function buildParapets(group, cfg, mats, meta, runs) {
  const geos = [];
  for (const r of runs) {
    const half = r.thickness / 2;
    let geo;
    let box;
    if (r.axis === 'z') {
      const xMin = r.fixed - half;
      const xMax = r.fixed + half;
      const zs = r.breaks || [r.from, r.to];
      for (let i = 1; i < zs.length; i++) {
        geos.push(prismZ({
          z0: zs[i - 1], z1: zs[i], xMin, xMax,
          bottomAt: r.bottomAt, topAt: r.topAt,
        }));
      }
      const vals = zs.flatMap((zz) => [r.bottomAt(zz), r.topAt(zz)]);
      box = {
        name: r.id, kind: 'parapet', x0: xMin, x1: xMax,
        y0: Math.min(...vals), y1: Math.max(...vals), z0: r.from, z1: r.to,
      };
    } else {
      const zMin = r.fixed - half;
      const zMax = r.fixed + half;
      geo = prismX({
        x0: r.from, x1: r.to, zMin, zMax,
        bottomAt: r.bottomAt, topAt: r.topAt,
      });
      const vals = [r.bottomAt(r.from), r.bottomAt(r.to), r.topAt(r.from), r.topAt(r.to)];
      box = {
        name: r.id, kind: 'parapet', x0: r.from, x1: r.to,
        y0: Math.min(...vals), y1: Math.max(...vals), z0: zMin, z1: zMax,
      };
    }
    if (geo) geos.push(geo);
    meta.parapetBoxes.push(box);
    meta.solidBoxes.push(box);
  }
  const mesh = addMerged(group, geos, mats.walls, 'ParapetMasonry');
  group.userData.runCount = runs.length;
  group.userData.runIds = runs.map((r) => r.id);
  return mesh;
}
