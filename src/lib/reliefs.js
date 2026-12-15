import * as THREE from 'three';
import { seededRng } from './math.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function texture(c, repeatX = 1) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, 1);
  tex.anisotropy = 4;
  return tex;
}

function figure(ctx, x, y, s, robe, opts = {}) {
  // stylised Achaemenid figure, y = ground line, s = height in px
  const skin = '#caa57a';
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  // spear
  if (opts.spear) {
    ctx.strokeStyle = '#5b4a34';
    ctx.lineWidth = Math.max(2, s * 0.035);
    ctx.beginPath();
    ctx.moveTo(s * 0.22, 0);
    ctx.lineTo(s * 0.22, -s * 1.12);
    ctx.stroke();
    ctx.fillStyle = '#7d6a4a';
    ctx.beginPath();
    ctx.moveTo(s * 0.22, -s * 1.22);
    ctx.lineTo(s * 0.16, -s * 1.08);
    ctx.lineTo(s * 0.28, -s * 1.08);
    ctx.closePath();
    ctx.fill();
  }
  // legs / robe
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-s * 0.16, -s * 0.44);
  ctx.lineTo(s * 0.16, -s * 0.44);
  ctx.lineTo(s * 0.26, 0);
  ctx.lineTo(s * 0.06, 0);
  ctx.lineTo(0, -s * 0.2);
  ctx.lineTo(-s * 0.08, 0);
  ctx.lineTo(-s * 0.26, 0);
  ctx.closePath();
  ctx.fill();
  // torso
  ctx.fillRect(-s * 0.17, -s * 0.78, s * 0.34, s * 0.36);
  // decorative hem
  ctx.fillStyle = '#d9b45e';
  ctx.fillRect(-s * 0.16, -s * 0.48, s * 0.32, s * 0.05);
  // arms
  ctx.fillStyle = robe;
  ctx.fillRect(s * 0.12, -s * 0.76, s * 0.13, s * 0.34);
  if (opts.shield) {
    ctx.fillStyle = '#b98c34';
    ctx.beginPath();
    ctx.ellipse(-s * 0.2, -s * 0.58, s * 0.21, s * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6d4c14';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (opts.gift) {
    ctx.fillStyle = opts.gift;
    ctx.fillRect(-s * 0.32, -s * 0.66, s * 0.28, s * 0.2);
  }
  // neck & head
  ctx.fillStyle = skin;
  ctx.fillRect(-s * 0.05, -s * 0.86, s * 0.1, s * 0.1);
  ctx.beginPath();
  ctx.arc(0, -s * 0.93, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  // hair / beard
  ctx.fillStyle = '#2d241b';
  ctx.beginPath();
  ctx.arc(0, -s * 0.97, s * 0.105, Math.PI, Math.PI * 2);
  ctx.fill();
  if (opts.beard !== false) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.9);
    ctx.lineTo(s * 0.08, -s * 0.9);
    ctx.lineTo(0, -s * 0.78);
    ctx.closePath();
    ctx.fill();
  }
  // headdress
  ctx.fillStyle = opts.crown || '#c9a24a';
  ctx.fillRect(-s * 0.11, -s * 1.06, s * 0.22, s * 0.11);
  if (opts.crenel) {
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * s * 0.05 - s * 0.02, -s * 1.12, s * 0.04, s * 0.07);
  }
  ctx.restore();
}

function guardRow(ctx, x0, y0, count, step, s, palette, rng) {
  for (let i = 0; i < count; i++) {
    figure(ctx, x0 + i * step, y0, s, palette[i % palette.length], {
      spear: true,
      shield: i % 3 === 0,
      gift: null,
      crown: '#b9a27d',
      beard: true,
      flip: i % 2 === 1,
    });
  }
  void rng;
}

function rosetteBorder(ctx, w, h, y) {
  ctx.fillStyle = '#d6b35c';
  ctx.fillRect(0, y, w, 4);
  ctx.fillStyle = '#a77c3d';
  for (let x = 8; x < w; x += 24) {
    ctx.beginPath();
    ctx.arc(x, y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

const BASES = {
  guards: { bg: '#b7a98e', robes: ['#9c3f2c', '#2f5d7c', '#c59b3e', '#3e6b56', '#7c4a79'] },
  delegations: { bg: '#b9aa8d', robes: ['#a34531', '#2d6f7c', '#c8a244', '#6f4d84', '#456d4d', '#b3722d'] },
  palm: { bg: '#b3a488', robes: [] },
  throne: { bg: '#b6a689', robes: ['#9c3f2c', '#2f5d7c', '#c59b3e'] },
  archers: { bg: '#a99c84', robes: ['#2f6f78', '#2f6f78', '#c9a24a'] },
};

/** Paint a 4:1 relief frieze and return a THREE texture. */
export function makeReliefTexture(kind = 'guards', seed = 5, repeatX = 1) {
  const w = 1024;
  const h = 256;
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  const rng = seededRng(seed + kind.length);
  const base = BASES[kind] || BASES.guards;
  ctx.fillStyle = base.bg;
  ctx.fillRect(0, 0, w, h);
  // subtle stone grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,245,225,0.06)' : 'rgba(50,40,28,0.06)';
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }
  rosetteBorder(ctx, w, h, 4);
  rosetteBorder(ctx, w, h, h - 28);

  if (kind === 'palm') {
    for (let i = 0; i < 4; i++) {
      const x = 128 + i * 256;
      ctx.strokeStyle = '#5e5138';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x, 224);
      ctx.lineTo(x, 120);
      ctx.stroke();
      ctx.fillStyle = '#4f6d4a';
      for (let a = -2; a <= 2; a++) {
        ctx.beginPath();
        ctx.moveTo(x, 116);
        ctx.quadraticCurveTo(x + a * 30, 70, x + a * 48, 96);
        ctx.quadraticCurveTo(x + a * 24, 96, x, 106);
        ctx.fill();
      }
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath();
      ctx.arc(x, 126, 8, 0, Math.PI * 2);
      ctx.fill();
      if (i < 3) figure(ctx, x + 128, 222, 104, base.robes[i % base.robes.length], { gift: '#c9a24a' });
    }
  } else if (kind === 'throne') {
    for (let i = 0; i < 12; i++) figure(ctx, 60 + i * 82, 224, 104, base.robes[i % base.robes.length], { spear: i < 4 || i > 7, shield: i < 4 || i > 7 });
    ctx.fillStyle = '#8f2f26';
    ctx.fillRect(360, 160, 300, 16);
    ctx.fillRect(400, 176, 220, 48);
    figure(ctx, 510, 222, 128, '#c9a24a', { crown: '#e7c56b', crenel: true, beard: true });
  } else if (kind === 'delegations') {
    const gifts = ['#c9a24a', '#e7c56b', '#8d5a3b', '#d8e6e0', '#b3563b'];
    for (let g = 0; g < 4; g++) {
      const gx = 30 + g * 250;
      figure(ctx, gx, 224, 108, base.robes[(g * 2) % base.robes.length], { gift: gifts[g % gifts.length] });
      figure(ctx, gx + 62, 224, 100, base.robes[(g * 2 + 1) % base.robes.length], { gift: gifts[(g + 2) % gifts.length], beard: g % 2 === 0 });
      // leading animal or bowl
      if (g % 2 === 0) {
        ctx.fillStyle = '#8a6b46';
        ctx.fillRect(gx + 112, 190, 58, 28);
        ctx.fillRect(gx + 118, 214, 8, 12);
        ctx.fillRect(gx + 160, 214, 8, 12);
        ctx.fillRect(gx + 170, 178, 22, 18);
        ctx.fillStyle = '#d8c9a3';
        ctx.beginPath();
        ctx.moveTo(gx + 188, 180);
        ctx.lineTo(gx + 200, 164);
        ctx.lineTo(gx + 200, 184);
        ctx.fill();
      } else {
        ctx.fillStyle = '#6a4b32';
        ctx.fillRect(gx + 120, 196, 34, 26);
        ctx.fillStyle = '#c9a24a';
        ctx.fillRect(gx + 120, 196, 34, 5);
      }
    }
  } else if (kind === 'archers') {
    for (let i = 0; i < 10; i++) figure(ctx, 54 + i * 101, 224, 110, base.robes[i % base.robes.length], { crown: '#c9a24a', gift: '#c9a24a', spear: i % 2 === 0, beard: false });
  } else {
    guardRow(ctx, 44, 224, 12, 82, 106, base.robes, rng);
  }
  // paint-wear streaks
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(214,198,168,${0.06 + rng() * 0.12})`;
    ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 12 + rng() * 40);
  }
  return texture(c, repeatX);
}
