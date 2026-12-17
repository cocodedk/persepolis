import * as THREE from 'three';
import { seededRng } from './math.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finish(canvas, { repeat = [1, 1], srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return tex;
}

function speckle(ctx, w, h, rng, count, alpha, size = 2) {
  for (let i = 0; i < count; i++) {
    const a = alpha * (0.3 + rng() * 0.7);
    ctx.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(30,24,18,${a})`;
    const s = 1 + rng() * size;
    ctx.fillRect(rng() * w, rng() * h, s, s);
  }
}

/** Ashlar limestone with courses and staggered joints; tile = 4 m. */
export function makeAshlarTexture(seed = 7) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#c9c0ae';
  ctx.fillRect(0, 0, w, h);
  const rows = 4;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 96;
    for (let x = -offset; x < w; x += 192) {
      const tone = 188 + Math.floor(rng() * 26);
      ctx.fillStyle = `rgb(${tone + 8},${tone + 1},${tone - 14})`;
      ctx.fillRect(x + 2, r * rowH + 2, 188, rowH - 4);
    }
    ctx.strokeStyle = 'rgba(74,64,50,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, r * rowH);
    ctx.lineTo(w, r * rowH);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(74,64,50,0.3)';
  ctx.lineWidth = 2;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 96;
    for (let x = -offset; x < w; x += 192) {
      ctx.beginPath();
      ctx.moveTo(x, r * rowH);
      ctx.lineTo(x, (r + 1) * rowH);
      ctx.stroke();
    }
  }
  speckle(ctx, w, h, rng, 1400, 0.08, 3);
  return finish(c);
}

export function makeMudbrickTexture(seed = 13) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#c3aa86';
  ctx.fillRect(0, 0, w, h);
  const rows = 8;
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 64;
    for (let x = -off; x < w; x += 128) {
      const t = 170 + Math.floor(rng() * 35);
      ctx.fillStyle = `rgb(${t + 10},${t - 5},${t - 28})`;
      ctx.fillRect(x + 2, r * rh + 2, 124, rh - 4);
    }
    ctx.strokeStyle = 'rgba(80,55,30,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(w, r * rh);
    ctx.stroke();
  }
  speckle(ctx, w, h, rng, 1600, 0.09, 2.5);
  return finish(c);
}

export function makePavingTexture(seed = 21) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#bfb39d';
  ctx.fillRect(0, 0, w, h);
  const n = 4;
  const s = w / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const t = 176 + Math.floor(rng() * 24);
      ctx.fillStyle = `rgb(${t + 6},${t},${t - 16})`;
      ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
    }
  }
  speckle(ctx, w, h, rng, 1200, 0.07, 2);
  return finish(c);
}

export function makeFluteTexture() {
  const c = makeCanvas(256, 32);
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x++) {
    const t = 0.5 + 0.5 * Math.sin((x / 256) * Math.PI * 2 * 8);
    const v = Math.round(188 + t * 34);
    ctx.fillStyle = `rgb(${v},${v - 4},${v - 14})`;
    ctx.fillRect(x, 0, 1, 32);
  }
  return finish(c, { repeat: [1, 1] });
}

export function makeGroundTexture(seed = 31) {
  const w = 1024;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#9e976c';
  ctx.fillRect(0, 0, w, h);
  const palette = ['#7c8e58', '#8a9a5e', '#a39c63', '#b6a26a', '#c0aa76', '#6f8650', '#98965e', '#b89f68', '#829458', '#b5a778'];
  const cols = 12;
  const rows = 12;
  const cw = w / cols;
  const ch = h / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const p = new Path2D();
      const jx = (rng() - 0.5) * 14;
      const jy = (rng() - 0.5) * 14;
      p.moveTo(x * cw + jx, y * ch + jy);
      p.lineTo((x + 1) * cw - 2, y * ch + (rng() - 0.5) * 10);
      p.lineTo((x + 1) * cw - 2, (y + 1) * ch - 2);
      p.lineTo(x * cw + (rng() - 0.5) * 10, (y + 1) * ch - 2);
      p.closePath();
      ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
      ctx.fill(p);
      ctx.strokeStyle = 'rgba(60,50,30,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke(p);
    }
  }
  // dusty roads and orchard dots
  ctx.strokeStyle = 'rgba(196,174,134,0.85)';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.bezierCurveTo(320, 520, 540, 580, 760, 520);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(620, 0);
  ctx.quadraticCurveTo(700, 400, 640, 1024);
  ctx.stroke();
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(58,84,46,${0.3 + rng() * 0.4})`;
    ctx.beginPath();
    ctx.arc(rng() * w, rng() * h, 2 + rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  speckle(ctx, w, h, rng, 800, 0.05, 3);
  return finish(c, { repeat: [3, 3] });
}

/** Glazed-brick frieze: rosettes, palmettes and step merlons on lapis ground. */
export function makeGlazeTexture(seed = 41) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#17436e';
  ctx.fillRect(0, 0, w, h);
  // border bands
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillRect(0, h - 26, w, 26);
  ctx.fillStyle = '#2c9299';
  ctx.fillRect(0, 30, w, 10);
  ctx.fillRect(0, h - 40, w, 10);
  // merlon / stepped teeth strip
  ctx.fillStyle = '#e5d6ad';
  for (let x = 0; x < w; x += 64) {
    ctx.fillRect(x + 8, 52, 40, 12);
    ctx.fillRect(x + 16, 64, 24, 12);
    ctx.fillRect(x + 24, 76, 8, 10);
  }
  // rosette grid
  const palette = ['#e7c96e', '#d8e6e0', '#e08f4d', '#5cc0c4'];
  for (let iy = 0; iy < 4; iy++) {
    for (let ix = 0; ix < 4; ix++) {
      const cx = 64 + ix * 128 + (iy % 2) * 0;
      const cy = 166 + iy * 80;
      const base = palette[(ix + iy) % palette.length];
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.fillStyle = base;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 11, 7, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#17436e';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // palmettes / lotus row
  for (let x = 0; x < w; x += 128) {
    ctx.fillStyle = '#d8e6e0';
    ctx.beginPath();
    ctx.moveTo(x + 64, 150);
    ctx.quadraticCurveTo(x + 40, 120, x + 48, 100);
    ctx.quadraticCurveTo(x + 64, 118, x + 64, 132);
    ctx.quadraticCurveTo(x + 72, 108, x + 92, 96);
    ctx.quadraticCurveTo(x + 90, 126, x + 64, 150);
    ctx.fill();
  }
  speckle(ctx, w, h, rng, 300, 0.06, 2);
  return finish(c);
}

/** Gold door leaves with panels and rosettes. */
export function makeDoorTexture() {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#b98c34');
  grad.addColorStop(0.5, '#e7c56b');
  grad.addColorStop(1, '#9e7427');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#6d4c14';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    ctx.strokeRect(26, 20 + i * 108, w - 52, 96);
    ctx.beginPath();
    ctx.arc(w / 2, 20 + i * 108 + 48, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  const rg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 160);
  rg.addColorStop(0, 'rgba(255,240,190,0.35)');
  rg.addColorStop(1, 'rgba(60,40,5,0.25)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);
  return finish(c);
}

/** Royal banner with winged-disc emblem. */
export function makeBannerTexture() {
  const w = 256;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6d1f2b';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d1a94f';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = '#d1a94f';
  ctx.beginPath();
  ctx.arc(w / 2, 150, 30, 0, Math.PI * 2);
  ctx.fill();
  // wings
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + dir * 26, 132 + i * 12);
      ctx.lineTo(w / 2 + dir * (116 - i * 12), 110 + i * 16);
      ctx.lineTo(w / 2 + dir * (104 - i * 15), 132 + i * 16);
      ctx.closePath();
      ctx.fill();
    }
  }
  // tail feathers
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 - 14 + i * 14, 190);
    ctx.lineTo(w / 2 - 22 + i * 22, 272);
    ctx.lineTo(w / 2 - 4 + i * 12, 250);
    ctx.closePath();
    ctx.fill();
  }
  // lowered hands / ring
  ctx.strokeStyle = '#d1a94f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(w / 2, 210, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e7c56b';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText('PĀRSA', w / 2, 330);
  return finish(c);
}

/** Soft radial glow for the sun sprite. */
export function makeGlowTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,245,215,1)');
  g.addColorStop(0.25, 'rgba(255,220,150,0.55)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


/** Smooth lime/gypsum plaster with broad mottling and trowel marks; tile = 4 m. */
export function makePlasterTexture(seed = 31) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  ctx.fillStyle = '#dfcfb2';
  ctx.fillRect(0, 0, w, h);
  // soft warm/cool patches from hand-applied plaster
  for (let i = 0; i < 46; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 40 + rng() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rng() > 0.5;
    const a = 0.035 + rng() * 0.05;
    g.addColorStop(0, warm ? `rgba(255,244,220,${a})` : `rgba(130,104,72,${a})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // faint horizontal trowel sweeps
  for (let i = 0; i < 70; i++) {
    const y = rng() * h;
    const len = 40 + rng() * 140;
    ctx.fillStyle = rng() > 0.5
      ? `rgba(255,248,232,${0.02 + rng() * 0.025})`
      : `rgba(110,88,60,${0.015 + rng() * 0.025})`;
    ctx.fillRect(rng() * (w - len), y, len, 1 + rng() * 2);
  }
  // sparse vertical rain staining
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = `rgba(120,96,66,${0.02 + rng() * 0.03})`;
    ctx.fillRect(rng() * w, rng() * h * 0.5, 1 + rng() * 3, 40 + rng() * 120);
  }
  speckle(ctx, w, h, rng, 1100, 0.045, 2);
  return finish(c);
}

/** Mud-plaster roof surface with reed courses and weathering. */
export function makeRoofTexture(seed = 53) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#b69870');
  g.addColorStop(0.5, '#a98b65');
  g.addColorStop(1, '#b0916a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) {
    const dark = 0.08 + rng() * 0.12;
    ctx.fillStyle = `rgba(70,48,28,${dark})`;
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(235,214,180,0.08)';
    ctx.fillRect(0, y + 3, w, 2);
    for (let x = 0; x < w; x += 64) {
      if (rng() > 0.55) {
        ctx.fillStyle = `rgba(80,58,36,${0.04 + rng() * 0.06})`;
        ctx.fillRect(x + rng() * 30, y + 4, 26 + rng() * 28, 24);
      }
    }
  }
  // low parapet rain streaks
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(90,68,44,${0.04 + rng() * 0.08})`;
    ctx.fillRect(rng() * w, 0, 2 + rng() * 4, 60 + rng() * 160);
  }
  speckle(ctx, w, h, rng, 1600, 0.07, 2.5);
  return finish(c);
}
