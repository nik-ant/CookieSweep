// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.2.0
// @author       CookieSweep contributors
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

  const VERSION = '2.2.0';
  const defaults = { enabled: true, visualFallback: false, debug: false, excluded: [] };
  const stored = GM_getValue('cookiesweep.settings', {});
  const settings = { ...defaults, ...(stored && typeof stored === 'object' ? stored : {}) };
  settings.excluded = Array.isArray(settings.excluded) ? settings.excluded : [];
  const host = location.hostname.toLowerCase();
  const excluded = settings.excluded.includes(host);
  const topFrame = window === window.top;
  const googleSearchHost = ['google.com', 'www.google.com', 'google.de', 'www.google.de'].includes(host);
  const consentHost = ['consent.google.com', 'consent.google.de', 'consent.youtube.com'].includes(host);
  const youtubeHost = ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host);
  const bahnHost = host === 'bahn.de' || host.endsWith('.bahn.de');
  const diagnostics = {
    scans: 0, scopes: 0, discoveries: 0, clicks: 0, hidden: 0, errors: 0,
    lastScan: 0, candidates: 0, unmatched: 0, blocked: 0, roots: 0,
    state: !settings.enabled ? 'Disabled' : excluded ? 'Excluded hostname' : 'Starting',
    outcomes: [], platforms: [],
  };
  let inspectDiagnostics = () => {};
  const save = () => GM_setValue('cookiesweep.settings', settings);
  const toggle = key => { settings[key] = !settings[key]; save(); location.reload(); };
  const log = (...args) => { if (settings.debug) console.debug('[CookieSweep]', ...args); };

  function showDiagnostics() {
    inspectDiagnostics();
    const lines = [
      `CookieSweep ${VERSION}`, `Hostname: ${host}`, `State: ${diagnostics.state}`,
      `Languages: 20`, `Detected platforms: ${diagnostics.platforms.join(', ') || 'None recognized'}`,
      `Visible containers / direct controls: ${diagnostics.candidates}`,
      `Scans / scopes: ${diagnostics.scans} / ${diagnostics.scopes}`,
      `Shadow discovery passes: ${diagnostics.discoveries}`,
      `Observed roots: ${diagnostics.roots}`, `Rejection clicks: ${diagnostics.clicks}`,
      `Visually hidden: ${diagnostics.hidden}`, `Scan errors: ${diagnostics.errors}`,
      `Last scan: ${diagnostics.lastScan ? new Date(diagnostics.lastScan).toLocaleTimeString() : 'None'}`,
      '', 'Recent actions:',
      ...diagnostics.outcomes.slice(-5).map(item => `${item.label}: ${item.status}`),
    ];
    if (!diagnostics.outcomes.length) lines.push('No rejection action yet.');
    lines.push('', 'Possible reasons a banner remains:');
    if (!settings.enabled || excluded) lines.push('Processing is disabled for this page.');
    else if (document.hidden) lines.push('Processing pauses in a hidden tab. Return to the website.');
    else {
      if (!diagnostics.candidates) lines.push('No supported visible cookie container or rejection control found during this diagnostic check.');
      if (diagnostics.unmatched) lines.push('A container has no recognized rejection label; a preferences dialog may be required.');
      if (diagnostics.blocked) lines.push('A rejection control is hidden, disabled, or has reached the retry limit.');
      if (diagnostics.outcomes.some(item => item.status === 'Still visible after click')) lines.push('A clicked control is still visible; the website may not have handled it.');
      lines.push('Check extension permissions on consent redirect and frame hostnames.');
    }
    lines.push('', 'This report covers this frame only. It does not read other frames or verify stored consent. Nothing is uploaded.');
    window.alert(lines.join('\n'));
  }

  if (topFrame) {
    GM_registerMenuCommand(`CookieSweep: ${settings.enabled ? 'ON' : 'OFF'}`, () => toggle('enabled'));
    GM_registerMenuCommand(`Visual fallback: ${settings.visualFallback ? 'ON' : 'OFF'}`, () => toggle('visualFallback'));
    GM_registerMenuCommand(`Debug: ${settings.debug ? 'ON' : 'OFF'}`, () => toggle('debug'));
    GM_registerMenuCommand('Diagnostics / Why is the banner still here?', showDiagnostics);
    GM_registerMenuCommand(`${excluded ? 'Include' : 'Exclude'} ${host}`, () => {
      settings.excluded = excluded ? settings.excluded.filter(domain => domain !== host) : [...settings.excluded, host];
      save(); location.reload();
    });
    GM_registerMenuCommand('Clear excluded websites', () => { settings.excluded = []; save(); location.reload(); });
  }
  if (!settings.enabled || excluded) return;

  const rejectSelectors = [
    '#onetrust-reject-all-handler', '#CybotCookiebotDialogBodyButtonDecline',
    '#didomi-notice-disagree-button', '.cmplz-deny', '[data-testid="uc-deny-all-button"]',
    '[data-cookiebanner="reject_button"]', '#truste-consent-required', '.osano-cm-denyAll',
    '#tarteaucitronAllDenied2', '#tarteaucitronAllDenied', '[data-cc="deny"]',
    '[data-cc="accept-necessary"]', 'button.iubenda-cs-reject-btn',
  ];
  const bannerSelectors = [
    '#onetrust-banner-sdk', '#onetrust-consent-sdk', '#CybotCookiebotDialog', '#didomi-host',
    '.cmplz-cookiebanner', '#usercentrics-root', '.osano-cm-window', '#tarteaucitronRoot',
    '#cookie-banner', '#cookie-consent', '.cookie-banner', '.cookie-consent-banner',
    '[data-testid="cookie-banner"]',
  ];
  const siteContainers = [
    ...(googleSearchHost ? ['#CXQnmb', '[data-consent-dialog]'] : []),
    ...(youtubeHost ? ['ytd-consent-bump-v2-lightbox'] : []),
    ...(bahnHost ? ['#consent-layer'] : []),
  ];
  const genericSelector = '[role="dialog"], dialog, [aria-modal="true"], [id*="cookie" i], [id*="consent" i]';
  const knownBannerSelector = [...bannerSelectors, ...siteContainers].join(',');
  const containerSelector = `${knownBannerSelector},${genericSelector}`;
  const buttonSelector = 'button, a, input[type="button"], input[type="submit"], [role="button"]';
  const directSelectors = [
    ...rejectSelectors,
    ...(googleSearchHost || consentHost ? ['button#W0wltc'] : []),
    ...(consentHost ? ['form[action] button[jsname="tWT92d"]'] : []),
    ...(bahnHost ? ['#consent-layer .js-accept-essential-cookies'] : []),
  ].join(',');
  const normalize = value => value.normalize('NFKC').replace(/\s+/gu, ' ').trim().toLowerCase().replace(/[.!]+$/u, '').trim();
  const labelsByLanguage = {
    en: ['reject all', 'reject all cookies', 'reject optional cookies', 'decline all', 'deny all', 'only necessary', 'necessary cookies only', 'use necessary cookies only', 'reject', 'decline', 'reject non-essential cookies', 'accept necessary cookies only', 'continue without accepting'],
    de: ['alle ablehnen', 'alles ablehnen', 'nur notwendige cookies', 'nur erforderliche cookies', 'nicht unbedingt erforderliche ablehnen', 'nur erforderliche cookies zulassen', 'nur notwendige cookies zulassen', 'nur essenzielle cookies akzeptieren', 'nur notwendige akzeptieren', 'nur erforderliche akzeptieren', 'alle cookies ablehnen', 'alle cookies verweigern', 'ablehnen', 'weiter ohne einwilligung'],
    ru: ['отклонить все', 'отклонить всё', 'отклонить все cookies', 'отклонить необязательные cookies', 'только необходимые'],
    fr: ['tout refuser', 'refuser tous les cookies', 'uniquement les cookies nécessaires', 'continuer sans accepter', 'refuser'],
    es: ['rechazar todo', 'rechazar todas', 'rechazar todas las cookies', 'solo necesarias'],
    it: ['rifiuta tutti', 'rifiuta tutto', 'rifiuta tutti i cookie', 'solo necessari'],
    pt: ['rejeitar todos', 'rejeitar tudo', 'recusar todos', 'recusar tudo', 'rejeitar todos os cookies', 'apenas necessários'],
    nl: ['alles weigeren', 'alle cookies weigeren', 'alleen noodzakelijke cookies'],
    pl: ['odrzuć wszystkie', 'odrzuć wszystko', 'odrzuć wszystkie pliki cookie', 'tylko niezbędne'],
    uk: ['відхилити всі', 'відхилити все', 'відхилити всі файли cookie', 'лише необхідні', 'тільки необхідні'],
    cs: ['odmítnout vše', 'odmítnout všechny', 'pouze nezbytné'],
    sk: ['odmietnuť všetko', 'odmietnuť všetky', 'iba nevyhnutné'],
    sv: ['avvisa alla', 'neka alla', 'endast nödvändiga'],
    nb: ['avvis alle', 'kun nødvendige', 'bare nødvendige'],
    da: ['afvis alle', 'kun nødvendige'],
    fi: ['hylkää kaikki', 'vain välttämättömät'],
    tr: ['tümünü reddet', 'hepsini reddet', 'yalnızca gerekli çerezler'],
    ro: ['respinge toate', 'refuză toate', 'doar cele necesare'],
    hu: ['összes elutasítása', 'az összes elutasítása', 'csak a szükségesek'],
    el: ['απόρριψη όλων', 'μόνο απαραίτητα'],
  };
  const rejectLabels = new Set(Object.values(labelsByLanguage).flat().map(normalize));
  const cookieWords = /cookies?|куки|кукі|ciastecz|eväste|informasjonskaps|süti|çerez|μπισκότ|kakor/iu;
  const select = (scope, selector) => [
    ...(scope.nodeType === 1 && scope.matches(selector) ? [scope] : []),
    ...scope.querySelectorAll(selector),
  ];
  const visible = el => {
    if (!el.isConnected || !el.getClientRects().length) return false;
    let ancestor = el;
    while (ancestor) {
      if (ancestor.nodeType === 1 && ancestor.hasAttribute('inert')) return false;
      ancestor = ancestor.parentElement || ancestor.getRootNode()?.host;
    }
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  };
  const rejectLabel = button => {
    const labels = [button.getAttribute('aria-label'), button.innerText || button.textContent, button.title];
    if (button.tagName === 'INPUT') labels.push(button.value);
    const ids = (button.getAttribute('aria-labelledby') || '').split(/\s+/u).filter(Boolean);
    if (ids.length) {
      const root = button.getRootNode();
      labels.push(ids.map(id => root.getElementById?.(id)?.textContent || '').join(' '));
    }
    return labels.map(label => normalize(label || '')).find(label => rejectLabels.has(label));
  };
  const isGenericContainer = el => {
    if (el === document.body || el === document.documentElement || !visible(el)) return false;
    const text = el.innerText || el.textContent || '';
    if (text.length > 12000 || !cookieWords.test(text)) return false;
    return el.matches('[role="dialog"], dialog, [aria-modal="true"]') ||
      ['fixed', 'sticky'].includes(getComputedStyle(el).position) ||
      /banner|notice|popup|modal|layer|dialog/iu.test(el.id);
  };

  const observers = new Map();
  const pending = new Set();
  const attempts = new WeakMap();
  const firstSeen = new WeakMap();
  const hiddenBanners = new WeakSet();
  const waiting = new Map();
  let scanTimer, retryTimer, discoveryTimer, outcomeTimer;
  let running = false;
  let active = false;
  let lastScan = 0;
  let discoveryDelay = 5000;

  const actionContainer = button => {
    let el = button.parentElement;
    while (el) {
      if (el.matches(containerSelector) && (el.matches(knownBannerSelector) || isGenericContainer(el))) return el;
      el = el.parentElement || el.getRootNode()?.host;
    }
    return undefined;
  };
  const verifyOutcomes = () => {
    outcomeTimer = undefined;
    if (!active) return;
    const now = Date.now();
    for (const [button, item] of waiting) {
      if (item.container && !visible(item.container)) {
        item.status = hiddenBanners.has(item.container) ? 'Visually hidden; refusal unverified' : 'Banner no longer visible; refusal unverified';
        waiting.delete(button);
      } else if (!visible(button)) {
        item.status = 'Rejection control no longer visible; refusal unverified';
        waiting.delete(button);
      } else if (now - item.time >= 3000) {
        item.status = 'Still visible after click';
        waiting.delete(button);
        enqueue(item.container || button);
      }
    }
    if (waiting.size) outcomeTimer = setTimeout(verifyOutcomes, 500);
  };
  const clickReject = button => {
    diagnostics.candidates++;
    if (!visible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') {
      diagnostics.blocked++;
      return false;
    }
    const prior = attempts.get(button) || { count: 0, time: 0 };
    if (prior.count >= 2 || Date.now() - prior.time < 3000) {
      diagnostics.blocked++;
      return false;
    }
    attempts.set(button, { count: prior.count + 1, time: Date.now() });
    const item = { label: rejectLabel(button) || 'Known rejection control', time: Date.now(), container: actionContainer(button), status: 'Rejection clicked; result pending' };
    diagnostics.outcomes.push(item);
    if (diagnostics.outcomes.length > 20) diagnostics.outcomes.shift();
    waiting.set(button, item);
    if (waiting.size > 20) {
      const oldest = waiting.keys().next().value;
      waiting.get(oldest).status = 'Result no longer tracked';
      waiting.delete(oldest);
    }
    diagnostics.clicks++;
    log('Clicking reject', item.label);
    // Record before clicking: the site may synchronously remove the dialog.
    try { button.click(); } catch (error) {
      item.status = 'Click failed';
      waiting.delete(button);
      diagnostics.errors++;
      log('Click failed', error);
      return false;
    }
    clearTimeout(outcomeTimer);
    outcomeTimer = setTimeout(verifyOutcomes, 500);
    return true;
  };
  const clickTextReject = container => {
    let matched = false;
    for (const button of select(container, buttonSelector)) {
      if (!rejectLabel(button)) continue;
      matched = true;
      if (clickReject(button)) return true;
    }
    if (!matched) diagnostics.unmatched++;
    return false;
  };
  const schedule = () => {
    if (!active || scanTimer || running || !pending.size) return;
    scanTimer = setTimeout(scan, Math.max(150, 500 - (Date.now() - lastScan)));
  };
  function enqueue(node) {
    if (!active || !node) return;
    const scope = node.nodeType === 3 ? node.parentElement : node;
    if (!scope?.querySelectorAll || (scope.nodeType === 1 && !scope.isConnected)) return;
    if (pending.has(document)) return;
    if (scope === document || pending.size >= 40) { pending.clear(); pending.add(document); }
    else {
      pending.add(scope);
      // A new button or text node may be inside a banner with an unchanged ID.
      const container = scope.nodeType === 1 ? scope.closest(containerSelector) : undefined;
      if (container && container !== scope) pending.add(container);
    }
    schedule();
  }
  const observeRoot = root => {
    if (observers.has(root)) return;
    const observer = new MutationObserver(records => {
      if (!active) return;
      for (const record of records) {
        if (record.type === 'childList') {
          for (const node of record.addedNodes) enqueue(node);
          // Removed content can reveal an existing control in the same banner.
          const parent = record.target.nodeType === 1 ? record.target.closest(containerSelector) : undefined;
          if (parent) enqueue(parent);
        } else enqueue(record.target);
      }
    });
    observer.observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'open', 'disabled', 'aria-hidden', 'aria-label', 'aria-labelledby', 'aria-disabled', 'inert'],
    });
    observers.set(root, observer);
    diagnostics.roots = observers.size;
  };
  const discover = scope => {
    diagnostics.discoveries++;
    // Only the changed subtree is walked during ordinary mutation handling.
    for (const el of select(scope, '*')) {
      if (!el.shadowRoot) continue;
      observeRoot(el.shadowRoot);
      enqueue(el.shadowRoot);
    }
  };
  const prune = () => {
    for (const [root, observer] of observers) {
      if (root.host && !root.host.isConnected) { observer.disconnect(); observers.delete(root); }
    }
    diagnostics.roots = observers.size;
  };
  const platformPatterns = {
    OneTrust: '#onetrust-consent-sdk, #onetrust-banner-sdk',
    Cookiebot: '#CybotCookiebotDialog', Didomi: '#didomi-host',
    Complianz: '.cmplz-cookiebanner', Usercentrics: '#usercentrics-root, [data-testid="uc-deny-all-button"]',
    Osano: '.osano-cm-window', tarteaucitron: '#tarteaucitronRoot',
    iubenda: '#iubenda-cs-banner, button.iubenda-cs-reject-btn',
    CookieConsent: '[data-cc="accept-necessary"]',
    ...(googleSearchHost ? { 'Google Search': '#CXQnmb, button#W0wltc' } : {}),
    ...(consentHost ? { 'Google / YouTube consent': 'form[action]' } : {}),
    ...(youtubeHost ? { YouTube: 'ytd-consent-bump-v2-lightbox, [role="dialog"]' } : {}),
    ...(bahnHost ? { Bahn: '#consent-layer' } : {}),
  };
  inspectDiagnostics = () => {
    diagnostics.candidates = diagnostics.unmatched = diagnostics.blocked = 0;
    if (!active) return;
    prune();
    const platforms = new Set();
    const containers = new Set();
    const controls = new Set();
    for (const root of observers.keys()) {
      for (const [platform, selector] of Object.entries(platformPatterns)) {
        if (select(root, selector).length) platforms.add(platform);
      }
      for (const button of select(root, directSelectors)) if (visible(button)) controls.add(button);
      for (const container of select(root, containerSelector)) {
        if (visible(container) && (container.matches(knownBannerSelector) || isGenericContainer(container))) containers.add(container);
      }
      if (consentHost && root === document) containers.add(root);
    }
    diagnostics.platforms = [...platforms];
    diagnostics.candidates = containers.size + controls.size;
    for (const container of containers) {
      const buttons = select(container, buttonSelector).filter(button => visible(button) && rejectLabel(button));
      if (!buttons.length) diagnostics.unmatched++;
      for (const button of buttons) controls.add(button);
    }
    for (const button of controls) {
      if (button.disabled || button.getAttribute('aria-disabled') === 'true' || (attempts.get(button)?.count || 0) >= 2) diagnostics.blocked++;
    }
  };
  const scheduleDiscovery = () => {
    clearTimeout(discoveryTimer);
    if (!active) return;
    discoveryTimer = setTimeout(() => {
      discoveryDelay = Math.min(discoveryDelay * 2, 60000);
      enqueue(document);
      scheduleDiscovery();
    }, discoveryDelay);
  };
  function scan() {
    scanTimer = undefined;
    if (!active) return;
    running = true;
    lastScan = Date.now();
    diagnostics.lastScan = lastScan;
    diagnostics.scans++;
    diagnostics.candidates = diagnostics.unmatched = diagnostics.blocked = 0;
    const scopes = [...pending];
    pending.clear();
    let nextRetry = Infinity;
    try {
      prune();
      for (const scope of scopes) {
        if ((scope.nodeType === 1 && !scope.isConnected) || (scope.host && !scope.host.isConnected)) continue;
        diagnostics.scopes++;
        discover(scope);
        let clicked = false;
        for (const button of select(scope, directSelectors)) {
          if (clickReject(button)) { clicked = true; break; }
        }
        const containers = new Set(select(scope, knownBannerSelector));
        for (const el of select(scope, genericSelector)) if (isGenericContainer(el)) containers.add(el);
        if (consentHost && scope === document) containers.add(document);
        for (const container of containers) {
          if (container !== document && !visible(container)) continue;
          diagnostics.candidates++;
          if (!firstSeen.has(container)) firstSeen.set(container, Date.now());
          if (!clicked) clicked = clickTextReject(container);
          const age = Date.now() - firstSeen.get(container);
          if (age < 9000) nextRetry = Math.min(nextRetry, 3000);
          // Only known vendor containers can be hidden, never heuristic or site dialogs.
          if (settings.visualFallback && container.nodeType === 1 && container.matches(bannerSelectors.join(',')) &&
              container !== document.body && container !== document.documentElement && !clicked && age >= 6000) {
            container.style.setProperty('display', 'none', 'important');
            hiddenBanners.add(container);
            diagnostics.hidden++;
            const item = { label: 'Known consent banner', status: 'Visually hidden; refusal unverified' };
            diagnostics.outcomes.push(item);
            if (diagnostics.outcomes.length > 20) diagnostics.outcomes.shift();
          }
        }
      }
      diagnostics.state = 'Watching page changes';
    } catch (error) {
      diagnostics.errors++;
      diagnostics.state = 'Scan error; see debug console';
      log('Scan failed', error);
    } finally {
      running = false;
      // Do not cancel an earlier banner retry because an unrelated scope changed.
      if (nextRetry < Infinity && !retryTimer) retryTimer = setTimeout(() => {
        retryTimer = undefined;
        enqueue(document);
      }, nextRetry);
      schedule();
    }
  }
  const pause = state => {
    active = false;
    for (const observer of observers.values()) observer.disconnect();
    observers.clear();
    pending.clear();
    for (const timer of [scanTimer, retryTimer, discoveryTimer, outcomeTimer]) clearTimeout(timer);
    scanTimer = retryTimer = discoveryTimer = outcomeTimer = undefined;
    diagnostics.roots = 0;
    diagnostics.state = state;
  };
  const start = () => {
    if (active || document.hidden) return;
    active = true;
    diagnostics.state = 'Watching page changes';
    discoveryDelay = 5000;
    observeRoot(document);
    enqueue(document);
    scheduleDiscovery();
    if (waiting.size) outcomeTimer = setTimeout(verifyOutcomes, 500);
  };
  window.addEventListener('pagehide', () => pause('Page suspended'));
  window.addEventListener('pageshow', event => { if (event.persisted) start(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause('Paused in hidden tab');
    else start();
  });
  if (document.hidden) diagnostics.state = 'Paused in hidden tab';
  start();
})();
