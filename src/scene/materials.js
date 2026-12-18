import * as THREE from 'three';
import {
  makeAshlarTexture,
  makeMudbrickTexture,
  makePlasterTexture,
  makePavingTexture,
  makeFluteTexture,
  makeGlazeTexture,
  makeDoorTexture,
  makeBannerTexture,
  makeRoofTexture,
} from '../lib/textures.js';
import { makeReliefTexture } from '../lib/reliefs.js';

/** Relief bump: carved figures stand proud of the ground, edges softened like worn stone. */
const RELIEF_BUMP = { scale: 3, blur: 2, threshold: 40 };

/** Height map from a relief's paint: pixels far from the ground colour are raised. */
function reliefHeightMap(colorTex) {
  const src = colorTex.image;
  const { width: w, height: h } = src;
  const data = src.getContext('2d').getImageData(0, 0, w, h);
  const px = data.data;
  const [r0, g0, b0] = px;
  for (let i = 0; i < px.length; i += 4) {
    const d = Math.abs(px[i] - r0) + Math.abs(px[i + 1] - g0) + Math.abs(px[i + 2] - b0);
    px[i] = px[i + 1] = px[i + 2] = d > RELIEF_BUMP.threshold ? 255 : 0;
  }
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  mask.getContext('2d').putImageData(data, 0, 0);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  ctx.filter = `blur(${RELIEF_BUMP.blur}px)`;
  ctx.drawImage(mask, 0, 0);
  const tex = new THREE.CanvasTexture(out);
  tex.wrapS = colorTex.wrapS;
  tex.wrapT = colorTex.wrapT;
  tex.repeat.copy(colorTex.repeat);
  return tex;
}

function standard(opts) {
  return new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...opts });
}

export function createMaterials() {
  const ashlar = makeAshlarTexture();
  const mud = makeMudbrickTexture();
  const plasterTex = makePlasterTexture();
  const paving = makePavingTexture();
  const flute = makeFluteTexture();
  const glaze = makeGlazeTexture();
  const door = makeDoorTexture();
  const banner = makeBannerTexture();
  const roofTex = makeRoofTexture();

  const mats = {
    stone: standard({ map: ashlar, color: 0xefe9dc, roughness: 0.93 }),
    stoneLight: standard({ color: 0xd9d1bf, roughness: 0.9 }),
    stoneTrim: standard({ color: 0xd8cfba, roughness: 0.82 }),
    capital: standard({ color: 0xb5ac9a, roughness: 0.85 }),
    stoneDark: standard({ color: 0x7e786b, roughness: 0.95 }),
    columnStone: standard({ map: flute, color: 0xdfd7c7, roughness: 0.88 }),
    columnWoodRed: standard({ map: flute, color: 0xa84a33, roughness: 0.78 }),
    columnWoodTeal: standard({ map: flute, color: 0x3d7f83, roughness: 0.78 }),
    columnWoodOchre: standard({ map: flute, color: 0xc0944b, roughness: 0.78 }),
    mudbrick: standard({ map: mud, color: 0xefe3d0, roughness: 0.97 }),
    plaster: standard({ map: plasterTex, color: 0xf4ead8, roughness: 0.96 }),
    paving: standard({ map: paving, color: 0xf3ecde, roughness: 0.95 }),
    path: standard({ map: paving, color: 0xcbb794, roughness: 0.96 }),
    roof: standard({ map: roofTex, color: 0xe7d6ba, roughness: 1 }),
    roofRed: standard({ color: 0x9a6a4c, roughness: 1 }),
    cedar: standard({ color: 0x6d4528, roughness: 0.86 }),
    gold: standard({ color: 0xc9a24a, roughness: 0.32, metalness: 0.78 }),
    goldBright: standard({ color: 0xe7c56b, roughness: 0.28, metalness: 0.72 }),
    door: standard({ map: door, roughness: 0.42, metalness: 0.5 }),
    glaze: standard({ map: glaze, roughness: 0.4, metalness: 0.05 }),
    dark: standard({ color: 0x191410, roughness: 1 }),
    floorRed: standard({ color: 0x8f3f2d, roughness: 0.9 }),
    water: standard({ color: 0x4f7f8f, roughness: 0.22, metalness: 0.15 }),
    rock: standard({ color: 0x9c8069, roughness: 1 }),
    tomb: standard({ color: 0xb39a7e, roughness: 0.98 }),
    tombTrim: standard({ color: 0xcbb99d, roughness: 0.95 }),
    crag: standard({ color: 0x94785f, roughness: 1, flatShading: true }),
    banner: standard({ map: banner, side: THREE.DoubleSide, roughness: 0.8 }),
    lamassu: standard({ color: 0xd6cdb9, roughness: 0.88 }),
    skin: standard({ color: 0xc79f74, roughness: 0.9 }),
    // Plain dyed cloth for rugs, couches and the throne: madder red, indigo, saffron, linen, green
    clothField: standard({ color: 0x9e2f25, roughness: 1 }),
    clothBorder: standard({ color: 0x1f3a6b, roughness: 1 }),
    clothStripe: standard({ color: 0xc9952a, roughness: 1 }),
    linen: standard({ color: 0xe6d9bc, roughness: 1 }),
    bolster: standard({ color: 0x2f5d50, roughness: 1 }),
  };

  const reliefKinds = ['guards', 'delegations', 'palm', 'throne', 'archers'];
  for (const kind of reliefKinds) {
    const map = makeReliefTexture(kind, 11);
    mats[`relief_${kind}`] = standard({
      map,
      bumpMap: reliefHeightMap(map),
      bumpScale: RELIEF_BUMP.scale,
      roughness: 0.94,
      side: THREE.DoubleSide,
    });
  }
  return mats;
}
