# Languages

CookieSweep recognizes exact rejection and necessary-only labels in 20 languages. These are button-matching rules, not translations of the menu or documentation.

- English — `Reject all`
- German — `Alle ablehnen`
- Russian — `Отклонить все`
- French — `Tout refuser`
- Spanish — `Rechazar todo`
- Italian — `Rifiuta tutti`
- Portuguese — `Rejeitar todos`
- Dutch — `Alles weigeren`
- Polish — `Odrzuć wszystkie`
- Ukrainian — `Відхилити всі`
- Czech — `Odmítnout vše`
- Slovak — `Odmietnuť všetko`
- Swedish — `Avvisa alla`
- Norwegian Bokmål — `Avvis alle`
- Danish — `Afvis alle`
- Finnish — `Hylkää kaikki`
- Turkish — `Tümünü reddet`
- Romanian — `Respinge toate`
- Hungarian — `Összes elutasítása`
- Greek — `Απόρριψη όλων`

The script also includes selected variants and necessary-only labels. It normalizes case (including uppercase Greek and Turkish), whitespace, Unicode form, and trailing periods, exclamation marks, arrows, or crosses. It does not translate page content or guess the meaning of arbitrary buttons. Known platform selectors can work independently of the button language.

Generic dialog detection recognizes several local words for cookies as well. Text rules remain limited to recognized consent containers or qualifying cookie dialogs; an unrelated page button is not clicked just because its label resembles a refusal.

If a banner is missed, use diagnostics and report the hostname, visible rejection label, and language. Labels have not all been verified on live websites or physical iOS devices.

Return to the [project overview](../README.md).
