# Consent behavior

## Rejection rules

CookieSweep first checks known rejection selectors. It then checks exact rejection labels inside recognized consent containers and visible cookie dialogs. Text matching checks visible text, aria-label, aria-labelledby, input values, and titles independently, so a long accessible description cannot mask a recognizable visible label. Labels are normalized for case, Unicode form, whitespace, apostrophes, and trailing periods, exclamation marks, arrows, or crosses. The supported label list covers [20 languages](LANGUAGES.md). Matching remains exact; adding a language does not guarantee every phrasing or consent platform in that language.

Multilingual labels in the source code are website-matching data. They are intentionally retained even though project documentation, comments, and menu commands are in English.

Controls must be visible, enabled, and outside an inert ancestor. Each control can be clicked at most twice, with at least three seconds between attempts. These checks reduce repeated clicks; they do not prove that the website saved a refusal. After clicking, CookieSweep checks whether the banner or control disappears, fades out, or moves off the screen. If the control remains visible after three seconds, another attempt may be scheduled within the same two-click limit. The result is recorded in diagnostics, without reading consent cookies.

## Protection from acceptance and subscription buttons

Before every click, CookieSweep checks the control's visible text, accessible name, title, and value. If any of them is an acceptance phrase such as “Accept all”, “Alle akzeptieren”, or “OK”, the control is not clicked, even when a known rejection selector matches it. Phrases with a refusing or limiting word, such as “Accept only necessary”, are not treated as acceptance. The check covers the 20 supported languages; labels longer than 80 characters and labels in other languages are not recognized. Labels that combine refusal with a subscription, payment, or registration, such as “Rifiuta e Abbonati”, are skipped as well. Diagnostics reports a skipped control.

The word lists were checked against the labelled button texts published by [DuckDuckGo Autoconsent](https://github.com/duckduckgo/autoconsent).

## Additional cookie dialogs

Visible dialogs mentioning cookies can be matched without a vendor-specific selector. Elements with cookie or consent IDs are considered only when they are floating, modal, or have a banner-like ID; large page containers are excluded. Generic matches are used only to click an exact rejection label and are never visually hidden. They do not open preference panels or change toggles; see [Refusing through settings](#refusing-through-settings).

Short labels such as “Reject”, “Decline”, “Ablehnen”, “Refuser”, or “Rechazar” are also common in invitations, calls, and terms. In a dialog without a known selector they are clicked only if the dialog's ID or class refers to cookies, consent, or GDPR, or its text (up to 3,000 characters) says that cookies are used or stored.

## When you manage cookies yourself

CookieSweep stops on the current page when you click a cookie-related control, such as “Cookie settings”, or anything inside a cookie dialog. After its rejection click makes a banner or control disappear, your next click anywhere also stops it, because settings buttons are not always recognizable by name. A banner hidden by visual fallback is shown again when processing stops. Reload the page to resume.

Frames of the page learn about such a click through Tampermonkey's storage, so settings opened in a frame within 10 seconds are left alone too. The script stores the page's hostname and the times of your last cookie-related click and of its own last rejection in a frame; nothing else is recorded. This requires a browser that tells a frame which page contains it. Settings opened on a separate consent page are still treated as an ordinary banner.

Additional direct rules recognize iubenda rejection buttons and CookieConsent's `data-cc="accept-necessary"` action. Their implementations can still vary between websites.

## Refusing through settings

Some banners offer only “Accept” and “Settings”. If you turn on **Refuse through settings** in the menu, CookieSweep can handle such banners from OneTrust, Cookiebot, and CookieYes. The option is off by default.

It waits until the banner has been visible for at least 1.5 seconds without a usable rejection control, then opens the settings. If they contain a rejection button, it is clicked. Otherwise every optional category is switched off, and the choices are saved only after a check that none remains on. Nothing is saved if a category cannot be switched off, if the save button is labelled as accepting everything, or if you click in the banner meanwhile; the settings then stay open for you. Banners that offer a subscription are left alone. This is tried once per page.

Individual vendors and OneTrust's separate “object to legitimate interest” buttons are not changed. The controls were compared with the rules of DuckDuckGo Autoconsent and Consent-O-Matic, and with live CookieYes markup, but the whole process has been run only on test pages.

## Consent platforms

Version 2.4.0 adds rules for Quantcast, Sourcepoint, CookieYes, Consentmanager, Klaro, Shopify, HubSpot, Borlabs, Cookie-Script, Cookie Notice, WP Cookie Notice, Moove, Termly, Usercentrics v3, and CookieConsent v3. Quantcast is matched by button label, the others by their rejection control.

Sourcepoint runs in its own frame, so Tampermonkey must be allowed on that frame's hostname. If a Sourcepoint message offers a paid subscription, CookieSweep does not use its rejection selector there.

Checked on live websites in December 2026: Klaro, Consentmanager, Shopify, Sourcepoint, and CookieYes banners were rejected. WP Cookie Notice was also rejected on one site. For Moove, the rejection control was found in live markup, but the banner was not shown at the test location. The remaining new rules are covered only by simplified test pages.

Selector references: [DuckDuckGo Autoconsent](https://github.com/duckduckgo/autoconsent) and the [CookieConsent source](https://github.com/orestbida/cookieconsent).

## YouTube and Bahn

On `youtube.com`, `www.youtube.com`, and `m.youtube.com`, consent dialogs are checked for exact rejection labels such as “Alle ablehnen”. On `consent.youtube.com`, standalone consent controls are also checked. Tampermonkey must be permitted on the final consent hostname after any redirect.

On `bahn.de` and its subdomains, the script checks `#consent-layer .js-accept-essential-cookies` inside each discovered root, including open shadow roots. The German necessary-only label “Nur erforderliche Cookies zulassen” is also recognized by text matching.

The German desktop banners and their rejection controls were inspected in the browser. The buttons closed Bahn's banner and cleared YouTube's consent content when clicked through browser controls. This validates the selectors and actions, not an installed userscript or iPhone Safari execution; device testing remains necessary.

## Google Search

The rules cover Google Search and Google's consent page on all country domains, such as `www.google.fr` and `consent.google.co.uk`. It checks Search's `button#W0wltc` and, on standalone consent hosts, `form[action] button[jsname="tWT92d"]`. Exact rejection labels provide a fallback inside Google dialogs or the standalone consent page.

Selector references: [uBlock Origin's Google consent rules](https://github.com/uBlockOrigin/uAssets/blob/master/filters/annoyances-cookies.txt). These rules do not change cookies directly or hide Google's consent page. A successful click must be handled by the site itself. Behavior on iOS and iPadOS still requires device testing.

## Dynamic content and frames

MutationObserver queues changed subtrees and their nearest consent containers instead of scanning the entire document after each mutation. Attribute and text changes are ignored unless they can affect a possible consent container or rejection control, so animations do not cause scans. Scan starts are throttled to approximately 500 milliseconds. Large bursts of queued scopes are collapsed into one document scan; while bursts of unrelated content continue, the interval between these scans grows to 4 seconds. A possible banner ends that wait. Visible containers receive short-lived retry scans.

Late-attached shadow roots need a fallback search because attaching a shadow root does not itself produce a normal child-list mutation. The fallback runs after 5, 10, 20, and 40 seconds, then at intervals of 60 seconds. It starts again when the page becomes visible. Full document scans can also occur during banner retries or large mutation bursts; this is not a promise of zero full-page scans.

In hidden tabs, timers stop and observers disconnect. Returning to a visible tab or restoring a page from the back-forward cache reconnects observers and queues a fresh scan without forcing a reload. Observers for detached shadow roots are removed. Shadow discovery for ordinary mutations walks the changed subtree, including a newly inserted host itself.

Closed shadow roots are inaccessible. Tampermonkey may run the script independently in matching frames, depending on browser permissions and frame restrictions. The parent script never reads cross-origin frame documents.

## Visual fallback

Visual fallback is disabled by default. When enabled, it hides a recognized banner that has been observed for at least six seconds if no rejection control was clicked in that root during the current scan. It does not act after a successful rejection click, or on a vendor wrapper without visible controls. It changes the container's display style; it does not set consent preferences or verify a previous rejection.

Diagnostics distinguishes visual hiding from a rejection click or a disappearing control. Even a disappearing banner is reported with refusal unverified.

Arbitrary overlays and page scroll locks remain unchanged. Reload the page with visual fallback disabled if you need to interact with a hidden banner.

## Limits

- Full installed-script behavior has not been verified on physical iOS/iPadOS devices; browser checks of individual controls do not establish device compatibility.
- Selectors and labels cover only a subset of consent implementations.
- Multi-step preference dialogs are handled only for three platforms, and only if you turn that option on.
- It does not block network requests, remove existing cookies, or set Global Privacy Control.
- A site may ignore a click, change its markup, or use a selector for an unexpected action.
- In a browser that does not tell a frame which page contains it, an exclusion does not cover frames from other hosts.

Return to the [project overview](../README.md).
