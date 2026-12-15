import { MONUMENTS } from '../config/monuments.js';
import { HOUR_RANGE } from '../lib/sun.js';
import { ROMAN } from '../config/constants.js';
import { formatHour, clamp } from '../lib/math.js';
import { hourPhase } from '../lib/sun.js';
import { cx } from '../styles/cx.js';
import { hud } from '../styles/hud.stylex.js';

const WALK_HINT = 'W or ↑ to walk · A D to step aside · ← → to turn · Click, then move the mouse to look · Shift to run · Esc for the aerial view';

export function createHud(handlers) {
  const railList = document.getElementById('railList');
  const rail = document.getElementById('rail');
  const railToggle = document.getElementById('railToggle');
  const labelsBtn = document.getElementById('labelsBtn');
  const roofsBtn = document.getElementById('roofsBtn');
  const resetBtn = document.getElementById('resetBtn');
  const walkBtn = document.getElementById('walkBtn');
  const hint = document.querySelector('[data-sx="hint"]') || document.querySelector('.hint');
  const closeInfo = document.getElementById('closeInfo');
  const prevBtn = document.getElementById('prevStop');
  const nextBtn = document.getElementById('nextStop');
  const tourLabel = document.getElementById('tourLabel');
  const hourRange = document.getElementById('hourRange');
  const timeReadout = document.getElementById('timeReadout');
  const panelToggle = document.getElementById('panelToggle');

  railList.innerHTML = MONUMENTS.map(
    (m, i) => `<li><button type="button" data-rail-item class="${cx(hud.railItem)}" data-id="${m.id}">
      <span data-rail-num class="${cx(hud.railNum)}">${ROMAN[i]}</span><span>${m.name}</span>
    </button></li>`
  ).join('');

  let railOpen = false;
  function setRailOpen(open) {
    railOpen = open;
    rail.className = cx(hud.rail, open && hud.railOpen);
  }
  setRailOpen(false);

  railList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rail-item]');
    if (!btn) return;
    setRailOpen(false);
    handlers.onSelect(btn.dataset.id);
  });
  railToggle?.addEventListener('click', () => {
    setRailOpen(!railOpen);
    infoPanelCloseOnMobile();
  });
  labelsBtn.addEventListener('click', () => handlers.onToggleLabels());
  roofsBtn.addEventListener('click', () => handlers.onToggleRoofs());
  resetBtn.addEventListener('click', () => handlers.onReset());
  walkBtn.addEventListener('click', () => handlers.onToggleWalk());
  const flyHint = hint ? hint.textContent : '';
  closeInfo.addEventListener('click', () => handlers.onCloseInfo());
  panelToggle?.addEventListener('click', () => handlers.onPanelToggle());
  prevBtn.addEventListener('click', () => handlers.onPrev());
  nextBtn.addEventListener('click', () => handlers.onNext());
  hourRange.min = String(HOUR_RANGE.min);
  hourRange.max = String(HOUR_RANGE.max);
  hourRange.value = String(HOUR_RANGE.default);
  hourRange.addEventListener('input', () => handlers.onHour(parseFloat(hourRange.value)));

  function infoPanelCloseOnMobile() {
    document.body.classList.remove('panel-open');
  }

  return {
    setSelected(id) {
      railList.querySelectorAll('[data-rail-item]').forEach((b) => {
        const on = b.dataset.id === id;
        b.className = cx(hud.railItem, on && hud.railItemActive);
        const num = b.querySelector('[data-rail-num]');
        if (num) num.className = cx(hud.railNum, on && hud.railNumActive);
        b.setAttribute('aria-current', on ? 'true' : 'false');
      });
    },
    setHour(hour) {
      const h = clamp(hour, HOUR_RANGE.min, HOUR_RANGE.max);
      hourRange.value = String(h);
      timeReadout.textContent = `${formatHour(h)} · ${hourPhase(h)}`;
    },
    setLabels(visible) {
      labelsBtn.setAttribute('aria-pressed', String(visible));
      labelsBtn.className = cx(hud.btn, visible && hud.btnActive);
      labelsBtn.textContent = visible ? 'Labels on' : 'Labels off';
    },
    setWalking(on) {
      walkBtn.setAttribute('aria-pressed', String(on));
      walkBtn.className = cx(hud.btn, on && hud.btnActive);
      walkBtn.textContent = on ? 'Aerial view' : 'Walk';
      if (hint) hint.textContent = on ? WALK_HINT : flyHint;
    },
    setRoofs(visible) {
      roofsBtn.setAttribute('aria-pressed', String(visible));
      roofsBtn.className = cx(hud.btn, visible && hud.btnActive);
      roofsBtn.textContent = visible ? 'Roofs on' : 'Roof cutaway';
    },
    setTour(index, name, active) {
      if (!active) {
        tourLabel.textContent = 'Guided tour — choose a stop';
        return;
      }
      tourLabel.textContent = `Stop ${index + 1} / ${MONUMENTS.length} · ${name}`;
    },
    setPanelOpen(open) {
      document.body.classList.toggle('panel-open', open);
    },
    closeRail() {
      setRailOpen(false);
    },
  };
}
