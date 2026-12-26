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

  let sideBusyUntil = 0;
  buttons.forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    if (performance.now() < sideBusyUntil) return;       // rate limit: one switch per 350ms
    sideBusyUntil = performance.now() + 350;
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
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let busyUntil = 0;
  // Rate limit: a press is ignored while the popup is still arriving or leaving, so hammering a
  // button cannot stack or restart the animation.
  const free = ms => { const now = performance.now(); if (now < busyUntil) return false; busyUntil = now + ms; return true; };
  const open = () => { if (popup.open || !free(420)) return; popup.classList.remove('closing'); popup.showModal(); };
  const close = () => {
    if (!popup.open || popup.classList.contains('closing')) return;
    if (calm.matches) { popup.close(); return; }
    busyUntil = performance.now() + 200;
    popup.classList.add('closing');                      // the exit is shorter than the entrance
    setTimeout(() => { popup.close(); popup.classList.remove('closing'); }, 130);
  };
  button.addEventListener('click', open);
  popup.addEventListener('click', e => { if (e.target === popup || e.target.closest('[data-close-popup]')) close(); });
  popup.addEventListener('cancel', e => { e.preventDefault(); close(); });   // Escape leaves the same way
  // Two-step popups: "data-next-step" swaps step 1 for step 2; closing puts step 1 back.
  const steps = n => popup.querySelectorAll('[data-step]').forEach(el => { el.hidden = el.dataset.step !== n; });
  const next = popup.querySelector('[data-next-step]');
  if (next) { next.addEventListener('click', () => { if (free(300)) steps('2'); }); popup.addEventListener('close', () => steps('1')); }
});
