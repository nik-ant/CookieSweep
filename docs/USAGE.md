# Usage

## Installation

1. Install Tampermonkey for your browser and allow it to run userscripts on the websites you want to handle.
2. Open the repository's raw `cookiesweep.user.js` file. If Tampermonkey recognizes it, review the script and click **Install**.
3. If an installer does not open, select **Create a new script** in Tampermonkey, replace all editor contents with `cookiesweep.user.js`, and save.
4. Reload the target website.

The script matches HTTP and HTTPS pages. It uses Tampermonkey's storage and menu APIs; it does not load external rules or libraries.

## iPhone and iPad

Use Tampermonkey in Safari. Enable its Safari extension in device settings and allow access to the website you want it to process. Ensure CookieSweep is installed and enabled in Tampermonkey, then reload the page.

Open the [installation link](../../../raw/main/cookiesweep.user.js) in Safari and install or update CookieSweep in Tampermonkey. If the installer does not open, copy the complete file into the existing CookieSweep script editor and save. Install version 2.0.3 or later once to add the update URLs.

For YouTube, allow the extension on `www.youtube.com`, `m.youtube.com`, and `consent.youtube.com` when those hosts are used. For Google Search, allow the extension on both `www.google.com` and `consent.google.com` if Google redirects you to its consent page. The same applies to Google's country domains. If the script is listed as running but the banner remains, report the final hostname and visible button labels. Device testing is still needed; desktop syntax checks do not establish iOS compatibility.

## Automatic updates

CookieSweep uses `@updateURL` and `@downloadURL` pointing to its public script file on the `main` branch. Tampermonkey checks the remote `@version` and downloads a newer version when update checks are enabled and its schedule permits.

1. Install or replace your existing CookieSweep copy with version **2.0.3** or later once.
2. In Tampermonkey, ensure update checks are enabled for CookieSweep and automatic updates are permitted by your manager settings.
3. To fetch a release sooner, use Tampermonkey's update-check action. Reload open websites after an update to run the new code.

Older manually installed copies have no explicit update URLs, so they need this one-time update. Checking the repository in a browser does not update the installed script. iOS may defer background activity; updates are not guaranteed to arrive immediately after a push.

For maintainers: increment `@version` in `cookiesweep.user.js` for each release and merge it into `main` through a pull request. The `test` check must pass; it also fails if the script changed without a higher version. Every newer version on `main` becomes available to installed copies; do not commit an unfinished release with a higher version.

## Menu settings

Open Tampermonkey's menu on the current page:

- **CookieSweep: ON / OFF** toggles processing globally.
- **Visual fallback: ON / OFF** toggles visual hiding of recognized banners. Off by default. Hiding is separate from rejecting consent.
- **Refuse through settings: ON / OFF** lets the script open cookie settings, switch optional categories off, and save, when a OneTrust, Cookiebot, or CookieYes banner has no rejection button. Off by default. See [Consent behavior](CONSENT_BEHAVIOR.md#refusing-through-settings).
- **Debug: ON / OFF** toggles messages prefixed with `[CookieSweep]` in the browser's developer console.
- **Diagnostics / Why is the banner still here?** shows detected platforms, visible containers, matching problems, scan counts, and recent action outcomes in a dialog.
- **Exclude / Include website** toggles processing for the current website, including its subdomains.
- **Clear excluded websites** removes all saved hostname exclusions.

Settings commands save preferences and reload the current page. Diagnostics only inspects the current page and displays a report; it does not reload, click consent controls, or upload data. Settings persist between browser sessions. An exclusion for `example.com` also covers `www.example.com` and other subdomains, and frames shown on those pages where the browser tells a frame which page contains it. Excluding `shop.example.com` does not affect `example.com`. Exclusions saved by older versions as `www.example.com` now cover the whole website.

Menu commands appear only in the top-level page. Reload other open tabs after changing settings to make them use the new values. Changing a setting in a tab that was not reloaded keeps changes saved by other tabs.

## Diagnostics

Open **Diagnostics / Why is the banner still here?** from Tampermonkey on the affected website. This performs an on-demand inspection of the currently observed document and its discovered open shadow roots. It reports recognized platforms, missing rejection labels, disabled controls or exhausted retries, and recent outcomes. A shadow root not yet discovered cannot appear in the report.

Recent actions distinguish a rejection click from a disappearing banner or control, an element that remains visible after a click, a failed click, and visual hiding. Disappearance does not prove that the site saved a refusal. Navigation to another document starts a new report.

The report keeps at most 20 recent outcomes in memory and shows the latest five. It includes the hostname, recognized rejection phrases, counters, and statuses; it does not include full page text, query strings, cookies, or stored consent values. The report is not uploaded or saved between page loads. Top-level diagnostics do not aggregate separate frame instances.

## Troubleshooting

If a banner stays visible, check that the script is enabled, the hostname is not excluded, and Tampermonkey is allowed to run on the page. Open diagnostics to inspect the current state. Enable debug logging and reload if you need more detail in the developer console.

Some sites use unsupported containers, closed shadow roots, or multi-step consent dialogs. For OneTrust, Cookiebot, and CookieYes you can turn on **Refuse through settings**. A selector may also stop working when a consent platform changes its markup.

If visual fallback hides a banner while the page remains dimmed or scrolling stays locked, turn visual fallback off and reload. The script leaves arbitrary overlays and scroll locks untouched because they may belong to another dialog.

When reporting a problem, include the page URL, browser and Tampermonkey versions, CookieSweep settings, and the visible button labels. Remove personal information from screenshots or logs before sharing them.

Return to the [project overview](../README.md).
