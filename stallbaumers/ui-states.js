// Shared interface states for The Stallbaumers.
// Empty, Loading, Error, Success, Disabled, Offline, Skeleton.
(() => {
  const MARKS = {
    empty: '<svg viewBox="0 0 42 42" fill="none"><rect x="8" y="6" width="26" height="30" stroke="currentColor" stroke-width="1.4"/><path d="M13 14h16M13 20h12M13 26h14" stroke="currentColor" stroke-width="1.2"/><path d="M11 33c6-3 14 2 20-2" stroke="currentColor" stroke-width="1.1"/></svg>',
    loading: '<svg viewBox="0 0 42 42" fill="none"><circle cx="21" cy="21" r="12" stroke="currentColor" stroke-width="1.3" opacity="0.35"/><path class="ui-state__spinner" d="M21 9a12 12 0 0 1 12 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    error: '<svg viewBox="0 0 42 42" fill="none"><path d="M21 7 36 34H6L21 7Z" stroke="currentColor" stroke-width="1.5"/><path d="M21 17v8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="21" cy="29" r="1.2" fill="currentColor"/></svg>',
    success: '<svg viewBox="0 0 42 42" fill="none"><circle cx="21" cy="21" r="13" stroke="currentColor" stroke-width="1.4"/><path d="M14 21.5 19 27l10-12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    disabled: '<svg viewBox="0 0 42 42" fill="none"><rect x="9" y="18" width="24" height="16" stroke="currentColor" stroke-width="1.4"/><path d="M15 18v-4a6 6 0 0 1 12 0v4" stroke="currentColor" stroke-width="1.4"/><path d="M21 24v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    offline: '<svg viewBox="0 0 42 42" fill="none"><path d="M8 18c7-7 19-7 26 0M12 23c5-5 13-5 18 0M16.5 28c2.4-2.4 6.6-2.4 9 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M10 32 32 10" stroke="currentColor" stroke-width="1.6"/></svg>',
    skeleton: '<svg viewBox="0 0 42 42" fill="none"><rect x="8" y="8" width="26" height="6" stroke="currentColor" stroke-width="1.2"/><rect x="8" y="18" width="20" height="6" stroke="currentColor" stroke-width="1.2"/><rect x="8" y="28" width="24" height="6" stroke="currentColor" stroke-width="1.2"/></svg>'
  };

  const panel = ({ kind, title, body, compact, hidden, specimen, hook, actions }) => {
    const el = document.createElement('div');
    el.className = 'ui-state ui-state--' + kind + (compact ? ' ui-state--compact' : '');
    el.dataset.uiState = kind;
    if (hook) el.setAttribute(hook, '');
    if (hidden) el.hidden = true;
    if (!specimen) {
      const alert = kind === 'error' || kind === 'offline';
      el.setAttribute('role', alert ? 'alert' : 'status');
      el.setAttribute('aria-live', alert ? 'assertive' : 'polite');
    }
    const skeleton = kind === 'skeleton'
      ? '<div class="ui-skeleton" aria-hidden="true">' + [0, 1, 2].map(() =>
          '<div class="ui-skeleton__row"><span class="ui-skeleton__bar ui-skeleton__bar--author"></span><span class="ui-skeleton__bar ui-skeleton__bar--line"></span><span class="ui-skeleton__bar ui-skeleton__bar--short"></span></div>'
        ).join('') + '</div>'
      : (body ? '<p class="ui-state__body">' + body + '</p>' : '');
    el.innerHTML =
      '<div class="ui-state__mark" aria-hidden="true">' + MARKS[kind] + '</div>' +
      '<div class="ui-state__copy">' +
        '<p class="ui-state__kicker">State · ' + kind + '</p>' +
        '<p class="ui-state__title">' + title + '</p>' +
        skeleton +
        (actions ? '<div class="ui-state__actions"></div>' : '') +
      '</div>' +
      '<p class="ui-state__signoff">' + signoff(kind) + '</p>';
    if (actions) {
      const slot = el.querySelector('.ui-state__actions');
      (Array.isArray(actions) ? actions : [actions]).forEach(node => slot.appendChild(node));
    }
    return el;
  };

  window.StallbaumerStates = { panel };

  const preview = document.body.hasAttribute('data-states-preview');
  const isMr = () => document.documentElement.classList.contains('mr');
  const COPY = {
    mrs: {
      who: 'Mrs. Stallbaumer',
      emptyTitle: 'The page is blank for now.',
      emptyBody: 'Nothing is listed here yet.',
      loadingTitle: 'The portrait is still developing…',
      loadingRetryTitle: 'Developing the portrait again…',
      loadingRetryBody: 'The rest of the page is still here.',
      errorTitle: 'Mrs. Stallbaumer’s portrait got lost in the fog.',
      errorBody: 'Retry?',
      successTitle: 'The portrait developed.',
      successBody: 'It came back on the second try.',
      offlineTitle: 'The fog took the line.',
      offlineBody: 'Open pages still work. Outside links wait until the path clears.'
    },
    mr: {
      who: 'Mr. Stallbaumer',
      emptyTitle: 'Nothing in the lantern light yet.',
      emptyBody: 'This list is still dark.',
      loadingTitle: 'The portrait is still in shadow…',
      loadingRetryTitle: 'Raising the lantern again…',
      loadingRetryBody: 'The rest of the page is still here.',
      errorTitle: 'Mr. Stallbaumer’s portrait slipped into the dark.',
      errorBody: 'Retry?',
      successTitle: 'The portrait is back in the light.',
      successBody: 'The lantern found it on the second try.',
      offlineTitle: 'The lantern lost the path.',
      offlineBody: 'Stay on this page. Outside links wait until the light returns.'
    }
  };
  const copy = () => COPY[isMr() ? 'mr' : 'mrs'];
  const signoff = kind => copy().who + ' · Status: ' + kind;

  // ----- Cover -----
  const cover = document.querySelector('.cover');
  if (cover && !preview) {
    const src = document.documentElement.classList.contains('mr') ? '/img/banner-night.jpg' : '/img/banner-day.jpg';
    const img = new Image();
    const done = () => { cover.classList.remove('is-waiting'); cover.classList.add('is-ready'); };
    img.onload = done;
    img.onerror = done;
    img.src = src;
    if (img.complete) done();
    else {
      cover.classList.add('is-waiting');
      const skel = document.createElement('div');
      skel.className = 'cover-skel';
      skel.setAttribute('aria-hidden', 'true');
      cover.appendChild(skel);
    }
  }

  // ----- Portraits: skeleton while loading, error with Retry, success after Retry -----
  document.querySelectorAll('.duo img').forEach(img => {
    if (preview) return;
    const wrap = document.createElement('span');
    wrap.className = 'portrait-load is-waiting';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    const skel = document.createElement('span');
    skel.className = 'portrait-skel';
    skel.setAttribute('aria-hidden', 'true');
    wrap.appendChild(skel);

    const status = document.createElement('div');
    status.className = 'portrait-status';
    const duo = wrap.parentNode;
    duo.parentNode.insertBefore(status, duo.nextSibling);

    const original = img.getAttribute('src');
    let retried = false;

    const showReady = () => {
      wrap.classList.remove('is-waiting', 'is-error');
      wrap.classList.add('is-ready');
      wrap.removeAttribute('aria-busy');
      status.replaceChildren();
      if (retried) {
        const c = copy();
        const ok = panel({
          kind: 'success',
          title: c.successTitle,
          body: c.successBody,
          compact: true
        });
        status.appendChild(ok);
        setTimeout(() => { if (status.contains(ok)) ok.hidden = true; }, 2400);
      }
    };

    const showError = () => {
      wrap.classList.remove('is-waiting', 'is-ready');
      wrap.classList.add('is-error');
      wrap.removeAttribute('aria-busy');
      const retry = document.createElement('button');
      retry.className = 'btn';
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => {
        retried = true;
        retry.disabled = true;
        wrap.classList.remove('is-error');
        wrap.classList.add('is-waiting');
        wrap.setAttribute('aria-busy', 'true');
        const c = copy();
        status.replaceChildren(panel({
          kind: 'loading',
          title: c.loadingRetryTitle,
          body: c.loadingRetryBody,
          compact: true
        }));
        img.src = original + (original.includes('?') ? '&' : '?') + 'retry=' + Date.now();
      });
      const c = copy();
      status.replaceChildren(panel({
        kind: 'error',
        title: c.errorTitle,
        body: c.errorBody,
        compact: true,
        actions: retry
      }));
    };

    const startWait = () => {
      wrap.classList.add('is-waiting');
      wrap.setAttribute('aria-busy', 'true');
      status.replaceChildren();
      const slow = setTimeout(() => {
        if (!wrap.classList.contains('is-waiting')) return;
        status.replaceChildren(panel({
          kind: 'loading',
          title: copy().loadingTitle,
          compact: true
        }));
      }, 280);
      wrap.dataset.waitTimer = String(slow);
    };

    img.addEventListener('load', () => {
      clearTimeout(Number(wrap.dataset.waitTimer || 0));
      showReady();
    });
    img.addEventListener('error', () => {
      clearTimeout(Number(wrap.dataset.waitTimer || 0));
      showError();
    });

    if (img.complete && img.naturalWidth > 0) showReady();
    else if (img.complete) showError();
    else startWait();
  });

  // ----- Empty lists -----
  document.querySelectorAll('.menu-list').forEach(list => {
    if (preview) return;
    const items = [...list.children].filter(el => !el.classList.contains('ui-state'));
    if (items.length) return;
    const c = copy();
    list.appendChild(panel({
      kind: 'empty',
      title: c.emptyTitle,
      body: c.emptyBody,
      compact: true
    }));
  });

  // Coming-soon popup: keep the existing words, and mark the wait as empty.
  const courses = document.getElementById('courses-popup');
  if (courses && !preview) {
    const line = courses.querySelector('p.center');
    if (line && /coming soon/i.test(line.textContent || '')) {
      line.dataset.uiState = 'empty';
    }
  }

  // In-progress / occupied rows stay as written, and read as disabled controls.
  document.querySelectorAll('.menu-item.static').forEach(item => {
    const text = (item.textContent || '').toLowerCase();
    if (text.includes('in progress') || text.includes('coming soon')) {
      item.setAttribute('aria-disabled', 'true');
    }
  });

  // ----- Side switch and popup buttons: disabled while the last press is still settling -----
  const markBusy = (nodes, ms) => {
    nodes.forEach(n => n.setAttribute('aria-disabled', 'true'));
    setTimeout(() => nodes.forEach(n => n.removeAttribute('aria-disabled')), ms);
  };
  document.querySelectorAll('.sides [data-side]').forEach(btn => {
    btn.addEventListener('click', () => markBusy([...document.querySelectorAll('.sides [data-side]')], 350));
  });
  document.querySelectorAll('[data-open-popup]').forEach(btn => {
    btn.addEventListener('click', () => markBusy([btn], 420));
  });

  // ----- Offline banner, outbound links, service worker -----
  const bannerHost = document.createElement('div');
  bannerHost.className = 'offline-banner';
  bannerHost.hidden = true;
  bannerHost.dataset.offlineBanner = '';
  const paintBanner = () => {
    const c = copy();
    bannerHost.replaceChildren(panel({
      kind: 'offline',
      title: c.offlineTitle,
      body: c.offlineBody,
      compact: true
    }));
  };
  paintBanner();
  document.body.appendChild(bannerHost);
  window.addEventListener('hashchange', paintBanner);
  document.querySelectorAll('.sides [data-side]').forEach(btn => {
    btn.addEventListener('click', () => setTimeout(paintBanner, 0));
  });

  const outbound = el => {
    if (!el || el.tagName !== 'A') return false;
    const href = el.getAttribute('href') || '';
    return /^(https?:|mailto:|tel:)/i.test(href) || el.target === '_blank';
  };

  const setOffline = offline => {
    document.documentElement.toggleAttribute('data-offline', offline);
    bannerHost.hidden = !offline;
    document.querySelectorAll('a[href]').forEach(a => {
      if (!outbound(a)) return;
      if (offline) {
        a.setAttribute('aria-disabled', 'true');
        a.dataset.offlineLock = '1';
      } else if (a.dataset.offlineLock) {
        a.removeAttribute('aria-disabled');
        delete a.dataset.offlineLock;
      }
    });
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[aria-disabled="true"]');
    if (a && a.dataset.offlineLock) e.preventDefault();
  }, true);

  setOffline(!navigator.onLine);
  window.addEventListener('online', () => setOffline(false));
  window.addEventListener('offline', () => setOffline(true));

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
})();
