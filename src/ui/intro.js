import { cx } from '../styles/cx.js';
import { base } from '../styles/base.stylex.js';
import { intro } from '../styles/intro.stylex.js';

export function createIntro(onEnter) {
  const overlay = document.getElementById('intro');
  const button = document.getElementById('enterBtn');
  const loading = document.getElementById('loading');
  let dismissed = false;
  let closing = false;

  function renderOverlay() {
    overlay.className = cx(intro.intro, closing && intro.introClosing);
  }

  function hide() {
    if (dismissed) return false;
    dismissed = true;
    closing = true;
    renderOverlay();
    window.setTimeout(() => {
      overlay.hidden = true;
      closing = false;
      renderOverlay();
    }, 620);
    return true;
  }

  function show() {
    overlay.hidden = false;
    closing = false;
    renderOverlay();
  }

  button.addEventListener('click', () => {
    if (hide()) onEnter();
  });

  window.addEventListener('keydown', (e) => {
    if (!dismissed && (e.key === 'Enter' || e.key === ' ')) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'A') return;
      e.preventDefault();
      if (hide()) onEnter();
    }
  });

  function ready() {
    if (!loading) return;
    loading.className = cx(base.loading, base.loadingDone);
    loading.dataset.ready = 'true';
  }

  return {
    hide,
    show,
    ready,
    get dismissed() {
      return dismissed;
    },
  };
}
