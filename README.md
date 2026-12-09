<div align="center">
  <img src="assets/icon.svg" width="80" height="80" alt="CookieSweep icon">
  <h1>CookieSweep</h1>
  <p>Automatically reject optional cookies and handle recognized consent banners with Tampermonkey.</p>
  <p><a href="#quick-start">Quick start</a> · <a href="#behavior">Behavior</a> · <a href="#documentation">Documentation</a></p>
</div>

---

## At a glance

CookieSweep is a userscript by [nik-ant](https://github.com/nik-ant) that looks for known cookie rejection buttons and clicks them automatically. Optional visual hiding is disabled by default.

- **Reject optional cookies:** use known rejection selectors and exact button labels inside recognized consent containers.
- **Recognize six languages:** English, German, Russian, French, Spanish, and Italian.
- **Handle dynamic pages:** observe DOM changes and scan open shadow roots.
- **Control each site:** exclude individual hostnames through the Tampermonkey menu.
- **Keep your preferences:** save enabled state, visual fallback, debugging, and exclusions between browser sessions.

Version **2.0.3** is a prototype. Compatibility with live websites has not yet been verified.

## Quick start

Requires a browser with Tampermonkey installed and permitted to run on the target website.

1. Open [cookiesweep.user.js](https://raw.githubusercontent.com/nik-ant/CookieSweep/main/cookiesweep.user.js). If Tampermonkey displays an installation screen, choose **Install**.
2. Alternatively, choose **Create a new script** in Tampermonkey, replace the editor contents with [cookiesweep.user.js](cookiesweep.user.js), and save.
3. Reload a website with a cookie banner. CookieSweep will try to click a recognized rejection button.

Use the Tampermonkey menu to disable CookieSweep, exclude the current website, enable debug logging, or turn on visual fallback.

On iPhone and iPad, enable the Tampermonkey Safari extension and allow it on the target website. See [iPhone and iPad](docs/USAGE.md#iphone-and-ipad).

See [Usage](docs/USAGE.md) for settings, installation details, and troubleshooting.

## Updates

Install version **2.0.3** or later once to configure automatic updates from this public repository. Enable update checks in Tampermonkey; subsequent releases are detected according to its update schedule. A push alone does not immediately update every installed copy. See [Automatic updates](docs/USAGE.md#automatic-updates).

## Behavior

The script includes selectors for OneTrust, Cookiebot, Didomi, Complianz, Usercentrics, TrustArc, Osano, and tarteaucitron, plus generic banner patterns. A selector does not guarantee compatibility with every version or configuration of a consent platform.

Known rejection selectors are checked first. Text matching uses exact labels inside recognized banner containers. CookieSweep never intentionally clicks an acceptance button. Matching frames run their own script instance when Tampermonkey permits it.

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
