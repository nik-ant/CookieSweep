// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.0.0
// @author       nik-ant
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
        let clicked = false;
        for (const el of root.querySelectorAll(rejectSelectors.join(','))) {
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
