// ==UserScript==
// @name         CookieSweep
// @namespace    cookiesweep.local
// @version      2.6.0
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

  const VERSION = '2.6.0';
  const defaults = { enabled: true, visualFallback: false, openSettings: false, debug: false, excluded: [] };
  const loadSettings = () => {
    const stored = GM_getValue('cookiesweep.settings', {});
    const loaded = { ...defaults, ...(stored && typeof stored === 'object' ? stored : {}) };
    loaded.excluded = Array.isArray(loaded.excluded) ? loaded.excluded.filter(domain => typeof domain === 'string') : [];
    return loaded;
  };
  const settings = loadSettings();
  const host = location.hostname.toLowerCase();
  const topFrame = window === window.top;
  // Not every browser exposes ancestorOrigins; without it a frame knows only its own hostname.
  const topHost = topFrame ? host : (() => {
    try { return new URL(Array.from(location.ancestorOrigins).at(-1)).hostname.toLowerCase(); } catch { return undefined; }
  })();
  const siteOf = hostname => hostname.replace(/^www\./u, '');
  const covers = (domain, hostname) => hostname === siteOf(domain) || hostname.endsWith(`.${siteOf(domain)}`);
  const excludedBy = settings.excluded.find(domain => covers(domain, host) || (topHost && covers(domain, topHost)));
  const excluded = excludedBy !== undefined;
  // google.com, google.fr, google.co.uk, google.com.br, and so on.
  const googleDomain = 'google\\.(?:com|cat|[a-z]{2}|com?\\.[a-z]{2})';
  const googleSearchHost = new RegExp(`^(?:www\\.)?${googleDomain}$`, 'u').test(host);
  const consentHost = host === 'consent.youtube.com' || new RegExp(`^consent\\.${googleDomain}$`, 'u').test(host);
  const youtubeHost = ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host);
  const bahnHost = host === 'bahn.de' || host.endsWith('.bahn.de');
  const diagnostics = {
    scans: 0, scopes: 0, discoveries: 0, clicks: 0, hidden: 0, errors: 0,
    lastScan: 0, candidates: 0, unmatched: 0, blocked: 0, guarded: 0, roots: 0,
    state: !settings.enabled ? 'Disabled' : excluded ? `Excluded by ${excludedBy}` : 'Starting',
    outcomes: [], platforms: [],
  };
  let inspectDiagnostics = () => {};
  let handsOff = false;
  // Reread storage before writing: another tab may have saved changes since this page loaded.
  const updateSettings = change => {
    const latest = loadSettings();
    GM_setValue('cookiesweep.settings', { ...latest, ...change(latest) });
    location.reload();
  };
  // Invert the value shown in this page's menu, not a newer value from another tab.
  const toggle = key => updateSettings(() => ({ [key]: !settings[key] }));
  // Frames of one page run separate script instances. They share only when the user or the script last acted on this site.
  const readShared = () => {
    const shared = GM_getValue('cookiesweep.frames', null);
    return topHost && shared && typeof shared === 'object' && shared.host === topHost ? shared : {};
  };
  const share = change => { if (topHost) GM_setValue('cookiesweep.frames', { ...readShared(), host: topHost, ...change }); };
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
    else if (handsOff) lines.push('Processing stopped because you opened or used cookie settings. Reload the page to resume.');
    else if (document.hidden) lines.push('Processing pauses in a hidden tab. Return to the website.');
    else {
      if (!diagnostics.candidates) lines.push('No supported visible cookie container or rejection control found during this diagnostic check.');
      if (diagnostics.unmatched) lines.push(`A container has no recognized rejection label; a preferences dialog may be required.${settings.openSettings ? '' : ' “Refuse through settings” in the menu can handle OneTrust, Cookiebot, and CookieYes.'}`);
      if (diagnostics.blocked) lines.push('A rejection control is hidden, disabled, or has reached the retry limit.');
      if (diagnostics.guarded) lines.push('A known rejection control is labelled as acceptance or subscription, so it was not clicked.');
      if (diagnostics.outcomes.some(item => item.status === 'Still visible after click')) lines.push('A clicked control is still visible; the website may not have handled it.');
      lines.push('Check extension permissions on consent redirect and frame hostnames.');
    }
    lines.push('', 'This report covers this frame only. It does not read other frames or verify stored consent. Nothing is uploaded.');
    window.alert(lines.join('\n'));
  }

  if (topFrame) {
    GM_registerMenuCommand(`CookieSweep: ${settings.enabled ? 'ON' : 'OFF'}`, () => toggle('enabled'));
    GM_registerMenuCommand(`Visual fallback: ${settings.visualFallback ? 'ON' : 'OFF'}`, () => toggle('visualFallback'));
    GM_registerMenuCommand(`Refuse through settings: ${settings.openSettings ? 'ON' : 'OFF'}`, () => toggle('openSettings'));
    GM_registerMenuCommand(`Debug: ${settings.debug ? 'ON' : 'OFF'}`, () => toggle('debug'));
    GM_registerMenuCommand('Diagnostics / Why is the banner still here?', showDiagnostics);
    GM_registerMenuCommand(excluded ? `Include ${excludedBy}` : `Exclude ${siteOf(host)}`, () => updateSettings(latest => {
      const others = latest.excluded.filter(domain => !covers(domain, host));
      return { excluded: excluded ? others : [...others, siteOf(host)] };
    }));
    GM_registerMenuCommand('Clear excluded websites', () => updateSettings(() => ({ excluded: [] })));
  }
  if (!settings.enabled || excluded) return;

  const rejectSelectors = [
    '#onetrust-reject-all-handler', '#CybotCookiebotDialogBodyButtonDecline',
    '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll',
    '#didomi-notice-disagree-button', '.cmplz-deny', '[data-testid="uc-deny-all-button"]',
    '[data-cookiebanner="reject_button"]', '#truste-consent-required', '.osano-cm-denyAll',
    '#tarteaucitronAllDenied2', '#tarteaucitronAllDenied', '[data-cc="deny"]',
    '[data-cc="accept-necessary"]', 'button.iubenda-cs-reject-btn',
    '#cc-main .cm__btn[data-role="necessary"]', '.cky-consent-container [data-cky-tag="reject-button"]', '#cky-btn-reject',
    '#cmpbox .cmpboxbtnno', '.klaro .cn-decline', '#shopify-pc__banner__btn-decline',
    '#dux-privacy [data-component-name="reject"]', '#hs-eu-decline-button',
    '.brlbs-btn-accept-only-essential', 'a[data-cookie-refuse]', '#cookiescript_reject',
    '#cookie-notice #cn-refuse-cookie', '#gdpr-cookie-consent-bar #cookie_action_reject',
    '.moove-gdpr-infobar-reject-btn', '[data-tid="banner-decline"]',
    // Checked further in directControls.
    '.sp_choice_type_13', '[data-action-type="deny"]',
  ];
  const bannerSelectors = [
    '#onetrust-banner-sdk', '#onetrust-consent-sdk', '#CybotCookiebotDialog', '#didomi-host',
    '.cmplz-cookiebanner', '#usercentrics-root', '.osano-cm-window', '#tarteaucitronRoot',
    '#cookie-banner', '#cookie-consent', '.cookie-banner', '.cookie-consent-banner',
    '[data-testid="cookie-banner"]', '#usercentrics-cmp-ui', '#cc-main .cm', '#qc-cmp2-container',
    '.cky-consent-container', '#cky-consent', '#cmpbox', '.klaro .cookie-notice', '#shopify-pc__banner',
    '#hs-eu-cookie-confirmation', '#BorlabsCookieBox', '#cookiescript_injected', '#cookie-notice',
    '#gdpr-cookie-consent-bar', '#moove_gdpr_cookie_info_bar', '#termly-code-snippet-support',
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
  // Uppercase text loses Greek accents and the Turkish dotted/dotless i distinction, so fold both.
  const foldCase = value => value.toLowerCase().normalize('NFD').replace(/(\p{Script=Greek})\u0301/gu, '$1')
    .replace(/i\u0307/gu, 'i').replace(/ı/gu, 'i').normalize('NFKC');
  const normalize = value => foldCase(value.normalize('NFKC')).replace(/\s+/gu, ' ').trim().replace(/’/gu, "'").replace(/[\s.!→›»>×✕]+$/u, '');
  const labelsByLanguage = {
    en: ['reject all', 'reject all cookies', 'reject optional cookies', 'decline all', 'deny all', 'only necessary', 'necessary cookies only', 'use necessary cookies only', 'reject', 'decline', 'reject non-essential cookies', 'accept necessary cookies only', 'continue without accepting', 'necessary only', 'essential only', 'only essential', 'only necessary cookies', 'only essential cookies', 'essential cookies only', 'strictly necessary only', 'strictly necessary cookies only', 'use essential cookies only', 'allow necessary cookies only', 'allow essential cookies only', 'accept necessary only', 'accept essential only', 'accept only necessary', 'accept only essential', 'accept only necessary cookies', 'accept only essential cookies', 'accept essential cookies only', 'continue with necessary cookies only', 'continue with essential cookies only', 'reject cookies', 'reject optional', 'reject non-essential', 'reject unnecessary cookies', 'reject additional cookies', 'reject all optional cookies', 'reject all non-essential cookies', 'decline cookies', 'decline all cookies', 'decline optional cookies', 'decline non-essential cookies', 'deny cookies', 'deny all cookies', 'refuse all', 'refuse cookies', 'refuse all cookies', 'disagree to all', 'disagree', 'i disagree', 'do not accept', 'i do not accept', 'do not consent', 'deny', 'refuse', 'continue without agreeing', 'disagree and close', 'allow essential cookies', 'allow necessary cookies', 'allow only necessary', 'allow only essential', 'allow necessary only', 'allow essential only', 'allow only necessary cookies', 'allow only essential cookies', 'allow required cookies only', 'do not accept cookies', 'i do not accept cookies', 'required only', 'only required', 'only required cookies', 'required cookies only', 'essential only cookies', 'accept necessary', 'accept essential', 'accept necessary cookies', 'accept essential cookies', 'accept only required cookies', 'i accept only necessary cookies', 'reject all but necessary', 'reject all non-essential', 'reject non essential', 'reject non-necessary cookies', 'reject all and close', 'deny optional', 'deny non-essential', 'deny non-essential cookies', 'only use essential cookies', 'use only necessary cookies', 'only accept necessary cookies', 'only allow essential cookies', 'only allow necessary cookies', 'continue with only necessary cookies', 'continue without consent', 'no thanks, only necessary cookies', 'i decline', 'i reject', 'i do not agree', "don't accept", 'no thanks', 'no, thanks', 'no, thank you'],
    de: ['alle ablehnen', 'alles ablehnen', 'nur notwendige cookies', 'nur erforderliche cookies', 'nicht unbedingt erforderliche ablehnen', 'nur erforderliche cookies zulassen', 'nur notwendige cookies zulassen', 'nur essenzielle cookies akzeptieren', 'nur notwendige akzeptieren', 'nur erforderliche akzeptieren', 'alle cookies ablehnen', 'alle cookies verweigern', 'ablehnen', 'weiter ohne einwilligung', 'nur notwendige', 'nur erforderliche', 'nur essenzielle', 'nur essenzielle cookies', 'nur technisch notwendige', 'nur technisch notwendige cookies', 'nur technisch erforderliche cookies', 'nur notwendige cookies akzeptieren', 'nur notwendige cookies verwenden', 'nur notwendige cookies erlauben', 'nur notwendige erlauben', 'nur notwendige zulassen', 'nur erforderliche cookies akzeptieren', 'nur erforderliche cookies verwenden', 'nur essenzielle akzeptieren', 'nur essenzielle cookies erlauben', 'cookies ablehnen', 'optionale cookies ablehnen', 'alle optionalen cookies ablehnen', 'nicht notwendige cookies ablehnen', 'ablehnen und schließen', 'ohne einwilligung fortfahren', 'ohne zustimmung fortfahren', 'weiter ohne zustimmung', 'alle verweigern', 'alles verweigern', 'cookies verweigern', 'verweigern', 'nicht akzeptieren', 'nicht zustimmen', 'technisch notwendige annehmen', 'nur notwendige technologien', 'einwilligung ablehnen', 'nur essentielle', 'nur essentielle cookies', 'nur essentielle cookies akzeptieren', 'nur funktionale cookies', 'nur funktionale cookies akzeptieren', 'nur notwendige cookies annehmen', 'optionale ablehnen', 'fortfahren ohne akzeptieren', 'fortfahren ohne zu akzeptieren', 'notwendige akzeptieren', 'notwendige cookies akzeptieren', 'nur technisch notwendige akzeptieren', 'nur technisch notwendige cookies akzeptieren', 'nur unbedingt erforderliche cookies', 'alle nicht notwendigen cookies ablehnen', 'ohne einwilligung weiter', 'nichts akzeptieren', 'ablehnen und fortfahren', 'ich lehne ab', 'nicht einverstanden', 'nicht erlauben'],
    ru: ['отклонить все', 'отклонить всё', 'отклонить все cookies', 'отклонить необязательные cookies', 'только необходимые', 'отклонить все файлы cookie', 'отклонить все куки', 'отклонить cookies', 'отклонить необязательные', 'только необходимые cookies', 'только необходимые файлы cookie', 'только обязательные', 'только обязательные cookies', 'принять только необходимые', 'отклонить', 'отказаться', 'принимать только необходимые файлы cookie'],
    fr: ['tout refuser', 'refuser tous les cookies', 'uniquement les cookies nécessaires', 'continuer sans accepter', 'refuser', 'refuser tout', 'tout rejeter', 'rejeter tout', 'refuser les cookies', 'refuser et continuer', 'refuser les cookies optionnels', 'cookies nécessaires uniquement', 'uniquement nécessaires', 'accepter uniquement les cookies nécessaires', "n'accepter que les cookies nécessaires", 'je refuse', 'rejeter', "je n'accepte pas", 'ne pas accepter et fermer', 'refuser et fermer', 'refuser les cookies non nécessaires', 'refuser les cookies non essentiels', 'utiliser uniquement les cookies nécessaires', 'accepter uniquement les cookies essentiels', 'cookies essentiels uniquement', 'nécessaires uniquement', 'poursuivre sans accepter', 'rejeter tous les cookies', 'tout interdire', 'tout décliner', "je n'accepte rien", 'non merci', 'non, merci', 'décliner'],
    es: ['rechazar todo', 'rechazar todas', 'rechazar todas las cookies', 'solo necesarias', 'rechazar cookies', 'rechazar las cookies', 'rechazar opcionales', 'rechazar cookies opcionales', 'solo cookies necesarias', 'solo las necesarias', 'solo las cookies necesarias', 'aceptar solo las necesarias', 'aceptar solo necesarias', 'continuar sin aceptar', 'rechazar', 'denegar', 'rechazarlas todas', 'rechazar y cerrar', 'rechazar y continuar', 'denegar todas', 'denegar todo', 'solo usar cookies necesarias', 'aceptar solo cookies necesarias', 'aceptar solo las cookies esenciales', 'solo esenciales', 'solo cookies esenciales', 'rechazar cookies no esenciales', 'no acepto', 'no aceptar', 'declinar'],
    it: ['rifiuta tutti', 'rifiuta tutto', 'rifiuta tutti i cookie', 'solo necessari', 'rifiuta cookie', 'rifiuta i cookie', 'rifiuta tutti i cookies', 'solo cookie necessari', 'solo i cookie necessari', 'solo cookie tecnici', 'accetta solo i necessari', 'accetta solo necessari', 'accetta solo cookie necessari', 'usa solo i cookie necessari', 'continua senza accettare', 'rifiuta', 'rifiuto', 'accetta solo i cookie essenziali'],
    pt: ['rejeitar todos', 'rejeitar tudo', 'recusar todos', 'recusar tudo', 'rejeitar todos os cookies', 'apenas necessários', 'rejeitar cookies', 'rejeitar cookies opcionais', 'recusar cookies', 'recusar todos os cookies', 'somente necessários', 'apenas cookies necessários', 'somente cookies necessários', 'aceitar apenas necessários', 'continuar sem aceitar', 'rejeitar', 'recusar'],
    nl: ['alles weigeren', 'alle cookies weigeren', 'alleen noodzakelijke cookies', 'alles afwijzen', 'alle cookies afwijzen', 'cookies weigeren', 'weiger alles', 'weiger alle cookies', 'weiger cookies', 'optionele cookies weigeren', 'alleen noodzakelijk', 'alleen noodzakelijke', 'alleen essentiële cookies', 'accepteer alleen noodzakelijke cookies', 'doorgaan zonder te accepteren', 'weigeren', 'afwijzen', 'alleen functionele cookies', 'alleen vereiste cookies', 'enkel noodzakelijke cookies', 'alle weigeren', 'weiger alle', 'accepteer noodzakelijke cookies', 'geen cookies toestaan', 'doorgaan zonder akkoord te gaan', 'doorgaan zonder toestemming', 'doorgaan zonder cookies', 'niet akkoord', 'ik ga niet akkoord', 'niet accepteren', 'ik weiger', 'weiger'],
    pl: ['odrzuć wszystkie', 'odrzuć wszystko', 'odrzuć wszystkie pliki cookie', 'tylko niezbędne', 'odrzuć pliki cookie', 'odrzuć cookies', 'odrzuć opcjonalne', 'odrzuć wszystkie cookies', 'tylko niezbędne pliki cookie', 'tylko niezbędne cookies', 'akceptuj tylko niezbędne', 'zaakceptuj tylko niezbędne', 'kontynuuj bez akceptacji', 'odrzuć', 'odmów', 'odrzucenie wszystkich', 'odrzucam wszystkie', 'odrzuć wszystkie pliki cookies', 'odrzuć wszystkie zgody', 'akceptuj niezbędne', 'zezwól tylko na niezbędne', 'tylko wymagane', 'kontynuuj bez wyrażania zgody', 'kontynuuj bez akceptowania', 'nie zgadzam się', 'nie akceptuję', 'nie wyrażam zgody', 'odmowa', 'odmawiam', 'odrzucam'],
    uk: ['відхилити всі', 'відхилити все', 'відхилити всі файли cookie', 'лише необхідні', 'тільки необхідні', 'відхилити всі cookies', 'відхилити cookies', 'лише необхідні файли cookie', 'тільки необхідні файли cookie', 'прийняти лише необхідні', 'прийняти тільки необхідні', 'відхилити', 'відмовитися'],
    cs: ['odmítnout vše', 'odmítnout všechny', 'pouze nezbytné', 'odmítnout cookies', 'odmítnout volitelné', 'pouze nezbytné cookies', 'pouze nutné', 'pouze nutné cookies', 'jen nezbytné', 'přijmout pouze nezbytné', 'povolit pouze nezbytné', 'odmítnout'],
    sk: ['odmietnuť všetko', 'odmietnuť všetky', 'iba nevyhnutné', 'odmietnuť cookies', 'iba nevyhnutné cookies', 'len nevyhnutné', 'len nevyhnutné cookies', 'prijať iba nevyhnutné', 'odmietnuť'],
    sv: ['avvisa alla', 'neka alla', 'endast nödvändiga', 'avvisa alla cookies', 'neka alla cookies', 'avvisa cookies', 'endast nödvändiga cookies', 'endast nödvändiga kakor', 'bara nödvändiga', 'bara nödvändiga cookies', 'godkänn endast nödvändiga', 'acceptera endast nödvändiga', 'avvisa', 'neka'],
    nb: ['avvis alle', 'kun nødvendige', 'bare nødvendige', 'avvis alle cookies', 'avvis alle informasjonskapsler', 'avslå alle', 'kun nødvendige informasjonskapsler', 'bare nødvendige informasjonskapsler', 'godta kun nødvendige', 'godta bare nødvendige', 'avvis', 'avslå'],
    da: ['afvis alle', 'kun nødvendige', 'afvis alle cookies', 'afvis cookies', 'afslå alle', 'kun nødvendige cookies', 'accepter kun nødvendige', 'tillad kun nødvendige', 'afvis', 'afslå'],
    fi: ['hylkää kaikki', 'vain välttämättömät', 'hylkää kaikki evästeet', 'hylkää evästeet', 'vain välttämättömät evästeet', 'hyväksy vain välttämättömät', 'salli vain välttämättömät', 'hylkää'],
    tr: ['tümünü reddet', 'hepsini reddet', 'yalnızca gerekli çerezler', 'tüm çerezleri reddet', 'çerezleri reddet', 'yalnızca gerekli', 'yalnızca zorunlu çerezler', 'sadece gerekli çerezler', 'sadece zorunlu çerezler', 'reddet'],
    ro: ['respinge toate', 'refuză toate', 'doar cele necesare', 'respinge tot', 'refuză tot', 'respinge toate cookie-urile', 'doar necesare', 'doar cookie-uri necesare', 'acceptă doar necesare', 'respinge', 'refuză'],
    hu: ['összes elutasítása', 'az összes elutasítása', 'csak a szükségesek', 'mindet elutasítom', 'mindent elutasít', 'összes süti elutasítása', 'csak a szükséges sütik', 'csak a szükségeseket', 'elutasítom', 'elutasítás'],
    el: ['απόρριψη όλων', 'μόνο απαραίτητα', 'απόρριψη όλων των cookies', 'απόρριψη cookies', 'μόνο τα απαραίτητα', 'μόνο απαραίτητα cookies', 'αποδοχή μόνο των απαραίτητων', 'απόρριψη'],
  };
  const rejectLabels = new Set(Object.values(labelsByLanguage).flat().map(normalize));
  // Also common in unrelated dialogs (invitations, calls, terms), so these need evidence of a consent prompt.
  const ambiguousLabels = new Set([
    'reject', 'decline', 'deny', 'refuse', 'disagree', 'i disagree', 'do not accept', 'i do not accept', 'do not consent',
    'ablehnen', 'verweigern', 'nicht akzeptieren', 'nicht zustimmen', 'ablehnen und schließen', 'отклонить', 'отказаться',
    'refuser', 'rejeter', 'je refuse', "je n'accepte pas", 'refuser et continuer', 'rechazar', 'denegar', 'rifiuta', 'rifiuto',
    'rejeitar', 'recusar', 'weigeren', 'afwijzen', 'odrzuć', 'odmów', 'відхилити', 'відмовитися', 'odmítnout', 'odmietnuť',
    'avvisa', 'neka', 'avvis', 'avslå', 'afvis', 'afslå', 'hylkää', 'reddet', 'respinge', 'refuză', 'elutasítom', 'elutasítás', 'απόρριψη',
    'i decline', 'i reject', 'i do not agree', "don't accept", 'no thanks', 'no, thanks', 'no, thank you', 'ablehnen und fortfahren', 'ich lehne ab', 'nicht einverstanden', 'nicht erlauben', 'disagree and close', 'continue without agreeing', 'non merci', 'non, merci', 'décliner', 'no acepto', 'no aceptar', 'declinar', 'rechazar y cerrar', 'rechazar y continuar', 'refuser et fermer', 'ne pas accepter et fermer', 'nichts akzeptieren', "je n'accepte rien", 'niet akkoord', 'ik ga niet akkoord', 'niet accepteren', 'ik weiger', 'weiger', 'nie zgadzam się', 'nie akceptuję', 'nie wyrażam zgody', 'odmowa', 'odmawiam', 'odrzucam', 'required only', 'only required', 'accept necessary', 'accept essential',
  ].map(normalize));
  const cookieWords = /cook[iİ]es?|куки|кукі|ciastecz|eväste|informasjonskaps|süti|çerez|μπισκ[όο]τ|kakor/iu;
  // Stems of “we use cookies” in the remaining languages. \b does not work next to non-Latin letters.
  const useStems = 'использу|використов|utiliz|usamos|usiamo|gebruik|używa|wykorzyst|stosuj|použív|använd|bruger|bruker|anvend|käyt|kullan|folosi|használ|χρησιμοποι';
  const cookieUseStems = new RegExp(`(?:${useStems})[^.!?]{0,80}(?:${cookieWords.source})|(?:${cookieWords.source})[^.!?]{0,80}(?:${useStems})`, 'iu');
  const consentNames = /cookie|consent|gdpr/iu;
  const cookieUse = /\b(?:us(?:e[sd]?|ing)|stor(?:e[sd]?|ing)|sets?|plac(?:e[sd]?|ing)|verwende\p{L}*|nutz\p{L}*|setz\p{L}*|speicher\p{L}*|einsatz|utilis\p{L}*|dépos\p{L}*|stock\p{L}*)(?!\p{L})[^.!?]{0,80}\bcookies?\b|\bcookies?\b[^.!?]{0,80}\b(?:used|stored|verwendet|genutzt|gesetzt|gespeichert|utilisés|déposés)(?!\p{L})/iu;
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
  // Stricter than visible(): also notices banners faded out through an ancestor or moved off the screen.
  const onScreen = el => {
    if (!visible(el) || !(el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)) return false;
    for (let ancestor = el; ancestor; ancestor = ancestor.parentElement || ancestor.getRootNode().host) {
      if (getComputedStyle(ancestor).position !== 'fixed') continue;
      const { top, bottom, left, right } = el.getBoundingClientRect();
      return bottom > 0 && right > 0 && top < window.innerHeight && left < window.innerWidth;
    }
    return true;
  };
  const buttonLabels = button => {
    const labels = [button.getAttribute('aria-label'), button.innerText, button.textContent, button.title];
    if (button.tagName === 'INPUT') labels.push(button.value);
    const ids = (button.getAttribute('aria-labelledby') || '').split(/\s+/u).filter(Boolean);
    if (ids.length) {
      const root = button.getRootNode();
      labels.push(ids.map(id => root.getElementById?.(id)?.textContent || '').join(' '));
    }
    return labels.map(label => normalize(label || '')).filter(Boolean);
  };
  const rejectLabel = button => buttonLabels(button).find(label => rejectLabels.has(label));
  // Last check before a click: a vendor may reuse a known rejection selector for its acceptance button.
  // Words are written as normalize() returns them: lowercase, Greek without accents, Turkish ı as i.
  const acknowledgements = new Set([
    'ok', 'okay', 'yes', 'got it', "that's ok", "that's fine", 'sounds good', 'vale', 'w porządku', 'in ordnung', 'i understand', 'consent', 'i consent', 'ja', 'verstanden', 'alles klar', 'oui', "j'ai compris",
    'sí', 'entendido', 'sì', 'ho capito', 'sim', 'entendi', 'да', 'ок', 'понятно', 'хорошо', 'так', 'зрозуміло', 'rozumiem', 'tak',
    'rozumím', 'jag förstår', 'jeg forstår', 'selvä', 'tamam', 'evet', 'am înțeles', 'rendben', 'ενταξει', 'begrepen',
  ].map(normalize));
  const acceptStems = new RegExp([
    'accept', 'agree', 'allow', 'akzeptier', 'zustimm', 'erlaub', 'zulass', 'einverstanden', 'annehmen', 'autoris', 'acept', 'permit',
    'accett', 'acconsent', 'aceit', 'concord', 'приня', 'принима', 'соглас', 'разреш', 'прийн', 'приймаю', 'погодж', 'дозвол',
    'toesta', 'akkoord', 'akcept', 'zgadzam', 'zezw', 'přijm', 'souhlas', 'povol', 'prija', 'súhlas', 'godkänn', 'tillåt',
    'godta', 'aksepter', 'tillat', 'tillad', 'samtykk', 'hyväksy', 'salli', 'kabul', 'onayl', 'izin ver', 'elfogad', 'engedély',
    'hozzájárul', 'αποδοχ', 'αποδεχ', 'συμφων', 'επιτρ',
    'consent', 'consens', 'einwillig', 'stimme .*zu$', 'stimme zu', 'toestem', 'aanvaard', '^sta .*toe$', 'zgod', "d'accord", 'de acuerdo',
    'enable', 'aktivier', 'activ', 'recommended', 'empfohlen', 'recommandé', 'recomendad', 'aanbevolen', 'raccomandat',
    '(?:select|confirm) all', 'alle.* (?:auswählen|bestätigen)', 'alles (?:auswählen|selecteren)', 'potwierdzam wszystkie',
    'understood', 'verstanden', 'compris', 'je comprends', 'begrepen', 'begrijp', 'zrozumia',
  ].join('|'), 'u');
  // Refusing or limiting words turn the phrase into a refusal: “do not accept”, “accept only necessary”.
  const limitStems = new RegExp([
    'disagree', 'disallow', 'without', 'withdraw', 'reject', 'declin', 'refus', 'necessar', 'essential', 'required',
    'ablehn', 'verweiger', 'widerruf', 'notwendig', 'erforderlich', 'essen[zt]iell', 'uniquement', 'seulement', 'rejet', 'nécessaire', 'essentiel',
    'rechaz', 'deneg', 'necesari', 'esencial', 'rifiut', 'rejeit', 'recus', 'necessár', 'essenciai', 'отклон', 'отказ', 'необходим', 'обязательн',
    'несоглас', 'відхил', 'відмов', 'необхідн', 'weiger', 'afwij', 'noodzak', 'odrzu', 'odmów', 'niezbędn', 'odmít', 'nezbytn', 'nutn', 'nesouhlas',
    'odmiet', 'nevyhnut', 'nesúhlas', 'avvis', 'neka', 'nödvändig', 'avslå', 'afvis', 'afslå', 'nødvendig', 'hylkää', 'välttämät',
    'reddet', 'gerekli', 'zorunlu', 'etmiyor', 'respinge', 'refuz', 'necesare', 'elutasít', 'szükséges', 'απορριψ', 'απαραιτητ',
    'essen[zt]iël', 'techni', 'tecnic', 'técnic', 'fun[ck]tion', 'funcional', 'basi[cs]', 'minima', 'beperkt', 'dea[ck]tiv', 'désactiv', 'desactiv', 'disattiv',
    // “en” and “nu” are negations here but ordinary words in Dutch, so match them only with the verb.
    'en hyväksy', 'en salli', 'nu accept(?!er)',
  ].join('|'), 'u');
  const affirmations = new Set(['ok', 'okay', 'oké', 'yes', 'ja', 'oui', 'sí', 'sì', 'sim', 'tak', 'да', 'evet', 'ano', 'kyllä']);
  const limitWords = new Set([
    'only', 'not', "don't", 'dont', 'nichts', 'geen', 'nee', 'nein', 'δε', 'no', 'deny', 'nicht', 'nur', 'ohne', 'keine', 'sans', 'pas', 'ne', 'solo', 'sólo', 'sin', 'non', 'senza',
    'apenas', 'somente', 'sem', 'não', 'не', 'без', 'только', 'лише', 'тільки', 'niet', 'zonder', 'alleen', 'nie', 'bez', 'tylko',
    'pouze', 'jen', 'iba', 'len', 'inte', 'utan', 'endast', 'bara', 'ikke', 'uten', 'uden', 'kun', 'bare', 'vain', 'ilman', 'älä', 'etme',
    'yalnizca', 'sadece', 'olmadan', 'doar', 'fără', 'nem', 'csak', 'nélkül', 'δεν', 'μη', 'μονο', 'χωρις',
  ].map(normalize));
  const paidStems = /subscri|abbonat|abbonar|abonn|suscrib|assinar|subscrev|purchase|pay |buy |pagar|payer|bezahl|kaufen|betalen|registrar|abonament|subskry|zapłać|подпис|підпис|předplat|predplat|prenumer|abonelik/u;
  // Long labels are descriptions rather than button names, so they prove nothing.
  const isUnwanted = button => buttonLabels(button).some(label => {
    if (rejectLabels.has(label) || label.length > 80) return false;
    if (acknowledgements.has(label)) return true;
    // “Reject and subscribe” leads to a paid offer or registration, not to a plain refusal.
    if (paidStems.test(label)) return true;
    const phrase = label.replace(/non-(?:essential|necessary)/gu, '');
    const words = phrase.split(/[^\p{L}']+/u).filter(Boolean);
    return (acceptStems.test(label) || affirmations.has(words[0])) && !limitStems.test(phrase) &&
      !words.some(word => limitWords.has(word) || word.startsWith("n'"));
  });
  const isGenericContainer = el => {
    if (el === document.body || el === document.documentElement || !visible(el)) return false;
    const text = el.innerText || el.textContent || '';
    if (text.length > 12000 || !cookieWords.test(text)) return false;
    return el.matches('[role="dialog"], dialog, [aria-modal="true"]') ||
      ['fixed', 'sticky'].includes(getComputedStyle(el).position) ||
      /banner|notice|popup|modal|layer|dialog/iu.test(el.id);
  };
  const directControls = scope => select(scope, directSelectors).filter(button => {
    // Sourcepoint: choice 9 is a paid subscription, so refusing there does not close the wall.
    if (button.matches('.sp_choice_type_13')) return !button.getRootNode().querySelector('.sp_choice_type_9');
    // The attribute is too generic outside the Usercentrics shadow root.
    if (button.matches('[data-action-type="deny"]')) return button.getRootNode().host?.id === 'usercentrics-cmp-ui';
    return true;
  });
  const isConsentPrompt = container => {
    if (container === document || container.matches(knownBannerSelector)) return true;
    if (consentNames.test(`${container.id} ${container.getAttribute('class') || ''}`)) return true;
    const text = container.innerText || container.textContent || '';
    return text.length <= 3000 && (cookieUse.test(text) || cookieUseStems.test(text));
  };
  const rejectButtons = container => {
    const labelled = select(container, buttonSelector).map(button => [button, rejectLabel(button)]).filter(([, label]) => label);
    const allowAmbiguous = labelled.some(([, label]) => ambiguousLabels.has(label)) && isConsentPrompt(container);
    return labelled.filter(([, label]) => allowAmbiguous || !ambiguousLabels.has(label)).map(([button]) => button);
  };
  // A vendor wrapper often stays in the page after its banner closes; only a wrapper with usable controls is a banner.
  const showsControls = container => [container, container.shadowRoot].filter(Boolean)
    .flatMap(root => select(root, buttonSelector))
    .some(button => {
      if (button.closest('#ot-sdk-btn-floating') || !onScreen(button)) return false;
      const { width, height } = button.getBoundingClientRect();
      return width > 0 && height > 0;
    });

  const observers = new Map();
  const pending = new Set();
  const attempts = new WeakMap();
  const firstSeen = new WeakMap();
  const hiddenBanners = new Map();
  const waiting = new Map();
  let scanTimer, retryTimer, discoveryTimer, outcomeTimer;
  let running = false;
  let active = false;
  let lastScan = 0;
  let discoveryDelay = 5000;
  let burst = false;
  let burstDelay = 500;
  let rejected = false;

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
      if (item.container && !onScreen(item.container)) {
        const hidden = hiddenBanners.has(item.container);
        item.status = hidden ? 'Visually hidden; refusal unverified' : 'Banner no longer visible; refusal unverified';
        if (!hidden) rejected = true;
        waiting.delete(button);
      } else if (!onScreen(button)) {
        item.status = 'Rejection control no longer visible; refusal unverified';
        if (![...hiddenBanners.keys()].some(banner => banner.contains(button))) rejected = true;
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
    if (handsOff) return false;
    // The user has just opened cookie settings on the main page; this frame may be showing them.
    if (!topFrame && Date.now() - (readShared().clicked || 0) < 10000) {
      standDown();
      return false;
    }
    diagnostics.candidates++;
    if (!visible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') {
      diagnostics.blocked++;
      return false;
    }
    if (isUnwanted(button)) {
      diagnostics.guarded++;
      log('Skipped a control labelled as acceptance or subscription', button);
      return false;
    }
    const prior = attempts.get(button) || { count: 0, time: 0 };
    if (prior.count >= 2 || Date.now() - prior.time < 3000) {
      diagnostics.blocked++;
      return false;
    }
    // A retry is for lost clicks, not for a banner that is already closed.
    if (prior.count && !onScreen(button)) return false;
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
    if (!topFrame) share({ rejected: Date.now() });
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
  // Optional: refuse through the settings panel when the banner itself offers no refusal.
  const settingsFlows = [
    {
      name: 'OneTrust', banner: '#onetrust-banner-sdk', open: '#onetrust-pc-btn-handler', panel: '#onetrust-pc-sdk',
      refuse: '.ot-pc-refuse-all-handler', toggles: 'input.category-switch-handler, input.cookie-subgroup-handler', save: '.save-preference-btn-handler',
    },
    {
      name: 'Cookiebot', banner: '#CybotCookiebotDialog', open: '#CybotCookiebotDialogBodyLevelButtonCustomize, #CybotCookiebotDialogBodyButtonDetails', panel: '#CybotCookiebotDialog',
      refuse: '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll', toggles: 'input[type="checkbox"][id^="CybotCookiebotDialogBodyLevelButton"], input.CybotCookiebotDialogBodyLevelButton',
      save: '#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowallSelection',
    },
    {
      name: 'CookieYes', banner: '.cky-consent-container', open: '[data-cky-tag="settings-button"]', panel: '.cky-modal, .cky-consent-bar-expand',
      refuse: '[data-cky-tag="reject-button"]', toggles: 'input[type="checkbox"]', save: '[data-cky-tag="detail-save-button"]',
    },
  ];
  // “Allow selection” is fine once everything optional is off; “Allow all” never is.
  const everything = /(?:^|[^\p{L}])(?:all|alle|alles|allen|tout|tous|toutes|todo|todos|todas|tutti|tutto|tutte|все|всё|всі|wszystkie|wszystko|vše|všechny|všetko|alla|kaikki|tümünü|hepsini|toate|összes|όλα|όλων)(?:$|[^\p{L}])/iu;
  const usable = button => onScreen(button) && !button.disabled && button.getAttribute('aria-disabled') !== 'true';
  let flowRunning = false;
  let flowUsed = false;
  const findSettingsFlow = () => settingsFlows.find(flow => {
    const banner = document.querySelector(flow.banner);
    if (!banner || !onScreen(banner) || Date.now() - (firstSeen.get(banner) ?? Date.now()) < 1500) return false;
    const buttons = select(banner, buttonSelector).filter(usable);
    // Leave subscription walls and banners with an ordinary refusal alone.
    return buttons.some(button => button.matches(flow.open)) && !buttons.some(button => buttonLabels(button).some(label => paidStems.test(label))) &&
      ![...directControls(banner), ...rejectButtons(banner)].some(button => usable(button) && !isUnwanted(button));
  });
  const refuseThroughSettings = async flow => {
    flowRunning = flowUsed = true;
    const item = { label: `${flow.name} settings`, status: 'Opened; result pending' };
    diagnostics.outcomes.push(item);
    const find = selector => [...document.querySelectorAll(flow.panel)].flatMap(panel => [...panel.querySelectorAll(selector)]);
    const pauseFor = ms => new Promise(resolve => setTimeout(resolve, ms));
    // Resolves to false on timeout, or when the tab is hidden or the user takes over.
    const until = async (check, timeout = 5000) => {
      for (const end = Date.now() + timeout; active && Date.now() < end; await pauseFor(100)) if (check()) return true;
      return false;
    };
    try {
      [...document.querySelector(flow.banner).querySelectorAll(flow.open)].find(usable).click();
      const refusal = () => find(flow.refuse).find(button => usable(button) && !isUnwanted(button));
      const save = () => find(flow.save).find(usable);
      if (!await until(() => refusal() || save())) { item.status = 'Settings did not open; nothing saved'; return; }
      await pauseFor(400);
      if (!active) { item.status = 'Interrupted; nothing saved'; return; }
      let button = refusal();
      if (!button) {
        const optional = () => find(flow.toggles).filter(toggle => toggle.checked && !toggle.disabled);
        for (const toggle of optional()) if (toggle.checked) toggle.click();
        await pauseFor(400);
        button = save();
        const label = button && buttonLabels(button).find(text => everything.test(text) || paidStems.test(text));
        if (!active || !button || label || optional().length) { item.status = 'Could not turn off every optional category; nothing saved'; return; }
      }
      diagnostics.clicks++;
      button.click();
      const closed = await until(() => ![...document.querySelectorAll(`${flow.banner}, ${flow.panel}`)].some(onScreen));
      item.status = closed ? 'Refused through settings; refusal unverified' : 'Refused through settings; banner still visible';
      if (closed) rejected = true;
    } catch (error) {
      diagnostics.errors++;
      item.status = 'Settings failed';
      log('Settings failed', error);
    } finally {
      flowRunning = false;
      enqueue(document);
      schedule();
    }
  };
  const clickTextReject = container => {
    const buttons = rejectButtons(container);
    if (!buttons.length) diagnostics.unmatched++;
    return buttons.some(clickReject);
  };
  const schedule = () => {
    if (!active || scanTimer || running || flowRunning || !pending.size) return;
    scanTimer = setTimeout(scan, Math.max(150, (burst ? burstDelay : 500) - (Date.now() - lastScan)));
  };
  const relevantSelector = `${containerSelector},${directSelectors}`;
  const composedContains = (ancestor, node) => {
    for (let el = node; el; el = el.getRootNode().host) if (ancestor.contains(el)) return true;
    return false;
  };
  // Whether a change at this element can show or alter a possible banner or rejection control.
  const isRelevant = el => {
    if (el.closest(relevantSelector)) return true;
    if (!el.firstElementChild && !el.shadowRoot) return false;
    if (el.querySelector(relevantSelector)) return true;
    for (const root of observers.keys()) {
      if (root.host && composedContains(el, root.host) && root.querySelector(relevantSelector)) return true;
    }
    return false;
  };
  function enqueue(node) {
    if (!active || !node) return;
    const scope = node.nodeType === 3 ? node.parentElement : node;
    if (!scope?.querySelectorAll || (scope.nodeType === 1 && !scope.isConnected)) return;
    if (pending.has(document)) {
      // Unrelated churn may wait, but a possible banner or an explicit full scan may not.
      if (burst && (scope.nodeType !== 1 || isRelevant(scope))) {
        burst = false;
        burstDelay = 500;
        clearTimeout(scanTimer);
        scanTimer = undefined;
        schedule();
      }
      return;
    }
    if (scope === document || pending.size >= 40) {
      burst = scope !== document && ![...pending, scope].some(item => item.nodeType !== 1 || isRelevant(item));
      pending.clear();
      pending.add(document);
      if (burst) {
        // Replace the timer set before this burst was recognized.
        clearTimeout(scanTimer);
        scanTimer = undefined;
      }
    }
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
        } else {
          // Animations and tickers change attributes and text constantly; most cannot affect a banner.
          const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          if (el && isRelevant(el)) enqueue(el);
        }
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
    Complianz: '.cmplz-cookiebanner', Usercentrics: '#usercentrics-root, #usercentrics-cmp-ui, [data-testid="uc-deny-all-button"]',
    Osano: '.osano-cm-window', tarteaucitron: '#tarteaucitronRoot',
    iubenda: '#iubenda-cs-banner, button.iubenda-cs-reject-btn',
    CookieConsent: '#cc-main, [data-cc="accept-necessary"]', Quantcast: '#qc-cmp2-container',
    Sourcepoint: '.sp_choice_type_11, .sp_choice_type_13, [id^="sp_message_container_"]',
    CookieYes: '.cky-consent-container, #cky-consent', Consentmanager: '#cmpbox', Klaro: '.klaro',
    Shopify: '#shopify-pc__banner, #dux-privacy', HubSpot: '#hs-eu-cookie-confirmation',
    Borlabs: '#BorlabsCookieBox, .brlbs-cmpnt-dialog', 'Cookie-Script': '#cookiescript_injected', 'Cookie Notice': '#cookie-notice',
    'WP Cookie Notice': '#gdpr-cookie-consent-bar', Moove: '#moove_gdpr_cookie_info_bar', Termly: '#termly-code-snippet-support',
    ...(googleSearchHost ? { 'Google Search': '#CXQnmb, button#W0wltc' } : {}),
    ...(consentHost ? { 'Google / YouTube consent': 'form[action]' } : {}),
    ...(youtubeHost ? { YouTube: 'ytd-consent-bump-v2-lightbox, [role="dialog"]' } : {}),
    ...(bahnHost ? { Bahn: '#consent-layer' } : {}),
  };
  inspectDiagnostics = () => {
    diagnostics.candidates = diagnostics.unmatched = diagnostics.blocked = diagnostics.guarded = 0;
    if (!active) return;
    prune();
    const platforms = new Set();
    const containers = new Set();
    const controls = new Set();
    for (const root of observers.keys()) {
      for (const [platform, selector] of Object.entries(platformPatterns)) {
        if (select(root, selector).length) platforms.add(platform);
      }
      for (const button of directControls(root)) if (visible(button)) controls.add(button);
      for (const container of select(root, containerSelector)) {
        if (visible(container) && (container.matches(knownBannerSelector) || isGenericContainer(container))) containers.add(container);
      }
      if (consentHost && root === document) containers.add(root);
    }
    diagnostics.platforms = [...platforms];
    diagnostics.candidates = containers.size + controls.size;
    for (const container of containers) {
      const buttons = rejectButtons(container).filter(visible);
      if (!buttons.length) diagnostics.unmatched++;
      for (const button of buttons) controls.add(button);
    }
    for (const button of controls) {
      if (isUnwanted(button)) diagnostics.guarded++;
      else if (button.disabled || button.getAttribute('aria-disabled') === 'true' || (attempts.get(button)?.count || 0) >= 2) diagnostics.blocked++;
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
    if (!active || flowRunning) return;
    running = true;
    lastScan = Date.now();
    diagnostics.lastScan = lastScan;
    diagnostics.scans++;
    diagnostics.candidates = diagnostics.unmatched = diagnostics.blocked = diagnostics.guarded = 0;
    const scopes = [...pending];
    pending.clear();
    if (burst) burstDelay = Math.min(burstDelay * 2, 4000);
    burst = false;
    let nextRetry = Infinity;
    try {
      prune();
      for (const scope of scopes) {
        if ((scope.nodeType === 1 && !scope.isConnected) || (scope.nodeType === 11 && !scope.host?.isConnected)) continue;
        diagnostics.scopes++;
        discover(scope);
        let clicked = false;
        for (const button of directControls(scope)) {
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
          if (active && settings.visualFallback && !rejected && container.nodeType === 1 && container.matches(bannerSelectors.join(',')) &&
              container !== document.body && container !== document.documentElement && !clicked && age >= 6000 && showsControls(container)) {
            hiddenBanners.set(container, [container.style.getPropertyValue('display'), container.style.getPropertyPriority('display')]);
            container.style.setProperty('display', 'none', 'important');
            diagnostics.hidden++;
            const item = { label: 'Known consent banner', status: 'Visually hidden; refusal unverified' };
            diagnostics.outcomes.push(item);
            if (diagnostics.outcomes.length > 20) diagnostics.outcomes.shift();
          }
        }
      }
      if (active) diagnostics.state = 'Watching page changes';
      const flow = active && settings.openSettings && !rejected && !flowUsed && !waiting.size && findSettingsFlow();
      if (flow) refuseThroughSettings(flow);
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
    if (active || handsOff || document.hidden) return;
    active = true;
    diagnostics.state = 'Watching page changes';
    discoveryDelay = 5000;
    burst = false;
    burstDelay = 500;
    observeRoot(document);
    enqueue(document);
    scheduleDiscovery();
    if (waiting.size) outcomeTimer = setTimeout(verifyOutcomes, 500);
  };
  // Once the user takes over cookie choices, leave every dialog on this page to them.
  function standDown() {
    if (handsOff) return;
    handsOff = true;
    for (const item of waiting.values()) item.status = 'Result no longer tracked';
    waiting.clear();
    pause('Stopped: you are managing cookie settings');
    for (const [banner, [display, priority]] of hiddenBanners) {
      if (display) banner.style.setProperty('display', display, priority);
      else banner.style.removeProperty('display');
    }
    hiddenBanners.clear();
  }
  // A click made before this page loaded says nothing about its frames.
  if (topFrame && readShared().clicked && readShared().clicked < performance.timeOrigin) share({ clicked: 0 });
  const onUserClick = event => {
    if (!event.isTrusted) return;
    const path = event.composedPath().filter(node => node.nodeType === 1);
    const button = path.find(el => el.matches(buttonSelector));
    const control = button || path[0];
    if (!control) return;
    const text = control.textContent || '';
    const href = control.getAttribute('href') || '';
    const name = [control.id, control.getAttribute('class'), control.getAttribute('aria-label'), control.title,
      href.startsWith('#') ? href : '', text.slice(0, 200)].join(' ');
    // A click on page background targets a large element; its text says nothing about the user's intent.
    const named = (button || text.length <= 80) && (consentNames.test(name) || cookieWords.test(name));
    const cookieControl = named || Boolean(actionContainer(control));
    // After a refusal, a dialog opened by any click is the user's own, whatever its button is called.
    const refused = rejected || readShared().rejected > performance.timeOrigin;
    if (!cookieControl && !refused && !handsOff) return;
    // Repeat after standing down too: a later click may open settings in a new frame.
    share({ clicked: Date.now() });
    standDown();
  };
  window.addEventListener('click', onUserClick, true);
  window.addEventListener('pagehide', () => { if (!handsOff) pause('Page suspended'); });
  window.addEventListener('pageshow', event => { if (event.persisted) start(); });
  document.addEventListener('visibilitychange', () => {
    if (handsOff) return;
    if (document.hidden) pause('Paused in hidden tab');
    else start();
  });
  if (document.hidden) diagnostics.state = 'Paused in hidden tab';
  start();
})();
