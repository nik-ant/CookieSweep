<div align="center">
  <img src="assets/icon.svg" alt="CookieSweep icon" width="128" />
  <h1>CookieSweep</h1>
  <p><strong>Cookie banners, swept away.</strong></p>
  <p>A userscript that rejects optional cookies for you, in any browser with Tampermonkey.</p>
  <p>
    <img alt="Tampermonkey: userscript" src="https://img.shields.io/badge/Tampermonkey-userscript-00485b?style=flat-square" />
    <img alt="JavaScript: no dependencies" src="https://img.shields.io/badge/JavaScript-no%20dependencies-b8960c?style=flat-square" />
    <img alt="banner languages: 20" src="https://img.shields.io/badge/banner%20languages-20-2b8a66?style=flat-square" />
    <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-8b5cf6?style=flat-square" /></a>
  </p>
  <p>
    <a href="#features">Features</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#details">Details</a> ·
    <a href="#documentation">Documentation</a> ·
    <a href="#license">License</a>
  </p>
</div>

---

## Features

| Feature | What it does |
| --- | --- |
| 🍪 **Rejects, never accepts** | Checks the label before every click and skips acceptance buttons |
| 🧠 **Knows the big platforms** | OneTrust, Cookiebot, Usercentrics, Sourcepoint, Quantcast, CookieYes, and more |
| 🌍 **20 languages** | Recognizes rejection buttons across languages |
| ⚡ **Handles dynamic pages** | Follows page changes and open shadow roots; rests in hidden tabs |
| 🎚️ **Control per site** | Exclude any website from the Tampermonkey menu |
| 🩺 **Diagnostics** | See why a banner was missed |

## Quick start

Requires a browser with Tampermonkey installed and permitted to run on the target website.

1. Open [cookiesweep.user.js](../../raw/main/cookiesweep.user.js). If Tampermonkey displays an installation screen, choose **Install**.
2. Alternatively, choose **Create a new script** in Tampermonkey, replace the editor contents with [cookiesweep.user.js](cookiesweep.user.js), and save.
3. Reload a website with a cookie banner. CookieSweep will try to click a recognized rejection button.

Use the Tampermonkey menu to disable CookieSweep, exclude the current website, enable debug logging, or turn on visual fallback.

On iPhone and iPad, enable the Tampermonkey Safari extension and allow it on the target website. See [iPhone and iPad](docs/USAGE.md#iphone-and-ipad).

See [Usage](docs/USAGE.md) for settings, installation details, and troubleshooting.

## Details

<details>
<summary><strong>Overview</strong></summary>

CookieSweep is a userscript that looks for known cookie rejection buttons and clicks them automatically. Optional visual hiding is disabled by default.

- **Reject optional cookies:** use known rejection selectors and exact button labels inside recognized banners and cookie dialogs.
- **Recognize 20 languages:** including English, German, Ukrainian, Polish, Dutch, Portuguese, and Turkish. See [Languages](docs/LANGUAGES.md).
- **Handle dynamic pages:** inspect changed subtrees, discover open shadow roots, and pause in hidden tabs.
- **Understand missed banners:** open diagnostics to inspect recognized platforms, blocked controls, and recent outcomes.
- **Refuse through settings:** optionally open OneTrust, Cookiebot, or CookieYes settings when a banner has no rejection button.
- **Control each site:** exclude individual websites through the Tampermonkey menu.
- **Keep your preferences:** save enabled state, visual fallback, debugging, and exclusions between browser sessions.

Compatibility varies by website. See [Consent behavior](docs/CONSENT_BEHAVIOR.md) for known limitations.

</details>

<details>
<summary><strong>Behavior and limits</strong></summary>

The script includes selectors for OneTrust, Cookiebot, Didomi, Complianz, Usercentrics, TrustArc, Osano, tarteaucitron, iubenda, CookieConsent, Quantcast, Sourcepoint, CookieYes, Consentmanager, Klaro, Shopify, HubSpot, Borlabs, Cookie-Script, Cookie Notice, WP Cookie Notice, Moove, and Termly, plus generic banner patterns. Site-specific rules cover Google Search, YouTube, and Bahn. A selector does not guarantee compatibility with every version or configuration of a consent platform.

Known rejection selectors are checked first. Text matching checks both visible text and accessible labels inside recognized banners and cookie dialogs. CookieSweep never intentionally clicks an acceptance button. Matching frames run their own script instance when Tampermonkey permits it.

Visual fallback can hide a recognized banner after six seconds if no rejection button was clicked during that scan. **Hiding a banner does not confirm that cookies were rejected.** CookieSweep does not block tracker requests, delete existing cookies, or send a Global Privacy Control signal.

Read [Consent behavior](docs/CONSENT_BEHAVIOR.md) for matching rules, timing, frame behavior, and limitations.

</details>

<details>
<summary><strong>Updates</strong></summary>

Enable automatic updates in Tampermonkey to receive new releases. See [Automatic updates](docs/USAGE.md#automatic-updates) for details.

</details>

<details>
<summary><strong>Development</strong></summary>

The userscript has no build step or external runtime dependencies. With Node.js installed, check its JavaScript syntax from the repository root:

```sh
node --check cookiesweep.user.js
```

Run the browser tests with Node.js 22 or later and Google Chrome or Chromium. Set `CHROME_PATH` if the browser is not found:

```sh
node --test tests/cookiesweep.test.mjs
```

The tests run the script on small local pages in headless Chrome. They do not verify behavior on real websites, in Tampermonkey, or in Safari.

</details>

## Documentation

- [Usage](docs/USAGE.md) — installation, menu settings, and troubleshooting.
- [Consent behavior](docs/CONSENT_BEHAVIOR.md) — rejection rules, dynamic content, frames, and limitations.
- [Languages](docs/LANGUAGES.md) — supported rejection labels in 20 languages.

## License

Released under the [MIT License](LICENSE).
