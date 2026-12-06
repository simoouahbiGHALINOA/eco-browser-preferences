# ECO browser preferences

This package provides small, site-scoped browser preference helpers for ECO client sites.

It is for non-sensitive preferences only. It does not create, read, or store GitHub credentials, OAuth tokens, authentication sessions, or account records. Keep authentication in the server-side auth service.

```js
import { createEcoBrowserPreferences } from '@eco/browser-preferences';

const preferences = createEcoBrowserPreferences('eco');
preferences.setCookie('eco-theme', 'dark');
const theme = preferences.readCookie('eco-theme');
preferences.setCookie('eco-music-volume', '80', 180);
const volume = preferences.readIntegerCookie('eco-music-volume', 0, 200);
preferences.setCookie('eco-music-shuffle', 'true', 180);
const shuffle = preferences.readCookie('eco-music-shuffle') === 'true';
```

React client sites can use the optional `@eco/browser-preferences/react` entry point to display shared text-size, layout-spacing, and reduced-motion controls. These settings are saved as short-lived, site-prefixed cookies and apply only to the current site in the current browser.

Use a distinct prefix when a site already has one, so existing preference names and values remain intact. Cookies are host-scoped by default; separate `github.io` sites cannot share them. Preference cookies use `Path=/` and `SameSite=Lax`, and are marked `Secure` on HTTPS. Do not store sensitive or large values in them.
For example, short non-sensitive settings such as theme, player volume, mute state, and shuffle state can be stored in ECO-prefixed cookies. Only write a cookie when its corresponding feature is used.
