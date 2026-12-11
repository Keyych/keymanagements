/* Key Managements analytics consent.
   Cloudflare Web Analytics loads only after the visitor chooses "Accept analytics".
   The choice is kept in this browser's local storage under "km-consent". */
(() => {
  const TOKEN = '71cb524ab89641a3adbff5d84cfed708';
  const KEY = 'km-consent';
  const POLICY = 'https://keymanagements.org/cookies/';
  let memory = null;
  let opener = null;

  const read = () => { try { return localStorage.getItem(KEY) || memory; } catch { return memory; } };
  const write = value => { memory = value; try { localStorage.setItem(KEY, value); } catch { /* Keep the choice for this page only. */ } };

  const loadAnalytics = () => {
    if (!TOKEN || document.querySelector('script[data-cf-beacon]')) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
    document.head.appendChild(script);
  };

  const close = banner => {
    banner.remove();
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  };

  const choose = (banner, value) => {
    const previous = read();
    write(value);
    close(banner);
    if (value === 'accepted') loadAnalytics();
    else if (previous === 'accepted') window.location.reload();
  };

  const open = fromButton => {
    if (document.querySelector('.km-consent')) { document.querySelector('.km-consent button').focus(); return; }
    const banner = document.createElement('section');
    banner.className = 'km-consent';
    banner.setAttribute('aria-labelledby', 'km-consent-title');
    banner.innerHTML = '<h2 id="km-consent-title">Analytics on this site</h2>' +
      '<p>With your permission we count visits using Cloudflare Web Analytics, which does not use advertising or tracking cookies. Nothing is measured unless you accept. <a href="' + POLICY + '">Read the Cookies Policy</a>.</p>' +
      '<div class="km-consent-actions"><button type="button" data-km-choice="declined">Decline analytics</button><button type="button" data-km-choice="accepted">Accept analytics</button></div>';
    banner.addEventListener('click', event => {
      const button = event.target.closest('[data-km-choice]');
      if (button) choose(banner, button.dataset.kmChoice);
    });
    banner.addEventListener('keydown', event => { if (event.key === 'Escape' && read()) close(banner); });
    const skip = document.querySelector('.skip-link');
    if (skip) skip.after(banner); else document.body.prepend(banner);
    if (fromButton) banner.querySelector('button').focus();
  };

  const start = () => {
    document.querySelectorAll('[data-km-consent-open]').forEach(button => {
      button.addEventListener('click', () => { opener = button; open(true); });
    });
    if (!TOKEN) return;
    const choice = read();
    if (choice === 'accepted') loadAnalytics();
    else if (choice !== 'declined') open(false);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
