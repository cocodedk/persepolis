import * as THREE from 'three';

/**
 * Smoke from the incense burners before the thrones and the fire stands in the halls: soft
 * puffs that rise, drift and fade on a loop. A burner or stand marks its smoke point with
 * markSmoke() on its group; buildSmoke() gathers every mark in world space once the scene is
 * built, and draws all the puffs as one set of soft points.
 */
const PUFFS = 10;
/** A puff's rise (m) and life (s), its sideways drift (m), and its drawn size (m). */
const PUFF = { rise: 2.2, life: 6, drift: 0.3, size: 1.1 };
const LOOK = { color: 0xd9d2c6, alpha: 0.7 };
/** Each source's loop starts this fraction later than the one before, so no two puff in step. */
const SOURCE_STAGGER = 0.37;
/** The soft round puff drawn at each point: a radial fade on a small canvas. */
const SPRITE_PX = 64;

/** Mark a smoke point at (x, y, z) in `group`'s own space. */
export function markSmoke(group, x, y, z) {
  (group.userData.smoke ??= []).push([x, y, z]);
}

function softDot() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE_PX;
  const ctx = canvas.getContext('2d');
  const r = SPRITE_PX / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
  return new THREE.CanvasTexture(canvas);
}

export function buildSmoke(scene) {
  scene.updateMatrixWorld(true);
  const sources = [];
  scene.traverse((o) => {
    for (const p of o.userData.smoke ?? []) sources.push(o.localToWorld(new THREE.Vector3(...p)));
  });
  const n = sources.length * PUFFS;
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const col = new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', col);
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color: LOOK.color, size: PUFF.size, map: softDot(), vertexColors: true, transparent: true, depthWrite: false,
  }));
  points.name = 'smoke';
  points.frustumCulled = false;
  scene.add(points);

  function update(elapsed) {
    sources.forEach((s, i) => {
      for (let k = 0; k < PUFFS; k++) {
        const t = (elapsed / PUFF.life + k / PUFFS + i * SOURCE_STAGGER) % 1;
        const sway = Math.sin(t * Math.PI * 2 + i) * PUFF.drift * t;
        const j = i * PUFFS + k;
        pos.setXYZ(j, s.x + sway, s.y + t * PUFF.rise, s.z + sway / 2);
        col.setW(j, LOOK.alpha * Math.sin(Math.PI * t));
      }
    });
    pos.needsUpdate = true;
    col.needsUpdate = true;
  }
  update(0);
  return { points, update };
}
