export function createIntro(onEnter) {
  const overlay = document.getElementById('intro');
  const button = document.getElementById('enterBtn');
  const loading = document.getElementById('loading');
  let dismissed = false;

  function hide() {
    if (dismissed) return false;
    dismissed = true;
    overlay.classList.add('closing');
    document.body.classList.remove('intro-open');
    window.setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove('closing');
    }, 620);
    return true;
  }

  function show() {
    overlay.hidden = false;
    overlay.classList.remove('closing');
    document.body.classList.add('intro-open');
  }

  button.addEventListener('click', () => {
    if (hide()) onEnter();
  });

  window.addEventListener('keydown', (e) => {
    if (!dismissed && (e.key === 'Enter' || e.key === ' ')) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT') return;
      e.preventDefault();
      if (hide()) onEnter();
    }
  });

  function ready() {
    if (loading) loading.classList.add('done');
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
