// Two sides of one site, the same way damienshade.keymanagements.org does it:
// each button has its own link (#mrs / #mr), and the choice is remembered.
(() => {
  const root = document.documentElement;
  const SIDES = ['mrs', 'mr'];
  const fromHash = () => SIDES.find(s => location.hash === '#' + s) || null;
  const meta = document.querySelector('meta[name="theme-color"]');
  const buttons = [...document.querySelectorAll('.sides [data-side]')];

  const setSide = (side, remember) => {
    root.classList.toggle('mr', side === 'mr');
    buttons.forEach(b => {
      const on = b.dataset.side === side;
      b.classList.toggle('ghost', !on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (meta) meta.content = side === 'mr' ? '#070504' : '#120f0c';
    if (remember) try { localStorage.setItem('sb-side', side); } catch (e) {}
  };

  buttons.forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    setSide(b.dataset.side, true);
    history.replaceState(null, '', location.pathname + location.search + '#' + b.dataset.side);
  }));
  window.addEventListener('hashchange', () => { const s = fromHash(); if (s) setSide(s, true); });
  setSide(root.classList.contains('mr') ? 'mr' : 'mrs', !!fromHash());
})();

// Popups: a button with data-open-popup="id" opens the matching <dialog>.
document.querySelectorAll('[data-open-popup]').forEach(button => {
  const popup = document.getElementById(button.dataset.openPopup);
  if (!popup || !popup.showModal) return;
  button.addEventListener('click', () => popup.showModal());
  popup.addEventListener('click', e => { if (e.target === popup || e.target.closest('[data-close-popup]')) popup.close(); });
  // Two-step popups: "data-next-step" swaps step 1 for step 2; closing puts step 1 back.
  const steps = n => popup.querySelectorAll('[data-step]').forEach(el => { el.hidden = el.dataset.step !== n; });
  const next = popup.querySelector('[data-next-step]');
  if (next) { next.addEventListener('click', () => steps('2')); popup.addEventListener('close', () => steps('1')); }
});
