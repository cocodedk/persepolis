import * as THREE from 'three';
import { PLAN, TERRACE } from '../../config/constants.js';
import {
  addBox, addPlatform, addWallWithOpenings, addDoorway, addCrenellations, addFlight, reliefPanel,
} from '../elements/architecture.js';
import { createColumnField, range } from '../elements/column.js';

/** Hall columns sit clear of the side walls (inner faces at 5.5 m from the axis). */
const COL_SPACING_X = 4.4;
/** South-facade relief panels stay on the wall: from the door frame to just short of the corner (7.3 m). */
const RELIEF_INNER = 2.8;
const RELIEF_OUTER = 7.0;
/** The south wall's face is this far from its centre line; reliefs sit just proud of it. */
const WALL_FACE = 0.8;
const RELIEF_GAP = 0.02;
/**
 * Iranica: "alternately smaller and larger crenellations, each of which was crowned
 * with a pair of large bull horns". Scales, spacing and horn size are estimates.
 */
const BATTLEMENT = { half: 8.8, step: 2.2, large: 0.85, small: 0.5 };
/** Merlon height and depth at scale 1 (elements/architecture.js). */
const MERLON_H = 1.9;
const MERLON_D = 0.55;
/**
 * Bull horn at merlon scale 1: rises outward, then turns up and in (a crescent), tapering to
 * a point. `apart` + `r` stays inside the 0.4 m top tier; `sink` beds the root in the stone.
 */
const HORN = {
  apart: 0.12, r: 0.07, tip: 0.15, sink: 0.06,
  bend: [0.25, 0.2], end: [0.18, 0.55], segments: 7, sides: 5,
};

/** Palace H — modest palace south of the Tachara court. */
export function buildPalaceH(scene, mats) {
  const g = new THREE.Group();
  g.name = 'palace-h';
  g.userData.monumentId = 'palace-h';
  scene.add(g);
  const cx = PLAN.palaceH.x; // -58
  const cz = PLAN.palaceH.z; // 54
  const baseY = TERRACE.topY;
  const floorY = baseY + 2;
  const plazaY = baseY + 0.16;
  const half = 6.4;
  const colH = 8;
  const wallH = 8.2;

  addPlatform(g, { x: cx, z: cz, w: 26, d: 24, topY: floorY, baseY, mat: mats.stone, tile: 5 });
  addWallWithOpenings(g, {
    axis: 'x', fixed: cz - half, from: cx - half - 0.8, to: cx + half + 0.8,
    thickness: 1.6, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 3.2, height: 5.8 }],
  });
  addWallWithOpenings(g, {
    axis: 'x', fixed: cz + half, from: cx - half - 0.8, to: cx + half + 0.8,
    thickness: 1.6, height: wallH, baseY: floorY, mat: mats.stone,
    openings: [{ center: cx, width: 4.2, height: 6 }],
  });
  addBox(g, 1.8, wallH, half * 2 + 1.6, mats.stone, cx - half, floorY + wallH / 2, cz, 4);
  addBox(g, 1.8, wallH, half * 2 + 1.6, mats.stone, cx + half, floorY + wallH / 2, cz, 4);
  const pts = [];
  for (const z of range(cz, 2, 6.4)) {
    for (const x of range(cx, 3, COL_SPACING_X)) pts.push([x, floorY, z]);
  }
  createColumnField(g, { points: pts, height: colH, mats, shaftMat: mats.columnWoodOchre, capScale: 0.55 });
  addDoorway(g, {
    x: cx, y: floorY, z: cz + half + 0.85, width: 4.2, height: 6, rotY: 0,
    mats, door: 'gold', depth: 0.5,
  });
  addDoorway(g, {
    x: cx, y: floorY, z: cz - half - 0.85, width: 3.2, height: 5.8, rotY: Math.PI,
    mats, door: 'open', depth: 0.5, cornice: false,
  });
  // Gift-bearing delegations on the south facade (Palace H was famed for them)
  const reliefZ = cz + half + WALL_FACE + RELIEF_GAP;
  reliefPanel(g, { x: cx - RELIEF_OUTER, y: floorY + 1.3, z: reliefZ }, { x: cx - RELIEF_INNER, y: floorY + 1.3, z: reliefZ }, 3.0, mats.relief_delegations);
  reliefPanel(g, { x: cx + RELIEF_INNER, y: floorY + 1.3, z: reliefZ }, { x: cx + RELIEF_OUTER, y: floorY + 1.3, z: reliefZ }, 3.0, mats.relief_delegations);
  const roofBottom = floorY + colH;
  addBox(g, 17.6, 0.65, 17.6, mats.roof, cx, roofBottom + 0.325, cz, 4).userData.roof = true;
  addBattlements(g, mats, cx, cz, roofBottom + 0.65);
  // South stair: two flights rise toward a central landing
  const rise = floorY - plazaY;
  const run = 4.5;
  const landingW = 9;
  const foot = landingW / 2 + run;
  addFlight(g, { length: run, width: 8, height: rise, steps: 20, mat: mats.stone, origin: [cx - foot, plazaY, cz + 13.2], rotY: 0 });
  addFlight(g, { length: run, width: 8, height: rise, steps: 20, mat: mats.stone, origin: [cx + foot, plazaY, cz + 13.2], rotY: Math.PI });
  addBox(g, landingW, rise, 8, mats.stone, cx, plazaY + rise / 2, cz + 13.2, 4);
  return g;
}

/** Alternating large and small merlons round the roof, each crowned with a pair of horns. */
function addBattlements(g, mats, cx, cz, y) {
  const { half, step } = BATTLEMENT;
  const rows = { large: [], small: [] };
  const horns = [];
  const n = Math.round((2 * half) / step);
  for (const [ax, az, along] of [[0, -1, 'x'], [0, 1, 'x'], [-1, 0, 'z'], [1, 0, 'z']]) {
    for (let i = 0; i < n; i++) {
      const t = -half + step * (i + 0.5);
      const x = cx + (along === 'x' ? t : ax * half);
      const z = cz + (along === 'z' ? t : az * half);
      const size = i % 2 ? 'small' : 'large';
      const [dx, dz] = along === 'x' ? [0.3, 0] : [0, 0.3];
      rows[size].push({ x1: x - dx, z1: z - dz, x2: x + dx, z2: z + dz, y });
      const sc = BATTLEMENT[size];
      const inset = (MERLON_D * sc) / 2;
      horns.push({ x: x - ax * inset, z: z - az * inset, along, sc, top: y + MERLON_H * sc });
    }
  }
  for (const size of ['large', 'small']) {
    addCrenellations(g, rows[size], mats.stoneTrim, { scale: BATTLEMENT[size], inset: true }).userData.roof = true;
  }
  const mesh = new THREE.InstancedMesh(hornGeometry(), mats.stoneTrim, horns.length * 2);
  const dummy = new THREE.Object3D();
  let k = 0;
  for (const h of horns) {
    // The horn curls along local +x; turning it by pi gives its mirror twin.
    const base = h.along === 'x' ? 0 : -Math.PI / 2;
    for (const s of [-1, 1]) {
      const off = s * HORN.apart * h.sc;
      dummy.position.set(h.x + (h.along === 'x' ? off : 0), h.top - HORN.sink * h.sc, h.z + (h.along === 'z' ? off : 0));
      dummy.rotation.set(0, base + (s < 0 ? Math.PI : 0), 0);
      dummy.scale.setScalar(h.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(k++, dummy.matrix);
    }
  }
  mesh.userData.roof = true;
  g.add(mesh);
}

/** One crescent horn: a tube along a bezier, narrowing from root radius to tip. */
function hornGeometry() {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(...HORN.bend, 0),
    new THREE.Vector3(...HORN.end, 0),
  );
  const { segments, sides } = HORN;
  const geo = new THREE.TubeGeometry(curve, segments, HORN.r, sides, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const centre = curve.getPointAt(t);
    const taper = 1 - (1 - HORN.tip) * t;
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j;
      v.fromBufferAttribute(pos, n).sub(centre).multiplyScalar(taper).add(centre);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
