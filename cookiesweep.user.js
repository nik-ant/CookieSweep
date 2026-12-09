// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.0.1
// @author       nik-ant
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgdmlld0JveD0iMCAwIDY0IDY0Ij4KICA8cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxNSIgZmlsbD0iIzE1M2IzNiIvPgogIDxwYXRoIGQ9Ik00MiAxMmExMSAxMSAwIDAgMCAxMiAxMyAyMyAyMyAwIDEgMS0xMi0xM1oiIGZpbGw9IiNlZmI5NmIiLz4KICA8ZyBmaWxsPSIjODE1NTJlIj48Y2lyY2xlIGN4PSIyMyIgY3k9IjIyIiByPSIzIi8+PGNpcmNsZSBjeD0iMTciIGN5PSIzNiIgcj0iMyIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzEiIHI9IjMiLz48Y2lyY2xlIGN4PSIyOCIgY3k9IjQ2IiByPSIzIi8+PC9nPgogIDxjaXJjbGUgY3g9IjQ3IiBjeT0iNDYiIHI9IjE0IiBmaWxsPSIjNmRlMGFkIi8+CiAgPHBhdGggZD0ibTQwIDQ2IDUgNSA5LTEwIiBmaWxsPSJub25lIiBzdHJva2U9IiMxNTNiMzYiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=
// @description  Reject optional cookies; optionally hide recognized consent banners.
// @homepageURL  https://github.com/nik-ant/CookieSweep
// @supportURL   https://github.com/nik-ant/CookieSweep/issues
// @match        http://*/*
// @match        https://*/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(() => {
  'use strict';

  // Tampermonkey also runs this script inside matching frames. Cross-origin
  // documents are never accessed from the parent document.
  const defaults = { enabled: true, visualFallback: false, debug: false, excluded: [] };
  const stored = GM_getValue('cookiesweep.settings', {});
  const settings = { ...defaults, ...(stored && typeof stored === 'object' ? stored : {}) };
  settings.excluded = Array.isArray(settings.excluded) ? settings.excluded : [];
  const host = location.hostname.toLowerCase();
  const excluded = settings.excluded.includes(host);
  const googleSearchHost = ['google.com', 'www.google.com', 'google.de', 'www.google.de'].includes(host);
  const googleConsentHost = ['consent.google.com', 'consent.google.de'].includes(host);
  const save = () => GM_setValue('cookiesweep.settings', settings);
  const toggle = key => {
    settings[key] = !settings[key];
    save();
    location.reload();
  };

  if (window === window.top) {
    GM_registerMenuCommand(`CookieSweep: ${settings.enabled ? 'ON' : 'OFF'}`, () => toggle('enabled'));
    GM_registerMenuCommand(`Visual fallback: ${settings.visualFallback ? 'ON' : 'OFF'}`, () => toggle('visualFallback'));
    GM_registerMenuCommand(`Debug: ${settings.debug ? 'ON' : 'OFF'}`, () => toggle('debug'));
    GM_registerMenuCommand(`${excluded ? 'Include' : 'Exclude'} ${host}`, () => {
      settings.excluded = excluded
        ? settings.excluded.filter(domain => domain !== host)
        : [...settings.excluded, host];
      save();
      location.reload();
    });
    GM_registerMenuCommand('Clear excluded websites', () => {
      settings.excluded = [];
      save();
      location.reload();
    });
  }
  if (!settings.enabled || excluded) return;

  const log = (...args) => { if (settings.debug) console.debug('[CookieSweep]', ...args); };
  const rejectSelectors = [
    '#onetrust-reject-all-handler',
    '#CybotCookiebotDialogBodyButtonDecline',
    '#didomi-notice-disagree-button',
    '.cmplz-deny',
    '[data-testid="uc-deny-all-button"]',
    '[data-cookiebanner="reject_button"]',
    '#truste-consent-required',
    '.osano-cm-denyAll',
    '#tarteaucitronAllDenied2',
    '#tarteaucitronAllDenied',
    '[data-cc="deny"]',
  ];
  const bannerSelectors = [
    '#onetrust-banner-sdk', '#onetrust-consent-sdk',
    '#CybotCookiebotDialog', '#didomi-host',
    '.cmplz-cookiebanner', '#usercentrics-root',
    '.osano-cm-window', '#tarteaucitronRoot',
    '#cookie-banner', '#cookie-consent',
    '.cookie-banner', '.cookie-consent-banner',
    '[data-testid="cookie-banner"]',
  ];
  const normalize = value => value.normalize('NFKC').replace(/\s+/gu, ' ').trim().toLowerCase();
  // Exact labels, scoped to a recognized consent container. Never match a
  // substring such as "accept or reject all" or generic page-wide "No" buttons.
  const rejectLabels = new Set([
    'reject all', 'reject all cookies', 'reject optional cookies', 'decline all',
    'deny all', 'only necessary', 'necessary cookies only', 'use necessary cookies only',
    'alle ablehnen', 'alles ablehnen', 'nur notwendige cookies',
    'nur erforderliche cookies', 'nicht unbedingt erforderliche ablehnen',
    'отклонить все', 'отклонить всё', 'отклонить все cookies',
    'отклонить необязательные cookies', 'только необходимые',
    'tout refuser', 'refuser tous les cookies', 'uniquement les cookies nécessaires',
    'rechazar todo', 'rechazar todas', 'rechazar todas las cookies', 'solo necesarias',
    'rifiuta tutti', 'rifiuta tutto', 'rifiuta tutti i cookie', 'solo necessari',
  ].map(normalize));

  const roots = new Set();
  const observers = [];
  const attempts = new WeakMap();
  const firstSeen = new WeakMap();
  let timer;
  let retryTimer;
  let running = false;
  let lastScan = 0;
  const visible = el => {
    if (!el.isConnected || !el.getClientRects().length || el.closest('[inert]')) return false;
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  };
  const clickReject = el => {
    if (!visible(el) || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    const prior = attempts.get(el) || { count: 0, time: 0 };
    if (prior.count >= 2 || Date.now() - prior.time < 3000) return false;
    attempts.set(el, { count: prior.count + 1, time: Date.now() });
    log('Clicking reject', el);
    el.click();
    return true;
  };
  const clickGoogleReject = root => {
    if (!googleSearchHost && !googleConsentHost) return false;
    // Google Search and the standalone consent page use different controls.
    // Keep these selectors scoped to explicit Google hostnames.
    const selector = googleConsentHost
      ? 'button#W0wltc, form[action] button[jsname="tWT92d"]'
      : 'button#W0wltc';
    for (const button of root.querySelectorAll(selector)) {
      if (clickReject(button)) return true;
    }
    const containers = googleConsentHost ? [root] : root.querySelectorAll('#CXQnmb, [data-consent-dialog], [role="dialog"]');
    for (const container of containers) {
      for (const button of container.querySelectorAll('button, input[type="submit"], [role="button"]')) {
        const labels = [button.getAttribute('aria-label'), button.value, button.textContent];
        if (labels.some(label => label && rejectLabels.has(normalize(label))) && clickReject(button)) return true;
      }
    }
    return false;
  };
  const schedule = () => {
    if (timer || running) return;
    timer = setTimeout(scan, Math.max(150, 500 - (Date.now() - lastScan)));
  };
  const observeRoot = root => {
    if (roots.has(root)) return;
    roots.add(root);
    const observer = new MutationObserver(schedule);
    observer.observe(root, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'open', 'disabled', 'aria-hidden'],
    });
    observers.push(observer);
  };
  const discover = root => {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot && !roots.has(el.shadowRoot)) {
        observeRoot(el.shadowRoot);
        discover(el.shadowRoot);
      }
    }
  };
  const hideBanner = banner => {
    // Hide only the matched container. Arbitrary overlays and page scroll locks
    // may belong to another dialog, so they are deliberately left untouched.
    if (banner === document.body || banner === document.documentElement) return;
    banner.style.setProperty('display', 'none', 'important');
    log('Visually hidden (consent was not confirmed)', banner);
  };
  function scan() {
    timer = undefined;
    running = true;
    lastScan = Date.now();
    let needsRetry = false;
    try {
      for (const root of roots) {
        if (root.host && !root.host.isConnected) { roots.delete(root); continue; }
        discover(root);
        let clicked = clickGoogleReject(root);
        for (const el of root.querySelectorAll(rejectSelectors.join(','))) {
          if (clicked) break;
          if (clickReject(el)) { clicked = true; break; }
        }
        for (const banner of root.querySelectorAll(bannerSelectors.join(','))) {
          if (!visible(banner)) continue;
          if (!firstSeen.has(banner)) firstSeen.set(banner, Date.now());
          if (!clicked) {
            for (const button of banner.querySelectorAll('button, a, input[type="button"], input[type="submit"], [role="button"]')) {
              const label = normalize(button.getAttribute('aria-label') || button.value || button.textContent || '');
              if (rejectLabels.has(label) && clickReject(button)) { clicked = true; break; }
            }
          }
          const age = Date.now() - firstSeen.get(banner);
          if (settings.visualFallback && !clicked && age >= 6000) hideBanner(banner);
          if (age < 9000) needsRetry = true;
        }
      }
    } catch (error) {
      log('Scan failed', error);
    } finally {
      running = false;
      clearTimeout(retryTimer);
      if (needsRetry) retryTimer = setTimeout(schedule, 3000);
    }
  }

  observeRoot(document);
  scan();
  // Also discover shadow roots attached after the host was inserted without
  // patching the website's attachShadow implementation.
  const discoveryTimer = setInterval(schedule, 5000);
  window.addEventListener('pagehide', () => {
    observers.forEach(observer => observer.disconnect());
    clearTimeout(timer);
    clearTimeout(retryTimer);
    clearInterval(discoveryTimer);
  }, { once: true });
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
})();
