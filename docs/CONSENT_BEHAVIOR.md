# Consent behavior

## Rejection rules

CookieSweep first checks known rejection selectors. It then checks exact rejection labels inside recognized consent containers. Labels are normalized for case, Unicode form, and whitespace. The supported label list includes English, German, Russian, French, Spanish, and Italian.

Multilingual labels in the source code are website-matching data. They are intentionally retained even though project documentation, comments, and menu commands are in English.

Controls must be visible, enabled, and outside an inert ancestor. Each control can be clicked at most twice, with at least three seconds between attempts. These checks reduce repeated clicks; they do not prove that the website saved a refusal.

## Google Search

Version 2.0.1 adds rules for `google.com`, `www.google.com`, `google.de`, `www.google.de`, `consent.google.com`, and `consent.google.de`. It checks Search's `button#W0wltc` and, on standalone consent hosts, `form[action] button[jsname="tWT92d"]`. Exact rejection labels provide a fallback inside Google dialogs or the standalone consent page. Other regional Google domains are not covered by these site-specific rules.

Selector references: [uBlock Origin's Google consent rules](https://github.com/uBlockOrigin/uAssets/blob/master/filters/annoyances-cookies.txt). These rules do not change cookies directly or hide Google's consent page. A successful click must be handled by Google itself. Behavior on iOS and iPadOS still requires device testing.

## Dynamic content and frames

MutationObserver schedules scans after relevant DOM changes, with a minimum interval of approximately 500 milliseconds. An additional scan runs every five seconds to discover open shadow roots attached after their host elements were inserted. Visible recognized banners trigger short-lived retry scans.

Open shadow roots are observed separately. Closed shadow roots are inaccessible. Tampermonkey may run the script independently in matching frames, depending on browser permissions and frame restrictions. The parent script never reads cross-origin frame documents.

## Visual fallback

Visual fallback is disabled by default. When enabled, it hides a recognized banner that has been observed for at least six seconds if no rejection control was clicked in that root during the current scan. It changes the container's display style; it does not set consent preferences or verify a previous rejection.

Arbitrary overlays and page scroll locks remain unchanged. Reload the page with visual fallback disabled if you need to interact with a hidden banner.

## Limits

- Website compatibility has not yet been verified in live-browser testing.
- Selectors and labels cover only a subset of consent implementations.
- CookieSweep does not open settings or complete multi-step preference dialogs.
- It does not block network requests, remove existing cookies, or set Global Privacy Control.
- A site may ignore a click, change its markup, or use a selector for an unexpected action.
- Exact hostname exclusions do not automatically cover subdomains or frames from other hosts.

Return to the [project overview](../README.md).
