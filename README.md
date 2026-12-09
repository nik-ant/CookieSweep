<div align="center">
  <img src="assets/icon.svg" width="80" height="80" alt="CookieSweep icon">
  <h1>CookieSweep</h1>
  <p>Automatically reject optional cookies and handle recognized consent banners with Tampermonkey.</p>
  <p><a href="#quick-start">Quick start</a> · <a href="#behavior">Behavior</a> · <a href="#documentation">Documentation</a></p>
</div>

---

## At a glance

CookieSweep is a userscript that looks for known cookie rejection buttons and clicks them automatically. Optional visual hiding is disabled by default.

- **Reject optional cookies:** use known rejection selectors and exact button labels inside recognized banners and cookie dialogs.
- **Recognize 20 languages:** including English, German, Ukrainian, Polish, Dutch, Portuguese, and Turkish. See [Languages](docs/LANGUAGES.md).
- **Handle dynamic pages:** inspect changed subtrees, discover open shadow roots, and pause in hidden tabs.
- **Understand missed banners:** open diagnostics to inspect recognized platforms, blocked controls, and recent outcomes.
- **Control each site:** exclude individual hostnames through the Tampermonkey menu.
- **Keep your preferences:** save enabled state, visual fallback, debugging, and exclusions between browser sessions.

Compatibility varies by website. See [Consent behavior](docs/CONSENT_BEHAVIOR.md) for known limitations.

## Quick start

Requires a browser with Tampermonkey installed and permitted to run on the target website.

1. Open [cookiesweep.user.js](https://raw.githubusercontent.com/nik-ant/CookieSweep/main/cookiesweep.user.js). If Tampermonkey displays an installation screen, choose **Install**.
2. Alternatively, choose **Create a new script** in Tampermonkey, replace the editor contents with [cookiesweep.user.js](cookiesweep.user.js), and save.
3. Reload a website with a cookie banner. CookieSweep will try to click a recognized rejection button.

Use the Tampermonkey menu to disable CookieSweep, exclude the current website, enable debug logging, or turn on visual fallback.

On iPhone and iPad, enable the Tampermonkey Safari extension and allow it on the target website. See [iPhone and iPad](docs/USAGE.md#iphone-and-ipad).

See [Usage](docs/USAGE.md) for settings, installation details, and troubleshooting.

## Updates

Enable automatic updates in Tampermonkey to receive new releases. See [Automatic updates](docs/USAGE.md#automatic-updates) for details.

## Behavior

The script includes selectors for OneTrust, Cookiebot, Didomi, Complianz, Usercentrics, TrustArc, Osano, tarteaucitron, iubenda, and necessary-only CookieConsent controls, plus generic banner patterns. Site-specific rules cover Google Search, YouTube, and Bahn. A selector does not guarantee compatibility with every version or configuration of a consent platform.

Known rejection selectors are checked first. Text matching checks both visible text and accessible labels inside recognized banners and cookie dialogs. CookieSweep never intentionally clicks an acceptance button. Matching frames run their own script instance when Tampermonkey permits it.

Visual fallback can hide a recognized banner after six seconds if no rejection button was clicked during that scan. **Hiding a banner does not confirm that cookies were rejected.** CookieSweep does not block tracker requests, delete existing cookies, or send a Global Privacy Control signal.

Read [Consent behavior](docs/CONSENT_BEHAVIOR.md) for matching rules, timing, frame behavior, and limitations.

## Development

The userscript has no build step or external runtime dependencies. With Node.js installed, check its JavaScript syntax from the repository root:

```sh
node --check cookiesweep.user.js
```

This checks syntax only; it does not verify behavior on websites.

## Documentation

- [Usage](docs/USAGE.md) — installation, menu settings, and troubleshooting.
- [Consent behavior](docs/CONSENT_BEHAVIOR.md) — rejection rules, dynamic content, frames, and limitations.
- [Languages](docs/LANGUAGES.md) — supported rejection labels in 20 languages.
