import { SOURCE_NOTE } from '../config/constants.js';

const panel = () => document.getElementById('infoPanel');
const content = () => document.getElementById('infoContent');

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export const OVERVIEW_CARD = {
  kicker: 'Spring 330 BCE · Marvdasht plain',
  title: 'Pārsa, the ceremonial capital',
  oldPersian: 'Persepolis — “the city of the Persians”',
  builtBy: 'Darius I and his successors',
  date: 'c. 518–330 BCE',
  summary:
    'High on a 12 m stone terrace at the foot of Kuh-e Rahmat stood the ceremonial heart of the Achaemenid Empire — a forest of cedar-roofed columned halls, painted reliefs and gilded doorways, alive each spring with delegations bringing gifts to the King of Kings.',
  facts: [
    'Begun by Darius I c. 518 BCE and enlarged for a century by Xerxes I, Artaxerxes I and later kings.',
    'A seasonal ceremonial citadel rather than a metropolis, famed for its audience halls and the Nowruz tribute processions.',
    'In 330 BCE Alexander of Macedon plundered the Treasury and the palaces burned — the cedar roofs feeding a fire that left the stone columns standing as ruins.',
    'Explore the ten principal monuments below, change the hour of the day, or switch off the roofs to look inside the columned halls.',
  ],
  sources: [
    'Encyclopaedia Iranica — “Persepolis” (A. Sh. Shahbazi)',
    'Wikipedia — “Persepolis” · “Achaemenid architecture”',
  ],
};

function cardHtml(data, opts = {}) {
  const facts = data.facts.map((f) => `<li>${f}</li>`).join('');
  const sources = data.sources.map((s) => `<li>${s}</li>`).join('');
  const index = opts.index != null ? `Monument ${ROMAN[opts.index]} · ${opts.index + 1} of 10` : data.kicker;
  const fly = opts.flyable
    ? `<button type="button" class="btn-gold" id="flyHereBtn">Fly here</button>`
    : '';
  return `
    <p class="kicker">${index}</p>
    <h2 class="info-title">${data.name || data.title}</h2>
    <p class="info-old">${data.oldPersian || ''}</p>
    <p class="info-summary">${data.summary}</p>
    <dl class="meta-grid">
      <div><dt>Builder</dt><dd>${data.builtBy}</dd></div>
      <div><dt>Date</dt><dd>${data.date}</dd></div>
    </dl>
    <h3 class="section-label">Notable</h3>
    <ul class="facts">${facts}</ul>
    <h3 class="section-label">Sources</h3>
    <ul class="sources">${sources}</ul>
    <p class="caveat">${SOURCE_NOTE}</p>
    <div class="info-actions">${fly}</div>
  `;
}

export function showOverview(onFly) {
  const el = content();
  el.innerHTML = cardHtml(OVERVIEW_CARD);
  panel().classList.remove('hidden');
  panel().classList.remove('open');
  bindFly(onFly);
}

export function showMonument(m, index, onFly) {
  const el = content();
  el.innerHTML = cardHtml(m, { index, flyable: true });
  panel().classList.remove('hidden');
  panel().classList.add('open');
  el.scrollTop = 0;
  bindFly(onFly);
}

function bindFly(onFly) {
  const btn = document.getElementById('flyHereBtn');
  if (btn && onFly) btn.addEventListener('click', onFly);
}

export function hidePanel() {
  panel().classList.add('hidden');
  panel().classList.remove('open');
}
