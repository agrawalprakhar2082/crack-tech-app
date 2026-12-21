// Session-type filter on /reviews/.
(() => {
  const buttons = [...document.querySelectorAll('[data-rfilter]')];
  const cards = [...document.querySelectorAll('.r-card')];
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    cards.forEach(c => { c.hidden = b.dataset.rfilter !== 'all' && c.dataset.type !== b.dataset.rfilter; });
  }));
})();
