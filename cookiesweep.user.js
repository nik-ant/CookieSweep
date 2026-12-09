// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.0.3
// @author       nik-ant
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgdmlld0JveD0iMCAwIDY0IDY0Ij4KICA8dGl0bGU+Q29va2llU3dlZXAg4oCUIHNtaWxpbmcgY29va2llPC90aXRsZT4KICA8cGF0aCBkPSJNNTUgMzJjMiA1LTEgOS00IDEyLTEgNS01IDgtMTAgOS00IDQtOSA0LTEzIDItNSAxLTEwLTEtMTItNS01LTItOC02LTgtMTEtMy00LTMtOSAwLTEzIDAtNSAzLTkgOC0xMSAyLTQgNy02IDEyLTUgNC0yIDktMiAxMyAxIDUgMCA5IDMgMTAgOCA0IDMgNiA4IDQgMTNaIiBmaWxsPSIjZDY5NzUwIiBzdHJva2U9IiM4NjUyMmUiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CiAgPHBhdGggZD0iTTUxIDI5YzIgNCAwIDgtMyAxMS0xIDUtNCA3LTkgOC0zIDMtNyA0LTExIDItNCAxLTgtMS0xMC00LTQtMi02LTUtNi05LTItNC0yLTggMS0xMSAwLTQgMy03IDctOSAyLTMgNi01IDEwLTQgNC0yIDgtMSAxMSAxIDQgMCA3IDMgOCA3IDMgMiA0IDUgMiA4WiIgZmlsbD0iI2Y1Y2I4MyIvPgogIDxnIGZpbGw9IiM4MTUwMzEiPgogICAgPHBhdGggZD0ibTIxIDE5IDQtMiAzIDMtMiA0LTUtMVoiLz4KICAgIDxwYXRoIGQ9Im0zOSAyMCA0LTIgMyAzLTIgNC00LTFaIi8+CiAgICA8cGF0aCBkPSJtMTUgMzEgNC0yIDIgNC0zIDMtNC0yWiIvPgogICAgPHBhdGggZD0ibTQzIDM5IDQtMiAzIDMtMiA0LTQtMVoiLz4KICAgIDxwYXRoIGQ9Im0yMiA0NCA0LTIgMyAzLTIgNC00LTFaIi8+CiAgPC9nPgogIDxnIGZpbGw9IiM0YzMwMjciPjxlbGxpcHNlIGN4PSIyNSIgY3k9IjMyIiByeD0iMi40IiByeT0iMy4yIi8+PGVsbGlwc2UgY3g9IjM5IiBjeT0iMzIiIHJ4PSIyLjQiIHJ5PSIzLjIiLz48L2c+CiAgPGcgZmlsbD0iI2ZmZjllOSI+PGNpcmNsZSBjeD0iMjUuNyIgY3k9IjMwLjkiIHI9Ii44Ii8+PGNpcmNsZSBjeD0iMzkuNyIgY3k9IjMwLjkiIHI9Ii44Ii8+PC9nPgogIDxnIGZpbGw9IiNlZDk4OTAiIG9wYWNpdHk9Ii44Ij48ZWxsaXBzZSBjeD0iMjEiIGN5PSIzNyIgcng9IjMuNiIgcnk9IjIiLz48ZWxsaXBzZSBjeD0iNDMiIGN5PSIzNyIgcng9IjMuNiIgcnk9IjIiLz48L2c+CiAgPHBhdGggZD0iTTI4IDM4cTQgNSA4IDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzRjMzAyNyIgc3Ryb2tlLXdpZHRoPSIyLjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxnIGZpbGw9IiNmZmUzYWQiPjxjaXJjbGUgY3g9IjMyIiBjeT0iMTgiIHI9IjEuMyIvPjxjaXJjbGUgY3g9IjE2IiBjeT0iMjUiIHI9IjEiLz48Y2lyY2xlIGN4PSIzNCIgY3k9IjQ2IiByPSIxLjMiLz48L2c+Cjwvc3ZnPgo=
// @description  Reject optional cookies; optionally hide recognized consent banners.
// @homepageURL  https://github.com/nik-ant/CookieSweep
// @supportURL   https://github.com/nik-ant/CookieSweep/issues
// @updateURL    https://raw.githubusercontent.com/nik-ant/CookieSweep/main/cookiesweep.user.js
// @downloadURL  https://raw.githubusercontent.com/nik-ant/CookieSweep/main/cookiesweep.user.js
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
