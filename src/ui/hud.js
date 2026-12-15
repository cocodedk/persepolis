import { MONUMENTS } from '../config/monuments.js';
import { HOUR_RANGE } from '../lib/sun.js';
import { formatHour, clamp } from '../lib/math.js';
import { hourPhase } from '../lib/sun.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export function createHud(handlers) {
  const railList = document.getElementById('railList');
  const rail = document.getElementById('rail');
  const railToggle = document.getElementById('railToggle');
  const labelsBtn = document.getElementById('labelsBtn');
  const roofsBtn = document.getElementById('roofsBtn');
  const resetBtn = document.getElementById('resetBtn');
  const closeInfo = document.getElementById('closeInfo');
  const prevBtn = document.getElementById('prevStop');
  const nextBtn = document.getElementById('nextStop');
  const tourLabel = document.getElementById('tourLabel');
  const hourRange = document.getElementById('hourRange');
  const timeReadout = document.getElementById('timeReadout');
  const panelToggle = document.getElementById('panelToggle');

  railList.innerHTML = MONUMENTS.map(
    (m, i) => `<li><button type="button" class="rail-item" data-id="${m.id}">
      <span class="rail-num">${ROMAN[i]}</span><span class="rail-name">${m.name}</span>
    </button></li>`
  ).join('');

  railList.addEventListener('click', (e) => {
    const btn = e.target.closest('.rail-item');
    if (!btn) return;
    rail.classList.remove('open');
    handlers.onSelect(btn.dataset.id);
  });
  railToggle?.addEventListener('click', () => {
    rail.classList.toggle('open');
    infoPanelCloseOnMobile();
  });
  labelsBtn.addEventListener('click', () => handlers.onToggleLabels());
  roofsBtn.addEventListener('click', () => handlers.onToggleRoofs());
  resetBtn.addEventListener('click', () => handlers.onReset());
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
      railList.querySelectorAll('.rail-item').forEach((b) => {
        const on = b.dataset.id === id;
        b.classList.toggle('active', on);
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
      labelsBtn.classList.toggle('active', visible);
      labelsBtn.textContent = visible ? 'Labels on' : 'Labels off';
    },
    setRoofs(visible) {
      roofsBtn.setAttribute('aria-pressed', String(visible));
      roofsBtn.classList.toggle('active', visible);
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
      rail.classList.remove('open');
    },
  };
}
