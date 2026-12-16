import * as THREE from 'three';

/** A woven rug: an indigo field, a madder-red border trimmed in ochre, rows of rosettes (pattern estimated). */
const SIZE = { w: 128, h: 384 };
const FIELD = '#23365c';
const BORDER = '#8e2f22';
const TRIM = '#c99a3e';
const ROSETTE = '#e3c27a';
const BORDER_W = 12;
const TRIM_W = 4;
const ROSETTE_STEP = 32;
const ROSETTE_R = 7;
const PETALS = 8;

export function makeRugTexture() {
  const c = document.createElement('canvas');
  c.width = SIZE.w;
  c.height = SIZE.h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = BORDER;
  ctx.fillRect(0, 0, SIZE.w, SIZE.h);
  ctx.fillStyle = TRIM;
  ctx.fillRect(BORDER_W - TRIM_W, BORDER_W - TRIM_W, SIZE.w - 2 * (BORDER_W - TRIM_W), SIZE.h - 2 * (BORDER_W - TRIM_W));
  ctx.fillStyle = FIELD;
  ctx.fillRect(BORDER_W, BORDER_W, SIZE.w - 2 * BORDER_W, SIZE.h - 2 * BORDER_W);
  ctx.fillStyle = ROSETTE;
  for (let y = BORDER_W + ROSETTE_STEP / 2; y < SIZE.h - BORDER_W; y += ROSETTE_STEP) {
    for (let x = BORDER_W + ROSETTE_STEP / 2; x < SIZE.w - BORDER_W; x += ROSETTE_STEP) {
      for (let p = 0; p < PETALS; p++) {
        const a = (p / PETALS) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * ROSETTE_R * 0.6, y + Math.sin(a) * ROSETTE_R * 0.6, ROSETTE_R * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
