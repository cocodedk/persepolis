import * as THREE from 'three';

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function speckle(ctx, w, h, rand, count, alpha, maxSize) {
  for (let i = 0; i < count; i++) {
    const a = alpha * (0.25 + rand() * 0.75);
    ctx.fillStyle = rand() > 0.48
      ? `rgba(248,242,229,${a})`
      : `rgba(84,74,58,${a})`;
    const s = 0.7 + rand() * maxSize;
    ctx.fillRect(rand() * w, rand() * h, s, s);
  }
}

function baseLimestone(ctx, w, h, rand) {
  ctx.fillStyle = '#c8bfae';
  ctx.fillRect(0, 0, w, h);
  // Soft cloudy mottling, kept low-contrast so the stone stays restrained.
  for (let i = 0; i < 46; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 24 + rand() * 92;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = rand() > 0.5;
    g.addColorStop(0, light ? 'rgba(244,238,226,0.08)' : 'rgba(122,110,92,0.055)');
    g.addColorStop(1, 'rgba(200,191,174,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function makeLimestoneGrainTexture(seed = 330) {
  const size = 384;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const rand = rng(seed);
  baseLimestone(ctx, size, size, rand);
  speckle(ctx, size, size, rand, 2600, 0.075, 2.1);
  // Fine horizontal sedimentary flecks.
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = `rgba(82,77,69,${0.025 + rand() * 0.03})`;
    ctx.fillRect(rand() * size, rand() * size, 20 + rand() * 80, 0.8 + rand());
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function makeLimestoneAshlarTexture(seed = 331) {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const rand = rng(seed);
  baseLimestone(ctx, size, size, rand);
  const rows = 4;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    let x = r % 2 === 0 ? 0 : -70 - rand() * 60;
    while (x < size) {
      const bw = 104 + rand() * 86;
      const tone = 190 + Math.floor(rand() * 24);
      const warm = Math.floor(rand() * 5);
      ctx.fillStyle = `rgba(${tone + 8 + warm},${tone + 1},${tone - 14},0.62)`;
      ctx.fillRect(x + 1.5, r * rh + 1.5, bw - 3, rh - 3);
      // Tight dry joint, with a faint lit arris.
      ctx.strokeStyle = 'rgba(92,80,62,0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 0.8, r * rh + 0.8, bw - 1.6, rh - 1.6);
      ctx.strokeStyle = 'rgba(246,240,228,0.22)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x + 3, r * rh + 2.5);
      ctx.lineTo(x + bw - 3, r * rh + 2.5);
      ctx.stroke();
      x += bw;
    }
    ctx.strokeStyle = 'rgba(86,75,58,0.30)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(size, r * rh);
    ctx.stroke();
  }
  speckle(ctx, size, size, rand, 1900, 0.065, 2.0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function createStairwayMaterials(cfg) {
  const hasDom = typeof document !== 'undefined';
  const grain = hasDom ? makeLimestoneGrainTexture(cfg.seed) : null;
  const ashlar = hasDom
    ? (cfg.enableMasonryJoints ? makeLimestoneAshlarTexture(cfg.seed + 1) : makeLimestoneGrainTexture(cfg.seed + 1))
    : null;
  const standard = (opts) => new THREE.MeshStandardMaterial({
    roughness: 0.88, metalness: 0, ...opts,
  });
  return {
    walls: standard({ map: ashlar, color: 0xefe9dc, roughness: 0.9 }),
    steps: standard({ map: grain, color: 0xeee7da, roughness: 0.88, vertexColors: true }),
    trim: standard({ map: grain, color: 0xefe9dc, roughness: 0.86 }),
    polished: standard({ map: grain, color: 0xe9e2d4, roughness: 0.82 }),
  };
}
