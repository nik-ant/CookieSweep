# Usage

## Installation

1. Install Tampermonkey for your browser and allow it to run userscripts on the websites you want to handle.
2. Open the repository's raw `cookiesweep.user.js` file. If Tampermonkey recognizes it, review the script and click **Install**.
3. If an installer does not open, select **Create a new script** in Tampermonkey, replace all editor contents with `cookiesweep.user.js`, and save.
4. Reload the target website.

The script matches HTTP and HTTPS pages. It uses Tampermonkey's storage and menu APIs; it does not load external rules or libraries.

## iPhone and iPad

Use Tampermonkey in Safari. Enable its Safari extension in device settings and allow access to the website you want it to process. Ensure CookieSweep is installed and enabled in Tampermonkey, then reload the page.

This repository is private. A raw GitHub installation link may not work through an extension without GitHub authentication. If needed, copy the complete `cookiesweep.user.js` contents from an authenticated GitHub session into Tampermonkey's script editor and save. For an existing installation, replace the old script contents with version 2.0.1; a repository push alone does not update a manually installed copy.

For Google Search, allow the extension on both `www.google.com` and `consent.google.com` if Google redirects you to its consent page. Regional `.de` hosts have rules as well. If the script is listed as running but the banner remains, report the final hostname and visible button labels. Device testing is still needed; desktop syntax checks do not establish iOS compatibility.

## Menu settings

Open Tampermonkey's menu on the current page:

- **CookieSweep: ON / OFF** toggles processing globally.
- **Visual fallback: ON / OFF** toggles visual hiding of recognized banners. Off by default. Hiding is separate from rejecting consent.
- **Debug: ON / OFF** toggles messages prefixed with `[CookieSweep]` in the browser's developer console.
- **Exclude / Include hostname** toggles processing for the exact current hostname.
- **Clear excluded websites** removes all saved hostname exclusions.

Each command saves settings and reloads the current page. Settings persist between browser sessions. An exclusion for `example.com` does not exclude `www.example.com` or other subdomains. A frame uses its own hostname and checks that hostname against the same saved exclusions. A top-level page exclusion therefore does not automatically exclude frames hosted on other domains.

Menu commands appear only in the top-level page. Reload other open tabs after changing settings to make them use the new values.

## Troubleshooting

If a banner stays visible, check that the script is enabled, the hostname is not excluded, and Tampermonkey is allowed to run on the page. Enable debug logging and reload to see whether CookieSweep finds a rejection control.

Some sites use unsupported containers, closed shadow roots, or multi-step consent dialogs. CookieSweep does not navigate those dialogs. A selector may also stop working when a consent platform changes its markup.

If visual fallback hides a banner while the page remains dimmed or scrolling stays locked, turn visual fallback off and reload. The script leaves arbitrary overlays and scroll locks untouched because they may belong to another dialog.

When reporting a problem, include the page URL, browser and Tampermonkey versions, CookieSweep settings, and the visible button labels. Remove personal information from screenshots or logs before sharing them.

Return to the [project overview](../README.md).
