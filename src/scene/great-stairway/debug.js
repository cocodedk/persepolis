import * as THREE from 'three';

export function getStairwayCameraPresets(cfg) {
  const { x, z } = cfg;
  const cx = (x.xW + x.xE) / 2;
  const span = Math.max(z.zLandS1 - z.zLandN0, 80) * 1.12;
  return {
    'orthographic-top': {
      orthographic: true, position: [cx, 160, z.zC], target: [cx, 0, z.zC],
      up: [0, 0, -1], viewHeight: span, near: 0.1, far: 500,
    },
    'western-frontal': {
      position: [x.xW - 92, 18, z.zC], target: [cx, 6.5, z.zC], fov: 42,
    },
    'northwestern-aerial': {
      position: [x.xW - 76, 48, z.zLandN0 - 36], target: [cx, 4.5, z.zC], fov: 44,
    },
    'southwestern-aerial': {
      position: [x.xW - 76, 48, z.zLandS1 + 36], target: [cx, 4.5, z.zC], fov: 44,
    },
    'ground-visitor': {
      position: [x.XL, 1.7, z.zC], target: [x.XL, cfg.lowerRise * 0.62, z.zLNEnd], fov: 58,
    },
    'upper-landing-west': {
      position: [x.terraceEdgeX - 1.2, cfg.totalRise + 1.7, z.zC],
      target: [x.xW - 26, cfg.lowerRise + 0.6, z.zC], fov: 55,
    },
  };
}

function lineMat(color, opacity = 1) {
  return new THREE.LineBasicMaterial({
    color, transparent: opacity < 1, opacity, depthTest: false,
  });
}

function addSegments(group, pts, color, opacity = 1) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const line = new THREE.LineSegments(geo, lineMat(color, opacity));
  line.renderOrder = 20;
  group.add(line);
  return line;
}

function addRect(group, x0, x1, z0, z1, y, color) {
  const a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1];
  return addSegments(group, [...a, ...b, ...b, ...c, ...c, ...d, ...d, ...a], color);
}

function makeLabel(text, color) {
  if (typeof document === 'undefined') return null;
  const css = '#' + Number(color).toString(16).padStart(6, '0');
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = 'bold 50px sans-serif';
  ctx.font = font;
  const textW = Math.ceil(ctx.measureText(text).width);
  c.width = Math.max(180, textW + 48);
  c.height = 92;
  ctx.font = font;
  ctx.fillStyle = 'rgba(14,16,20,0.86)';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = css;
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);
  ctx.fillStyle = css;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthTest: false,
  }));
  const h = 1.75;
  sprite.scale.set(h * (c.width / c.height), h, 1);
  sprite.renderOrder = 30;
  return sprite;
}

function addLabel(group, text, color, x, y, z) {
  const sprite = makeLabel(text, color);
  if (!sprite) return null;
  sprite.position.set(x, y, z);
  group.add(sprite);
  return sprite;
}

function addArrow(group, origin, dir, length, color, yUp = 0) {
  const arrow = new THREE.ArrowHelper(
    new THREE.Vector3(...dir).normalize(),
    new THREE.Vector3(origin[0], origin[1] + yUp, origin[2]),
    length, color, 1.15, 0.62
  );
  arrow.line.material.depthTest = false;
  arrow.line.material.transparent = true;
  arrow.line.renderOrder = 22;
  group.add(arrow);
  return arrow;
}

function addHumanReference(group, cfg) {
  const fig = new THREE.Group();
  fig.name = 'HumanReference175';
  const mat = new THREE.MeshStandardMaterial({ color: 0xc94c3b, roughness: 0.8 });
  const add = (geo, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    fig.add(m);
  };
  const legGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.75, 8);
  add(legGeo, -0.10, 0.375, 0);
  add(legGeo, 0.10, 0.375, 0);
  add(new THREE.CylinderGeometry(0.24, 0.20, 0.66, 10), 0, 1.08, 0);
  add(new THREE.SphereGeometry(0.17, 10, 8), 0, 1.58, 0);
  fig.position.set(cfg.x.xW - 3.0, cfg.groundY, cfg.z.zC + 1.2);
  fig.userData.heightMetres = 1.75;
  fig.userData.baseY = cfg.groundY;
  fig.userData.topY = cfg.groundY + 1.75;
  group.add(fig);
  return fig;
}

export function buildDebugOverlay(root, cfg) {
  const g = new THREE.Group();
  g.name = 'Debug';
  g.userData.isDebug = true;
  const { x, z } = cfg;
  const gridY = cfg.groundY + 0.05;
  const gx0 = Math.floor(x.xW - cfg.groundApproachDepth);
  const gx1 = Math.ceil(x.terraceEdgeX + 2);
  const gz0 = Math.floor(z.zLandN0 - 2);
  const gz1 = Math.ceil(z.zLandS1 + 2);
  const gridPts = [];
  for (let gx = gx0; gx <= gx1; gx++) gridPts.push(gx, gridY, gz0, gx, gridY, gz1);
  for (let gz = gz0; gz <= gz1; gz++) gridPts.push(gx0, gridY, gz, gx1, gridY, gz);
  const grid = addSegments(g, gridPts, 0x52a8ff, 0.38);
  grid.name = 'OneMetreGrid';

  // Symmetry centreline (east-west axis of mirror symmetry).
  const centre = addSegments(g, [
    gx0 - 2, gridY + 0.04, z.zC, x.terraceEdgeX + 4, gridY + 0.04, z.zC,
  ], 0xffd54f);
  centre.name = 'StaircaseCentreline';

  for (const f of cfg.flights) {
    addRect(g, f.x0, f.x1, Math.min(f.startZ, f.endZ), Math.max(f.startZ, f.endZ),
      f.baseY + 0.08, 0xff9f1c);
    const midZ = (f.startZ + f.endZ) / 2;
    const midY = (f.baseY + f.topY) / 2;
    addLabel(g, `${f.side === 'north' ? 'North' : 'South'} ${f.stage} · ${f.stepCount} steps`,
      0xffb347, (f.x0 + f.x1) / 2, midY + 2.0, midZ);
    addArrow(g, [(f.x0 + f.x1) / 2, midY, f.startZ], [0, 0, f.dirZ], f.run * 0.42, 0x8dff57, 0.55);
  }
  for (const key of ['north', 'south', 'upper']) {
    const l = cfg.landings[key];
    addRect(g, l.x0, l.x1, Math.min(l.z0, l.z1), Math.max(l.z0, l.z1), l.topY + 0.05, 0x33e6ff);
  }
  addLabel(g, `${cfg.lowerStepCount} steps`, 0xffd54f, x.XL, cfg.lowerRise + 1.9, z.zLNEnd - 2.0);
  addLabel(g, `${cfg.upperStepCount} steps`, 0xffd54f, x.XU, (cfg.lowerRise + cfg.totalRise) / 2 + 2.2, z.zUNEnd - 4.0);
  addLabel(g, `0.00 m ground`, 0x8dff57, x.XL, 1.9, z.zC - 1.5);
  addLabel(g, `${cfg.lowerRise.toFixed(2)} m landing`, 0x33e6ff, x.XL - 0.5, cfg.lowerRise + 2.1, z.zLandN0 + 3.5);
  addLabel(g, `${cfg.totalRise.toFixed(2)} m upper landing`, 0xffd54f, x.XU, cfg.totalRise + 2.6, z.zC - 2.0);
  // Landing crossing arrows, pointing east, then the terrace exit.
  for (const side of ['north', 'south']) {
    const sign = side === 'north' ? -1 : 1;
    const edgeZ = side === 'north' ? z.zLNEnd : z.zLSEnd;
    addArrow(g, [x.XL, cfg.lowerRise, edgeZ + sign * cfg.turnZ], [1, 0, 0],
      Math.abs(x.XU - x.XL), 0x8dff57, 0.8);
  }
  addArrow(g, [x.XU, cfg.totalRise, z.zC], [1, 0, 0], x.terraceEdgeX - x.XU + 3, 0x8dff57, 0.8);
  addHumanReference(g, cfg);
  root.add(g);
  root.userData.debugGroup = g;
  return g;
}
