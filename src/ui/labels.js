import * as THREE from 'three';
import { MONUMENTS } from '../config/monuments.js';
import { clamp } from '../lib/math.js';
import { cx } from '../styles/cx.js';
import { hud } from '../styles/hud.stylex.js';

const VIEWPORT_MARGIN = 14;

export function createLabels(container, onSelect) {
  const items = MONUMENTS.map((m, order) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.id = m.id;
    btn.innerHTML =
      `<span data-dot class="${cx(hud.labelDot)}"></span>` +
      `<span>${m.name}</span>` +
      `<span data-tip class="${cx(hud.tip)}" aria-hidden="true">` +
        `<b class="${cx(hud.tipBold)}">${m.builtBy}</b>` +
        `<i class="${cx(hud.tipItalic)}">${m.date}</i>` +
      `</span>`;
    btn.addEventListener('click', () => onSelect(m.id));
    container.appendChild(btn);
    const item = {
      m,
      btn,
      order,
      active: false,
      dot: btn.querySelector('[data-dot]'),
      tip: btn.querySelector('[data-tip]'),
      anchor: new THREE.Vector3(...m.anchor),
      w: Math.max(96, m.name.length * 7.4 + 34),
      h: 24,
    };
    const showTip = (on) => {
      item.tip.className = cx(hud.tip, on && hud.tipVisible);
      item.tip.style.marginLeft = '';
      if (!on) return;
      const r = item.tip.getBoundingClientRect();
      const overRight = r.right - (window.innerWidth - VIEWPORT_MARGIN);
      const overLeft = VIEWPORT_MARGIN - r.left;
      const shift = overRight > 0 ? -overRight : Math.max(0, overLeft);
      if (shift) item.tip.style.marginLeft = `${shift}px`;
    };
    btn.addEventListener('mouseenter', () => showTip(true));
    btn.addEventListener('mouseleave', () => showTip(false));
    btn.addEventListener('focus', () => showTip(true));
    btn.addEventListener('blur', () => showTip(false));
    renderItem(item);
    return item;
  });
  let visible = true;
  const v = new THREE.Vector3();
  let activeId = null;

  function renderItem(it) {
    it.btn.className = cx(hud.label, it.active && hud.labelActive);
    it.dot.className = cx(hud.labelDot, it.active && hud.labelDotActive);
  }

  function setVisible(flag) {
    visible = Boolean(flag);
    container.className = cx(hud.labels, !visible && hud.labelsHidden);
  }

  function setActive(id) {
    activeId = id;
    for (const it of items) {
      it.active = it.m.id === id;
      renderItem(it);
    }
  }

  function update(camera) {
    if (!visible) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rail = document.getElementById('rail');
    const railRect = rail ? rail.getBoundingClientRect() : null;
    const railVisible = railRect && railRect.width > 0 && railRect.right > 0 && railRect.right < w * 0.45;
    const safeLeft = (railVisible ? railRect.right : 0) + VIEWPORT_MARGIN;
    const safeRight = w - VIEWPORT_MARGIN;
    const candidates = [];
    for (const it of items) {
      it.btn.style.display = 'none';
      v.copy(it.anchor).project(camera);
      const inFront = v.z < 1 && v.z > -1;
      let x = (v.x * 0.5 + 0.5) * w;
      let y = (-v.y * 0.5 + 0.5) * h;
      if (!inFront || x < -70 || x > w + 70 || y < 52 || y > h - 66) continue;
      const half = it.w / 2;
      if (safeLeft + half < safeRight - half) x = clamp(x, safeLeft + half, safeRight - half);
      y = clamp(y, 62, h - 78);
      candidates.push({ it, x, y });
    }
    candidates.sort((a, b) => {
      const aa = a.it.m.id === activeId ? 0 : 1;
      const bb = b.it.m.id === activeId ? 0 : 1;
      return aa - bb || a.it.order - b.it.order;
    });
    const placed = [];
    for (const c of candidates) {
      const isActive = c.it.m.id === activeId;
      const collides = placed.some(
        (p) =>
          Math.abs(c.x - p.x) < (c.it.w + p.it.w) / 2 + 8 &&
          Math.abs(c.y - p.y) < 27
      );
      if (collides && !isActive) continue;
      placed.push(c);
      c.it.btn.style.display = 'inline-flex';
      c.it.btn.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  }

  return {
    setVisible,
    setActive,
    update,
    get visible() {
      return visible;
    },
  };
}
