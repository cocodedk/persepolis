import * as THREE from 'three';
import { boxGeo, mergeGeos, makeMesh, UV_TILE } from './primitives.js';

function flightRng(seed, id) {
  let s = (seed ^ [...id].reduce((a, c) => a + c.charCodeAt(0) * 131, 0)) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Real stepped geometry: every riser and tread is a box. */
export function flightStepGeometry(flight, cfg) {
  const rand = flightRng(cfg.seed, flight.id);
  const geos = [];
  const xCenter = (flight.x0 + flight.x1) / 2;
  for (const block of flight.blocks) {
    // Four-or-five-step hewn blocks get a restrained tone shift so the
    // individual carved blocks read without decorative patterning.
    const tone = 0.93 + rand() * 0.07;
    const warm = (rand() - 0.5) * 0.025;
    for (let s = 0; s < block.stepCount; s++) {
      const i = block.startStep + s;
      const h = (i + 1) * flight.riser;
      const geo = boxGeo(flight.width, h, cfg.treadDepth, UV_TILE);
      const zCenter = flight.startZ + flight.dirZ * (i + 0.5) * cfg.treadDepth;
      geo.translate(xCenter, flight.baseY + h / 2, zCenter);
      const count = geo.attributes.position.count;
      const colors = new Float32Array(count * 3);
      for (let v = 0; v < count; v++) {
        colors[v * 3] = Math.min(1, tone + warm);
        colors[v * 3 + 1] = tone;
        colors[v * 3 + 2] = Math.max(0, tone - warm * 0.6);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geos.push(geo);
    }
  }
  return mergeGeos(geos, true);
}

export function buildFlight(group, flight, cfg, material) {
  const geo = flightStepGeometry(flight, cfg);
  const mesh = makeMesh(geo, material, `${flight.id}Steps`);
  mesh.userData.stairwayPart = 'flightSteps';
  mesh.userData.flightId = flight.id;
  mesh.userData.stepCount = flight.stepCount;
  mesh.userData.blocks = flight.blocks.map((b) => ({ ...b }));
  group.add(mesh);
  group.userData.flight = {
    id: flight.id,
    side: flight.side,
    stage: flight.stage,
    x0: flight.x0,
    x1: flight.x1,
    startZ: flight.startZ,
    endZ: flight.endZ,
    dirZ: flight.dirZ,
    baseY: flight.baseY,
    topY: flight.topY,
    stepCount: flight.stepCount,
    riser: flight.riser,
    run: flight.run,
    blockCount: flight.blocks.length,
    blocks: flight.blocks.map((b) => ({ ...b })),
    directionOfAscent: [0, flight.dirZ],
  };
  return mesh;
}
