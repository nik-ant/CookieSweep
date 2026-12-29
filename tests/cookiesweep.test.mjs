import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './browser.mjs';

const script = process.env.COOKIESWEEP_SCRIPT || fileURLToPath(new URL('../cookiesweep.user.js', import.meta.url));
let browser;
before(async () => { browser = await launch(script); });
after(async () => { await browser?.close(); });

const cases = [];
const page = (name, body, options, check) => cases.push([name, async () => {
  const tab = await browser.open(body, options);
  try { await check(tab); } finally { await tab.close(); }
}]);
const oneTrust = `<div id="onetrust-consent-sdk">
  <div id="onetrust-banner-sdk">We use cookies
    <button id="onetrust-reject-all-handler" onclick="hit('reject'); this.parentNode.style.display = 'none'">Reject all</button></div>
  <div id="prefs" role="dialog" style="display:none">Cookie preferences <button onclick="hit('prefs reject')">Reject all</button></div>
</div>`;

// 1. Ambiguous labels
page('leaves Decline alone in an unrelated dialog that mentions cookies', `<div role="dialog"><h2>Cookie baking party, Friday</h2>
  <button onclick="hit('accept')">Accept</button><button onclick="hit('decline')">Decline</button></div>`, {}, async tab => {
  await sleep(1200);
  assert.deepEqual(await tab.hits(), []);
});
for (const [lang, text, label] of [
  ['en', 'We use cookies to improve this site.', 'Decline'],
  ['en', 'Cookies are used for analytics.', 'Reject'],
  ['de', 'Wir verwenden Cookies und ähnliche Technologien.', 'Ablehnen'],
  ['fr', 'Nous utilisons des cookies.', 'Refuser'],
]) {
  page(`clicks ${label} in an unknown dialog: ${text}`, `<div role="dialog">${text} <button onclick="hit(1)">${label}</button></div>`, { lang }, async tab => {
    assert.ok(await tab.until('hits.length'));
  });
}
page('clicks Decline in a container named after consent', `<div role="dialog" class="gdpr-box">Cookies? <button onclick="hit(1)">Decline</button></div>`, {}, async tab => {
  assert.ok(await tab.until('hits.length'));
});

// 2. User-opened settings
page('leaves cookie settings opened by the user alone', `<button id="open" onclick="prefs.style.display = 'block'">Cookie settings</button>
  <div id="prefs" role="dialog" style="display:none">Cookie preferences <button onclick="hit('auto')">Reject all</button></div>`, {}, async tab => {
  await sleep(700);
  await tab.click('#open');
  await sleep(1500);
  assert.equal(await tab.run('getComputedStyle(prefs).display'), 'block');
  assert.deepEqual(await tab.hits(), []);
});
page('leaves a dialog opened after a refusal alone, whatever its button is called',
  `<button id="open" onclick="prefs.style.display = 'block'">Your choices</button>${oneTrust}`, {}, async tab => {
    assert.ok(await tab.until(`hits.includes('reject')`));
    await sleep(900);
    await tab.click('#open');
    await sleep(1500);
    assert.deepEqual(await tab.hits(), ['reject']);
  });
page('still rejects a late banner after an unrelated click', `<button id="other">Menu</button>`, {}, async tab => {
  await tab.click('#other');
  await tab.run(`document.body.insertAdjacentHTML('beforeend', '<div role="dialog">We use cookies <button onclick="hit(1)">Reject all</button></div>')`);
  assert.ok(await tab.until('hits.length'));
});
page('still rejects a late banner after a click on page background', `<main id="main" style="padding:60px">About cookies. ${'Text. '.repeat(40)}</main>`, {}, async tab => {
  await tab.click('#main');
  await tab.run(`document.body.insertAdjacentHTML('beforeend', '<div role="dialog">We use cookies <button onclick="hit(1)">Reject all</button></div>')`);
  assert.ok(await tab.until('hits.length'));
});

// 3. Visual fallback
page('does not hide the vendor wrapper after a refusal', oneTrust, { settings: { visualFallback: true } }, async tab => {
  await sleep(10500);
  assert.deepEqual(await tab.hits(), ['reject']);
  assert.equal(await tab.run(`getComputedStyle(document.querySelector('#onetrust-consent-sdk')).display`), 'block');
});
page('does not hide a wrapper whose banner was never shown', oneTrust.replace('id="onetrust-banner-sdk"', 'id="onetrust-banner-sdk" style="display:none"'),
  { settings: { visualFallback: true } }, async tab => {
    await sleep(10500);
    assert.equal(await tab.run(`getComputedStyle(document.querySelector('#onetrust-consent-sdk')).display`), 'block');
  });
page('hides an unanswerable banner and restores it when the user opens settings',
  `<button id="open">Cookie settings</button><div id="cookie-banner">We use cookies <button>OK</button></div>`,
  { settings: { visualFallback: true } }, async tab => {
    const display = `getComputedStyle(document.querySelector('#cookie-banner')).display`;
    assert.ok(await tab.until(`${display} === 'none'`, 12000));
    await tab.click('#open');
    assert.equal(await tab.run(display), 'block');
  });

// 4. Busy pages
const movers = '<i class="mover">.</i>'.repeat(60);
const animate = `<script>setInterval(() => { for (const el of document.getElementsByClassName('mover')) el.style.opacity = Math.random(); }, 50)</script>`;
page('does not rescan the document because of animations', movers + animate, {}, async tab => {
  await sleep(4000);
  assert.ok(await tab.run('fullWalks') <= 2, `full walks: ${await tab.run('fullWalks')}`);
});
const churn = `<div id="feed"></div><script>setInterval(() => { feed.innerHTML = '<p>x</p>'.repeat(60); }, 50)</script>`;
page('slows down on constant unrelated insertions but catches a new banner', churn, {}, async tab => {
  await sleep(4500);
  assert.ok(await tab.run('fullWalks') <= 5, `full walks: ${await tab.run('fullWalks')}`);
  await tab.run(`document.body.insertAdjacentHTML('beforeend', '<div role="dialog">We use cookies <button onclick="hit(1)">Reject all</button></div>')`);
  assert.ok(await tab.until('hits.length', 1200));
});
page('notices a banner revealed by a class on an ancestor', `<style>.box { display: none } .open .box { display: block }</style>
  <div id="outer"><div class="box" role="dialog">We use cookies <button onclick="hit(1)">Reject all</button></div></div>`, {}, async tab => {
  await sleep(700);
  await tab.run(`outer.className = 'open'`);
  assert.ok(await tab.until('hits.length', 1500));
});
page('notices a banner in a shadow root revealed through an ancestor of its host', `<div id="outer" style="display:none"><div id="host"></div></div>
  <script>host.attachShadow({ mode: 'open' }).innerHTML = '<div role="dialog">We use cookies <button onclick="hit(1)">Reject all</button></div>'</script>`, {}, async tab => {
  await sleep(1200);
  await tab.run(`outer.style.display = 'block'`);
  assert.ok(await tab.until('hits.length', 1500));
});

// 5. Uppercase labels
for (const [lang, style, text, label] of [
  ['el', 'uppercase', 'Χρησιμοποιούμε cookies', 'Απόρριψη όλων'],
  ['el', 'none', 'Χρησιμοποιούμε cookies', 'ΑΠΟΡΡΙΨΗ ΟΛΩΝ'],
  ['tr', 'uppercase', 'Cookie kullanıyoruz', 'Hepsini reddet'],
  ['tr', 'none', 'Çerez kullanıyoruz', 'YALNIZCA GEREKLİ ÇEREZLER'],
]) {
  page(`recognizes ${label} (${lang}, text-transform: ${style})`,
    `<div role="dialog" style="text-transform:${style}">${text} <button style="text-transform:inherit" onclick="hit(1)">${label}</button></div>`, { lang }, async tab => {
      assert.ok(await tab.until('hits.length'));
    });
}

// 6. Link controls
page('handles a link control added later without waiting for discovery', '', {}, async tab => {
  await sleep(700);
  await tab.run(`document.body.insertAdjacentHTML('beforeend', '<a href="https://example.com/" class="osano-cm-denyAll" onclick="return hit(1)">No</a>')`);
  assert.ok(await tab.until('hits.length', 1500));
});

// 7. Settings shared between tabs
page('keeps changes saved by another tab', '', {}, async tab => {
  // Another tab adds an exclusion after this page has loaded; reloading then discards the page, so save it first.
  const result = await tab.run(`(() => {
    store = { enabled: true, visualFallback: true, excluded: ['a.example'] };
    menu['Debug: OFF']();
    const toggled = structuredClone(store);
    menu['Exclude 127.0.0.1']();
    return [toggled, structuredClone(store)];
  })()`);
  assert.deepEqual(result[0], { enabled: true, visualFallback: true, debug: true, excluded: ['a.example'] });
  assert.deepEqual(result[1].excluded, ['a.example', '127.0.0.1']);
});

// Consent platforms: markup reduced to the attributes the rules rely on. Unlisted labels prove that the selector matched.
const accept = `<button onclick="hit('accept')">Accept all</button>`;
const platforms = {
  'CookieConsent v3': `<div id="cc-main"><div class="cm">${accept}<button class="cm__btn" data-role="necessary" onclick="hit('reject')">Nope</button></div></div>`,
  CookieYes: `<div class="cky-consent-container">${accept}<button data-cky-tag="reject-button" onclick="hit('reject')">Nope</button></div>`,
  'CookieYes legacy': `<div id="cky-consent">${accept}<button id="cky-btn-reject" onclick="hit('reject')">Nope</button></div>`,
  Consentmanager: `<div id="cmpbox">${accept}<a class="cmpboxbtn cmpboxbtnno" onclick="hit('reject')">Nope</a></div>`,
  Klaro: `<div class="klaro"><div class="cookie-notice">${accept}<button class="cm-btn cn-decline" onclick="hit('reject')">Nope</button></div></div>`,
  Shopify: `<div id="shopify-pc__banner">${accept}<button id="shopify-pc__banner__btn-decline" onclick="hit('reject')">Nope</button></div>`,
  'Shopify own sites': `<div id="dux-privacy">${accept}<button data-component-name="reject" onclick="hit('reject')">Nope</button></div>`,
  HubSpot: `<div id="hs-eu-cookie-confirmation">${accept}<button id="hs-eu-decline-button" onclick="hit('reject')">Nope</button></div>`,
  Quantcast: `<div id="qc-cmp2-container"><div id="qc-cmp2-ui">${accept}<button onclick="hit('reject')">DISAGREE</button></div></div>`,
  Sourcepoint: `<button class="message-button sp_choice_type_11" onclick="hit('accept')">Yes</button><button class="message-button sp_choice_type_13" onclick="hit('reject')">Nope</button>`,
  Borlabs: `<div class="brlbs-cmpnt-dialog">${accept}<button class="brlbs-btn-accept-only-essential" onclick="hit('reject')">Nope</button></div>`,
  'Borlabs legacy': `<div id="BorlabsCookieBox">${accept}<a data-cookie-refuse onclick="hit('reject')">Nope</a></div>`,
  'Cookie-Script': `<div id="cookiescript_injected">${accept}<div id="cookiescript_reject" onclick="hit('reject')">Nope</div></div>`,
  'Cookie Notice': `<div id="cookie-notice">${accept}<span id="cn-refuse-cookie" onclick="hit('reject')">Nope</span></div>`,
  'WP Cookie Notice': `<div id="gdpr-cookie-consent-bar">${accept}<a id="cookie_action_reject" onclick="hit('reject')">Nope</a></div>`,
  Moove: `<aside id="moove_gdpr_cookie_info_bar">${accept}<button class="moove-gdpr-infobar-reject-btn" onclick="hit('reject')">Nope</button></aside>`,
  Termly: `<div id="termly-code-snippet-support">${accept}<button data-tid="banner-decline" onclick="hit('reject')">Nope</button></div>`,
  'Usercentrics v3': `<div id="usercentrics-cmp-ui"></div><script>document.querySelector('#usercentrics-cmp-ui').attachShadow({ mode: 'open' }).innerHTML =
    '<button data-action-type="accept">Accept all</button><button data-action-type="deny">Nope</button>';
    for (const [type, name] of [['accept', 'accept'], ['deny', 'reject']]) document.querySelector('#usercentrics-cmp-ui').shadowRoot
      .querySelector('[data-action-type="' + type + '"]').onclick = () => hit(name);</script>`,
};
for (const [name, body] of Object.entries(platforms)) {
  page(`rejects on ${name}`, body, {}, async tab => {
    assert.ok(await tab.until('hits.length'));
    assert.deepEqual(await tab.hits(), ['reject']);
  });
}
page('leaves a Sourcepoint subscription wall alone', `<button class="sp_choice_type_11" onclick="hit('accept')">Accept</button>
  <button class="sp_choice_type_9" onclick="hit('subscribe')">Subscribe</button><button class="sp_choice_type_13" onclick="hit('reject')">Nope</button>`, {}, async tab => {
  await sleep(1200);
  assert.deepEqual(await tab.hits(), []);
});
page('ignores a deny action outside Usercentrics', `<button data-action-type="deny" onclick="hit(1)">Deny access request</button>`, {}, async tab => {
  await sleep(1200);
  assert.deepEqual(await tab.hits(), []);
});

// Labels in dialogs without a known selector
for (const [lang, text, label] of [
  ['en', 'We use cookies.', 'Essential cookies only'], ['fr', 'Cookies et vie privée', 'Continuer sans accepter →'],
  ['fr', 'Cookies et vie privée', 'N’accepter que les cookies nécessaires'], ['de', 'Cookies und Datenschutz', 'Nur notwendige'],
  ['ru', 'Мы используем файлы cookie.', 'Отклонить'], ['es', 'Utilizamos cookies propias.', 'Rechazar'],
  ['it', 'Questo sito utilizza cookie.', 'Rifiuta'], ['nl', 'Wij gebruiken cookies.', 'Weigeren'],
  ['pl', 'Ta strona używa plików cookie.', 'Odrzuć'], ['tr', 'Çerezleri kullanıyoruz.', 'Reddet'],
  ['el', 'Χρησιμοποιούμε cookies.', 'Απόρριψη'], ['sv', 'Vi använder kakor.', 'Avvisa'],
]) {
  page(`clicks ${label} (${lang})`, `<div role="dialog">${text} ${accept}<button onclick="hit('reject')">${label}</button></div>`, { lang }, async tab => {
    assert.ok(await tab.until('hits.length'));
    assert.deepEqual(await tab.hits(), ['reject']);
  });
}
page('leaves short refusal labels alone in unrelated dialogs', ['Rechazar', 'Rifiuta', 'Отклонить', 'Deny', 'Avvisa', 'Do not accept']
  .map(label => `<div role="dialog">Cookie party <button onclick="hit('${label}')">${label}</button></div>`).join(''), {}, async tab => {
  await sleep(1200);
  assert.deepEqual(await tab.hits(), []);
});

// Acceptance guard: a known rejection selector must not be enough to click an acceptance button.
const acceptLabels = ['Accept all', 'ACCEPT ALL COOKIES', 'I agree', 'Allow all', 'OK', 'Got it', 'Accept & continue', 'Alle akzeptieren', 'Zustimmen und weiter',
  'Tout accepter', 'J’accepte', 'Aceptar todo', 'Accetta tutti', 'Aceitar todos', 'Принять все', 'Согласен', 'Прийняти всі', 'Alles accepteren', 'Accepteren en doorgaan', 'Nu accepteren', 'Kabul etmek',
  'Akceptuj wszystkie', 'Přijmout vše', 'Prijať všetko', 'Godkänn alla', 'Godta alle', 'Tillad alle', 'Hyväksy kaikki', 'Tümünü kabul et',
  'Acceptă toate', 'Összes elfogadása', 'Αποδοχή όλων',
  'Continue with recommended cookies', 'Accept non-essential cookies', 'Yes, I’m happy', 'OK, got it', 'Ja, ich stimme zu', 'Einwilligen und weiter', 'Toestemming', 'Zgoda',
  'De acuerdo y cerrar', 'D’accord', 'Alle auswählen'];
page('never clicks acceptance labels behind a rejection selector',
  acceptLabels.map(label => `<p><button class="osano-cm-denyAll" onclick="hit('${label}')">${label}</button></p>`).join(''), {}, async tab => {
    await sleep(1500);
    assert.deepEqual(await tab.hits(), []);
    await tab.run(`menu['Diagnostics / Why is the banner still here?']()`);
    assert.match(await tab.run('report'), /labelled as acceptance/u);
  });
page('does not click when the visible text and accessible name disagree',
  `<div id="cookie-banner"><button aria-label="Reject all" onclick="hit(1)">Accept all</button></div>`, {}, async tab => {
    await sleep(1200);
    assert.deepEqual(await tab.hits(), []);
  });
page('moves on to the real rejection button after skipping an acceptance button',
  `<div id="cookie-banner"><button class="osano-cm-denyAll" onclick="hit('accept')">Accept all</button><button onclick="hit('reject')">Reject all</button></div>`, {}, async tab => {
    assert.ok(await tab.until('hits.length'));
    assert.deepEqual(await tab.hits(), ['reject']);
  });
for (const label of ['Accept just the necessary ones', 'Continue and do not accept', 'Akzeptiere nur das Nötigste', 'Je n’accepte rien', 'Принять только обязательные файлы',
  'Kabul etmiyorum', 'En hyväksy', 'Nu accept', 'Αποδοχή μόνο απαραίτητων', 'Rechazar y no aceptar', 'Save choices', 'Accepteer functioneel', 'Minimale toestaan', 'Basis-Cookies akzeptieren', 'Technische Cookies akzeptieren', 'Δε συμφωνώ']) {
  page(`does not mistake a refusal for acceptance: ${label}`, `<button class="osano-cm-denyAll" onclick="hit(1)">${label}</button>`, {}, async tab => {
    assert.ok(await tab.until('hits.length'));
  });
}

page('never clicks a refusal that leads to a subscription', ['Rifiuta e Abbonati', 'Subscribe and decline', 'Je refuse et je m’abonne', 'Rechazar y suscribirte',
  'Ablehnen und bezahlen', 'Rechazar y pagar 0,50 €'].map(label => `<p><button class="iubenda-cs-reject-btn" onclick="hit('x')">${label}</button></p>`).join(''), {}, async tab => {
  await sleep(1500);
  assert.deepEqual(await tab.hits(), []);
});

// Frequent labels from real banners
for (const label of ['Continue without agreeing', 'Disagree and close', 'Allow essential cookies', 'I do not accept cookies', 'Technisch notwendige annehmen',
  'Rechazarlas todas', 'Nie zgadzam się', 'Nichts akzeptieren', 'Geen cookies toestaan']) {
  page(`clicks ${label}`, `<div role="dialog">We use cookies. ${accept}<button onclick="hit('reject')">${label}</button></div>`, {}, async tab => {
    assert.ok(await tab.until('hits.length'));
    assert.deepEqual(await tab.hits(), ['reject']);
  });
}
page('leaves No thanks alone in a newsletter dialog', `<div role="dialog">Get our cookie recipes <button onclick="hit(1)">No thanks</button></div>`, {}, async tab => {
  await sleep(1200);
  assert.deepEqual(await tab.hits(), []);
});

// Most of the time is spent waiting for page timers, so run several tabs side by side.
describe('CookieSweep', { concurrency: 6 }, () => {
  for (const [name, run] of cases) test(name, run);
});
