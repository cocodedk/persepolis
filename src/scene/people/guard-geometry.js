import { merge } from './guard-shapes.js';
import { HEAD_SKIN, DARK, HAT_PERSIAN, CAP_MEDE } from './guard-head.js';
import {
  ROBE, TUNIC, SLEEVES_PERSIAN, SLEEVES_MEDE, HANDS_PERSIAN, HANDS_MEDE,
  TRIM_PERSIAN, TRIM_MEDE, TROUSER_LEG, FOOT, HIP_X, HIP_Y,
} from './guard-body.js';

export const PERSIAN = 0;
export const MEDE = 1;

const SKIN_COLOR = 0xb6805a;
const HAIR = 0x201813;
const GOLD = 0xb98d45;
const HAT_GOLD = 0xd2ad60;
const FELT = 0x7a5536;
const TROUSERS = 0x4f4033;
const SHOES = 0x3a2a1c;

const BOTH = [PERSIAN, MEDE];
const gold = { color: GOLD, roughness: 0.5, metalness: 0.35 };
/**
 * Each leg swings about its hip (`swing`); each foot follows the ankle of the leg on its
 * side (`foot`), sliding along the ground with the sole kept flat.
 */
const PARTS = [
  { key: 'robe', geo: ROBE, tinted: true, roughness: 0.74, kinds: [PERSIAN] },
  { key: 'tunic', geo: TUNIC, tinted: true, roughness: 0.76, kinds: [MEDE] },
  { key: 'sleevesP', geo: SLEEVES_PERSIAN, tinted: true, roughness: 0.78, double: true, kinds: [PERSIAN] },
  { key: 'sleevesM', geo: SLEEVES_MEDE, tinted: true, roughness: 0.78, kinds: [MEDE] },
  { key: 'skinP', geo: merge([HEAD_SKIN, ...HANDS_PERSIAN]), color: SKIN_COLOR, roughness: 0.72, kinds: [PERSIAN] },
  { key: 'skinM', geo: merge([HEAD_SKIN, ...HANDS_MEDE]), color: SKIN_COLOR, roughness: 0.72, kinds: [MEDE] },
  { key: 'dark', geo: DARK, color: HAIR, roughness: 0.82, kinds: BOTH },
  { key: 'hat', geo: HAT_PERSIAN, color: HAT_GOLD, roughness: 0.5, metalness: 0.28, kinds: [PERSIAN] },
  { key: 'cap', geo: CAP_MEDE, color: FELT, roughness: 0.9, double: true, kinds: [MEDE] },
  { key: 'trimP', geo: TRIM_PERSIAN, ...gold, kinds: [PERSIAN] },
  { key: 'trimM', geo: TRIM_MEDE, ...gold, kinds: [MEDE] },
  { key: 'legL', geo: TROUSER_LEG, color: TROUSERS, roughness: 0.9, kinds: [MEDE], pivot: [-HIP_X, HIP_Y, 0], swing: 1 },
  { key: 'legR', geo: TROUSER_LEG, color: TROUSERS, roughness: 0.9, kinds: [MEDE], pivot: [HIP_X, HIP_Y, 0], swing: -1 },
  { key: 'footL', geo: FOOT, color: SHOES, roughness: 0.85, kinds: BOTH, pivot: [-HIP_X, 0, 0], swing: 1, foot: true },
  { key: 'footR', geo: FOOT, color: SHOES, roughness: 0.85, kinds: BOTH, pivot: [HIP_X, 0, 0], swing: -1, foot: true },
];
export { PARTS as GUARD_PARTS };
