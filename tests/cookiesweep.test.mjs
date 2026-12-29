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

// Most of the time is spent waiting for page timers, so run several tabs side by side.
describe('CookieSweep', { concurrency: 6 }, () => {
  for (const [name, run] of cases) test(name, run);
});
