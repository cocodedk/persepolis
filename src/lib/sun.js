import * as THREE from 'three';
import { clamp, lerp, smoothstep } from './math.js';

export const HOUR_RANGE = { min: 6, max: 18, default: 16.5 };
const MAX_ELEVATION = THREE.MathUtils.degToRad(58);

const SKY_KEYS = [
  { h: 6, top: '#223a6b', horizon: '#f2a268', fog: '#d5a27e', sun: '#ffb36b', sunI: 2.15, hemiI: 0.55, fillI: 0.26, sunDisk: '#ffcf8a' },
  { h: 8, top: '#3c75b5', horizon: '#f2d3a6', fog: '#d7c3a2', sun: '#ffe0b0', sunI: 3.2, hemiI: 0.78, fillI: 0.34, sunDisk: '#fff0c8' },
  { h: 12, top: '#2d6db5', horizon: '#cfe6f5', fog: '#c8dce6', sun: '#fff7e6', sunI: 3.7, hemiI: 0.9, fillI: 0.38, sunDisk: '#fffbe8' },
  { h: 15.5, top: '#3b73ad', horizon: '#eed2a4', fog: '#d8c3a3', sun: '#ffe3b4', sunI: 3.35, hemiI: 0.76, fillI: 0.32, sunDisk: '#fff0cc' },
  { h: 18, top: '#2a3a67', horizon: '#e88a5a', fog: '#c68c70', sun: '#ff9e5e', sunI: 2.1, hemiI: 0.5, fillI: 0.26, sunDisk: '#ffb376' },
];

export function hourPhase(hour) {
  if (hour < 7.5) return 'Dawn';
  if (hour < 11) return 'Morning';
  if (hour < 14) return 'Midday';
  if (hour < 17) return 'Afternoon';
  return 'Golden evening';
}

/** Pure sun configuration for an hour in [6, 18]. */
export function getSunConfig(hour) {
  const h = clamp(hour, HOUR_RANGE.min, HOUR_RANGE.max);
  const t = (h - HOUR_RANGE.min) / (HOUR_RANGE.max - HOUR_RANGE.min);
  const azimuth = Math.PI * t; // 0 = east, PI/2 = south, PI = west
  const elevation = Math.max(0.06, Math.sin(azimuth) * MAX_ELEVATION + 0.06);
  const dir = new THREE.Vector3(
    Math.cos(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.sin(azimuth) * Math.cos(elevation) * 0.75 + 0.14
  ).normalize();

  let a = SKY_KEYS[0];
  let b = SKY_KEYS[SKY_KEYS.length - 1];
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    if (h >= SKY_KEYS[i].h && h <= SKY_KEYS[i + 1].h) {
      a = SKY_KEYS[i];
      b = SKY_KEYS[i + 1];
      break;
    }
  }
  const span = b.h - a.h || 1;
  const k = smoothstep(0, 1, (h - a.h) / span);
  const mix = (key) => new THREE.Color(a[key]).lerp(new THREE.Color(b[key]), k);
  return {
    hour: h,
    t,
    dir,
    phase: hourPhase(h),
    top: mix('top'),
    horizon: mix('horizon'),
    fog: mix('fog'),
    sun: mix('sun'),
    sunDisk: mix('sunDisk'),
    sunIntensity: lerp(a.sunI, b.sunI, k),
    hemiIntensity: lerp(a.hemiI, b.hemiI, k),
    fillIntensity: lerp(a.fillI, b.fillI, k),
  };
}
