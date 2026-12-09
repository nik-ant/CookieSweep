// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.1.0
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
  const googleConsentHost = ['consent.google.com', 'consent.google.de', 'consent.youtube.com'].includes(host);
  const youtubeHost = ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host);
  const bahnHost = host === 'bahn.de' || host.endsWith('.bahn.de');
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
    '[data-cc="accept-necessary"]',
    'button.iubenda-cs-reject-btn',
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
  const normalize = value => value.normalize('NFKC').replace(/\s+/gu, ' ').trim().toLowerCase().replace(/[.!]+$/u, '').trim();
  // Exact labels, scoped to a recognized consent container. Never match a
  // substring such as "accept or reject all" or generic page-wide "No" buttons.
  const rejectLabels = new Set([
    'reject all', 'reject all cookies', 'reject optional cookies', 'decline all',
    'deny all', 'only necessary', 'necessary cookies only', 'use necessary cookies only',
    'alle ablehnen', 'alles ablehnen', 'nur notwendige cookies',
    'nur erforderliche cookies', 'nicht unbedingt erforderliche ablehnen',
    'nur erforderliche cookies zulassen', 'nur notwendige cookies zulassen',
    'nur essenzielle cookies akzeptieren', 'nur notwendige akzeptieren',
    'nur erforderliche akzeptieren', 'alle cookies ablehnen',
    'alle cookies verweigern', 'ablehnen',
    'reject', 'decline', 'reject non-essential cookies', 'accept necessary cookies only',
    'continue without accepting', 'weiter ohne einwilligung',
    'continuer sans accepter', 'refuser',
    'отклонить все', 'отклонить всё', 'отклонить все cookies',
    'отклонить необязательные cookies', 'только необходимые',
    'tout refuser', 'refuser tous les cookies', 'uniquement les cookies nécessaires',
    'rechazar todo', 'rechazar todas', 'rechazar todas las cookies', 'solo necesarias',
    'rifiuta tutti', 'rifiuta tutto', 'rifiuta tutti i cookie', 'solo necessari',
  ].map(normalize));

  const roots = new Set();
  const observers = new Map();
  const attempts = new WeakMap();
  const firstSeen = new WeakMap();
  let timer;
  let retryTimer;
  let running = false;
  let lastScan = 0;
  let pageActive = true;
  let discoveryTimer;
  const buttonSelector = 'button, a, input[type="button"], input[type="submit"], [role="button"]';
  const isRejectButton = button => {
    // YouTube uses a long aria-label while the visible text is "Alle ablehnen".
    // Check both independently instead of letting aria-label mask visible text.
    const labels = [button.getAttribute('aria-label'), button.innerText || button.textContent, button.title];
    if (button.tagName === 'INPUT') labels.push(button.value);
    const ids = (button.getAttribute('aria-labelledby') || '').split(/\s+/u).filter(Boolean);
    if (ids.length) {
      const root = button.getRootNode();
      labels.push(ids.map(id => root.getElementById?.(id)?.textContent || '').join(' '));
    }
    return labels.some(label => label && rejectLabels.has(normalize(label)));
  };
  const clickTextReject = container => {
    for (const button of container.querySelectorAll(buttonSelector)) {
      if (isRejectButton(button) && clickReject(button)) return true;
    }
    return false;
  };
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
      if (clickTextReject(container)) return true;
    }
    return false;
  };
  const clickSiteReject = root => {
    if (clickGoogleReject(root)) return true;
    if (bahnHost) {
      for (const button of root.querySelectorAll('#consent-layer .js-accept-essential-cookies')) {
        if (clickReject(button)) return true;
      }
    }
    if (youtubeHost) {
      for (const dialog of root.querySelectorAll('ytd-consent-bump-v2-lightbox, [role="dialog"], [aria-modal="true"], dialog, #dialog')) {
        if (!dialog.matches('ytd-consent-bump-v2-lightbox') && !/cookies?|куки|кукі/iu.test(dialog.innerText || dialog.textContent || '')) continue;
        if (clickTextReject(dialog)) return true;
      }
    }
    return false;
  };
  const genericConsentContainers = root => Array.from(root.querySelectorAll(
    '[role="dialog"], dialog, [aria-modal="true"], [id*="cookie" i], [id*="consent" i]'
  )).filter(el => {
    if (el === document.body || el === document.documentElement || !visible(el)) return false;
    const text = el.innerText || el.textContent || '';
    if (text.length > 12000 || !/cookies?|куки|кукі/iu.test(text)) return false;
    return el.matches('[role="dialog"], dialog, [aria-modal="true"]') ||
      ['fixed', 'sticky'].includes(getComputedStyle(el).position) ||
      /banner|notice|popup|modal|layer|dialog/iu.test(el.id);
  });
  const schedule = () => {
    if (!pageActive || timer || running) return;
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
    observers.set(root, observer);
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
    if (!pageActive) return;
    running = true;
    lastScan = Date.now();
    let needsRetry = false;
    try {
      for (const root of roots) {
        if (root.host && !root.host.isConnected) {
          observers.get(root)?.disconnect();
          observers.delete(root);
          roots.delete(root);
          continue;
        }
        discover(root);
        let clicked = clickSiteReject(root);
        for (const el of root.querySelectorAll(rejectSelectors.join(','))) {
          if (clicked) break;
          if (clickReject(el)) { clicked = true; break; }
        }
        for (const banner of root.querySelectorAll(bannerSelectors.join(','))) {
          if (!visible(banner)) continue;
          if (!firstSeen.has(banner)) firstSeen.set(banner, Date.now());
          if (!clicked) clicked = clickTextReject(banner);
          const age = Date.now() - firstSeen.get(banner);
          if (settings.visualFallback && !clicked && age >= 6000) hideBanner(banner);
          if (age < 9000) needsRetry = true;
        }
        // Heuristic matches are used only for rejection, never visual hiding.
        for (const banner of genericConsentContainers(root)) {
          if (!firstSeen.has(banner)) firstSeen.set(banner, Date.now());
          if (!clicked) clicked = clickTextReject(banner);
          if (Date.now() - firstSeen.get(banner) < 9000) needsRetry = true;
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

  const start = () => {
    pageActive = true;
    observeRoot(document);
    scan();
    clearInterval(discoveryTimer);
    // Discover shadow roots attached after their hosts without patching attachShadow.
    discoveryTimer = setInterval(schedule, 5000);
  };
  window.addEventListener('pagehide', () => {
    pageActive = false;
    observers.forEach(observer => observer.disconnect());
    observers.clear();
    roots.clear();
    clearTimeout(timer);
    timer = undefined;
    clearTimeout(retryTimer);
    clearInterval(discoveryTimer);
  });
  // Safari restores pages from its back-forward cache. Resume without reloading.
  window.addEventListener('pageshow', event => { if (event.persisted) start(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
  start();
})();
