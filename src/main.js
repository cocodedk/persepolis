import * as THREE from 'three';
import { createStage } from './scene/setup.js';
import { createWorld } from './scene/world.js';
import { MONUMENTS, MONUMENT_BY_ID } from './config/monuments.js';
import { CAMERA, FLIGHT } from './config/constants.js';
import { HOUR_RANGE } from './lib/sun.js';
import { clamp } from './lib/math.js';
import { createHud } from './ui/hud.js';
import { createLabels } from './ui/labels.js';
import { createFlyer } from './ui/fly.js';
import { createWalkMode } from './ui/walkMode.js';
import { createIntro } from './ui/intro.js';
import { showOverview, showMonument, hidePanel } from './ui/infoPanel.js';
import { registerWebMCP, createTools } from './webmcp/tools.js';
import { applyStaticStyles } from './styles/apply.js';

applyStaticStyles();

const canvas = document.getElementById('scene');
const stage = createStage(canvas);
const world = createWorld(stage);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  selectedId: null,
  tourIndex: -1,
  tourActive: false,
  hour: HOUR_RANGE.default,
  labels: window.innerWidth >= 720,
  roofs: true,
  mode: 'fly',
};

stage.camera.position.set(-390, 350, 740);
stage.controls.target.set(...CAMERA.overviewTarget);
stage.controls.update();

const overviewPreset = { target: CAMERA.overviewTarget, position: CAMERA.overviewPosition };
const flyer = createFlyer(stage.camera, stage.controls, reduced);
const labels = createLabels(document.getElementById('labels'), (id) => selectMonument(id, { fly: true }));

let hud;
let intro;

const walkMode = createWalkMode({
  stage,
  world,
  canvas,
  onChange: (on) => {
    state.mode = on ? 'walk' : 'fly';
    hud.setWalking(on);
    if (on) closeInfo();
    else flyer.flyTo(overviewPreset, 1.6);
  },
});

function setMode(mode) {
  if (mode === 'walk') {
    flyer.cancel();
    walkMode.enter();
  } else walkMode.exit();
}

function dismissOnWake() {
  if (!intro || intro.dismissed) return;
  intro.hide();
  flyer.flyTo(overviewPreset, reduced ? 0.01 : 2.2);
}

function selectMonument(id, { fly = true, fromTour = false } = {}) {
  const m = MONUMENT_BY_ID.get(id);
  if (!m) return null;
  if (fly) walkMode.exit();
  const idx = MONUMENTS.indexOf(m);
  state.selectedId = id;
  state.tourIndex = idx;
  state.tourActive = true;
  hud.setSelected(id);
  labels.setActive(id);
  showMonument(m, idx, () => flyer.flyTo(m.camera));
  hud.setTour(idx, m.name, true);
  hud.setPanelOpen(true);
  if (fly) flyer.flyTo(m.camera);
  void fromTour;
  return m;
}

function goTour(index) {
  const n = MONUMENTS.length;
  const i = ((index % n) + n) % n;
  const m = MONUMENTS[i];
  selectMonument(m.id, { fly: true, fromTour: true });
  return { index: i, id: m.id, name: m.name };
}

function closeInfo() {
  hidePanel();
  hud.setSelected(null);
  labels.setActive(null);
  hud.setPanelOpen(false);
  state.selectedId = null;
  state.tourActive = false;
  state.tourIndex = -1;
  hud.setTour(0, '', false);
}

function setLabels(flag) {
  state.labels = Boolean(flag);
  labels.setVisible(state.labels);
  hud.setLabels(state.labels);
}

function setRoofs(flag) {
  state.roofs = world.setRoofs(Boolean(flag));
  hud.setRoofs(state.roofs);
}

function applyHour(hour) {
  state.hour = clamp(Number(hour), HOUR_RANGE.min, HOUR_RANGE.max);
  world.setHour(state.hour);
  hud.setHour(state.hour);
}

hud = createHud({
  onSelect: (id) => {
    dismissOnWake();
    selectMonument(id, { fly: true });
  },
  onToggleLabels: () => setLabels(!state.labels),
  onToggleRoofs: () => setRoofs(!state.roofs),
  onReset: () => {
    walkMode.exit();
    flyer.flyTo(overviewPreset, 1.6);
  },
  onToggleWalk: () => setMode(walkMode.active ? 'fly' : 'walk'),
  onCloseInfo: closeInfo,
  onPrev: () => {
    dismissOnWake();
    goTour(state.tourIndex < 0 ? MONUMENTS.length - 1 : state.tourIndex - 1);
  },
  onNext: () => {
    dismissOnWake();
    goTour(state.tourIndex < 0 ? 0 : state.tourIndex + 1);
  },
  onHour: (h) => applyHour(h),
  onPanelToggle: () => document.body.classList.toggle('panel-open'),
});

intro = createIntro(() => {
  flyer.flyTo(overviewPreset, reduced ? 0.01 : 2.2);
});

applyHour(state.hour);
setRoofs(true);
labels.setVisible(state.labels);
hud.setLabels(state.labels);
hud.setRoofs(state.roofs);
hud.setTour(0, '', false);
showOverview(() => flyer.flyTo(overviewPreset));

// Click / tap a building to select it
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;
canvas.addEventListener('pointerdown', (e) => {
  downAt = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
  downAt = null;
  if (moved > 7 || e.button !== 0 || walkMode.active) return;
  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, stage.camera);
  const hits = raycaster.intersectObjects(stage.scene.children, true);
  for (const hit of hits) {
    let o = hit.object;
    while (o) {
      if (o.userData && o.userData.monumentId) {
        dismissOnWake();
        selectMonument(o.userData.monumentId, { fly: false });
        return;
      }
      o = o.parent;
    }
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hud.closeRail();
  }
});

// WebMCP controller (view-state only; no external actions)
const controller = {
  focus(id) {
    dismissOnWake();
    const m = selectMonument(id, { fly: true });
    return { camera: { target: m.camera.target, position: m.camera.position } };
  },
  setHour(h) {
    dismissOnWake();
    applyHour(h);
  },
  setDisplay({ labels: l, roofs: r }) {
    dismissOnWake();
    if (l !== undefined) setLabels(l);
    if (r !== undefined) setRoofs(r);
  },
  getState() {
    return {
      selectedId: state.selectedId,
      selectedIndex: state.tourIndex,
      hour: state.hour,
      labels: state.labels,
      roofs: state.roofs,
      tourActive: state.tourActive,
      tourIndex: state.tourIndex,
      mode: state.mode,
    };
  },
  setMode(mode) {
    dismissOnWake();
    setMode(mode);
  },
  walk(metres, turnDeg) {
    return walkMode.walk(metres, turnDeg);
  },
  startTour(index) {
    dismissOnWake();
    return goTour(index);
  },
};
const registeredTools = registerWebMCP(document.modelContext, controller);
window.persepolis = { state, controller, tools: createTools(controller), registeredTools, stage, world, flyer, walkMode };

// Render loop
const clock = new THREE.Clock();
let elapsed = 0;
let firstFrame = true;
function animate() {
  requestAnimationFrame(animate);
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;
  if (walkMode.active) walkMode.update(dt);
  else {
    flyer.update(Math.min(rawDt, 0.5));
    stage.controls.update();
  }
  world.update(dt, elapsed);
  labels.update(stage.camera);
  stage.renderer.render(stage.scene, stage.camera);
  if (firstFrame) {
    firstFrame = false;
    intro.ready();
  }
}
animate();
void FLIGHT;
