import { boxFromBounds, prismZ, addMerged } from './primitives.js';

export function lowerFloorAt(flight, z) {
  const t = (z - flight.startZ) / (flight.endZ - flight.startZ);
  return flight.baseY + Math.max(0, Math.min(1, t)) * (flight.topY - flight.baseY);
}

export function upperFloorProfile(z, cfg) {
  const { zLandN1, zTop0, zTop1, zLandS0 } = cfg.z;
  const { lowerRise, totalRise } = cfg;
  if (z <= zLandN1) return lowerRise;
  if (z <= zTop0) {
    const t = (z - zLandN1) / (zTop0 - zLandN1);
    return lowerRise + t * (totalRise - lowerRise);
  }
  if (z <= zTop1) return totalRise;
  if (z <= zLandS0) {
    const t = (z - zTop1) / (zLandS0 - zTop1);
    return totalRise - t * (totalRise - lowerRise);
  }
  return lowerRise;
}

// The spine follows upperFloorProfile, which bends at these z values:
// one straight prism per segment keeps its top on the profile.
export function spineBreaks(cfg) {
  const { zLandN1, zTop0, zTop1, zLandS0 } = cfg.z;
  return [zLandN1, zTop0, zTop1, zLandS0].sort((a, b) => a - b);
}

export function buildGroundApproach(group, cfg, mats, meta) {
  const a = cfg.groundApproach;
  const main = boxFromBounds(a.x0, a.x1, a.bottomY, a.topY, Math.min(a.z0, a.z1), Math.max(a.z0, a.z1));
  const tongueZ0 = Math.min(a.tongueZ0, a.tongueZ1);
  const tongueZ1 = Math.max(a.tongueZ0, a.tongueZ1);
  const tongue = boxFromBounds(a.tongueX0, a.tongueX1, a.bottomY, a.topY, tongueZ0, tongueZ1);
  const mesh = addMerged(group, [main, tongue], mats.polished, 'GroundPavement', { cast: false });
  group.userData.bounds = { ...a };
  meta.pavement = { ...a };
  return mesh;
}

export function buildLandingFloors(groups, cfg, mats, meta) {
  const out = {};
  for (const key of ['north', 'south', 'upper']) {
    const l = cfg.landings[key];
    const group = groups[l.id];
    const z0 = Math.min(l.z0, l.z1);
    const z1 = Math.max(l.z0, l.z1);
    const geo = boxFromBounds(l.x0, l.x1, l.bottomY, l.topY, z0, z1);
    const mesh = addMerged(group, [geo], mats.polished, `${l.id}Floor`);
    group.userData.landing = { ...l, z0, z1, horizontal: true };
    meta.solidBoxes.push({
      name: `${l.id}Floor`, kind: 'landingFloor',
      x0: l.x0, x1: l.x1, y0: l.bottomY, y1: l.topY, z0, z1,
    });
    out[key] = mesh;
  }
  return out;
}

export function buildSupportingMasonry(group, cfg, mats, meta) {
  const { x, z } = cfg;
  const boxes = [];
  const add = (name, x0, x1, y0, y1, zA, zB) => {
    const z0 = Math.min(zA, zB);
    const z1 = Math.max(zA, zB);
    boxes.push({ geo: boxFromBounds(x0, x1, y0, y1, z0, z1), name, x0, x1, y0, y1, z0, z1 });
  };
  // Massive masonry beneath the upper flights.
  for (const f of cfg.flights.filter((fl) => fl.stage === 'upper')) {
    add(`${f.id}Support`, f.x0, f.x1, cfg.groundY, cfg.lowerRise, f.startZ, f.endZ);
  }
  // Solid podium under each intermediate landing.
  for (const key of ['north', 'south']) {
    const l = cfg.landings[key];
    add(`${l.id}Support`, l.x0, l.x1, cfg.groundY, l.bottomY, l.z0, l.z1);
  }
  // Solid retaining mass under the shared upper landing.
  const u = cfg.landings.upper;
  add(`${u.id}Support`, u.supportX0, u.supportX1, cfg.groundY, u.bottomY, u.z0, u.z1);
  const geos = boxes.map((b) => b.geo);
  const mesh = addMerged(group, geos, mats.walls, 'SupportingMasonryMass');
  for (const b of boxes) {
    meta.solidBoxes.push({
      name: b.name, kind: 'support',
      x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: b.z0, z1: b.z1,
    });
  }
  group.userData.boxCount = boxes.length;
  return mesh;
}

export function buildRetainingWalls(group, cfg, mats, meta) {
  const { x, z } = cfg;
  const geos = [];
  const box = (name, x0, x1, y0, y1, z0, z1) => {
    meta.solidBoxes.push({ name, kind: 'retainingWall', x0, x1, y0, y1, z0, z1 });
  };
  // Outer west retaining walls beneath the lower flight parapets.
  for (const f of cfg.flights.filter((fl) => fl.stage === 'lower')) {
    const za = Math.min(f.startZ, f.endZ);
    const zb = Math.max(f.startZ, f.endZ);
    geos.push(prismZ({
      z0: za, z1: zb, xMin: x.xW, xMax: x.xL0,
      bottomAt: cfg.groundY,
      topAt: (zz) => Math.max(cfg.groundY + 0.02, lowerFloorAt(f, zz)),
    }));
    box(`${f.id}OuterRetainingWall`, x.xW, x.xL0, cfg.groundY, f.topY, za, zb);
  }
  // Spine retaining wall between the two flight bands.
  const breaks = spineBreaks(cfg);
  const spineZ0 = breaks[0];
  const spineZ1 = breaks[breaks.length - 1];
  for (let i = 1; i < breaks.length; i++) {
    geos.push(prismZ({
      z0: breaks[i - 1], z1: breaks[i], xMin: x.xL1, xMax: x.xU0,
      bottomAt: cfg.groundY,
      topAt: (zz) => upperFloorProfile(zz, cfg),
    }));
  }
  box('SpineRetainingWall', x.xL1, x.xU0, cfg.groundY, cfg.totalRise, spineZ0, spineZ1);
  // East retaining wall between the upper flights and the terrace wall.
  for (const f of cfg.flights.filter((fl) => fl.stage === 'upper')) {
    const za = Math.min(f.startZ, f.endZ);
    const zb = Math.max(f.startZ, f.endZ);
    geos.push(prismZ({
      z0: za, z1: zb, xMin: x.xU1, xMax: x.xE,
      bottomAt: cfg.groundY,
      topAt: (zz) => Math.max(cfg.groundY + 0.02, lowerFloorAt(f, zz)),
    }));
    box(`${f.id}EastRetainingWall`, x.xU1, x.xE, cfg.groundY, f.topY, za, zb);
  }
  const mesh = addMerged(group, geos, mats.walls, 'RetainingWallMasonry');
  group.userData.wallCount = geos.length;
  return mesh;
}
