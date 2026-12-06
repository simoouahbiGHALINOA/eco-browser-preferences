const DEFAULT_COOKIE_DAYS = 365;
const MAX_COOKIE_DAYS = 400;

function isValidPrefix(prefix) {
  return typeof prefix === 'string' && /^[a-z][a-z0-9-]{0,31}$/i.test(prefix);
}

export function createEcoBrowserPreferences(prefix = 'eco') {
  if (!isValidPrefix(prefix)) {
    throw new TypeError('Cookie and storage prefix must be a short alphanumeric name.');
  }

  const storageKeys = Object.freeze({
    theme: `${prefix}:theme`,
    sessionVisit: `${prefix}:session:visit`,
    cookieTheme: `${prefix}-theme`,
  });

  function readSessionPreference(key) {
    try {
      return window.sessionStorage.getItem(`${prefix}:session:${key}`);
    } catch {
      return null;
    }
  }

  function writeSessionPreference(key, value) {
    if (typeof key !== 'string' || typeof value !== 'string') return;
    try {
      window.sessionStorage.setItem(`${prefix}:session:${key}`, value);
    } catch {
      // Session storage can be blocked by browser privacy settings.
    }
  }

  function setCookie(name, value, days = DEFAULT_COOKIE_DAYS) {
    if (
      typeof name !== 'string'
      || !name.startsWith(`${prefix}-`)
      || !/^[a-z0-9-]+$/i.test(name)
      || typeof value !== 'string'
      || /[;\r\n]/.test(value)
      || !Number.isInteger(days)
      || days < 0
      || days > MAX_COOKIE_DAYS
    ) return;

    const expires = new Date();
    expires.setUTCDate(expires.getUTCDate() + days);
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax${secure}`;
  }

  function readCookie(name) {
    if (
      typeof name !== 'string'
      || !name.startsWith(`${prefix}-`)
      || !/^[a-z0-9-]+$/i.test(name)
    ) return null;

    const prefixWithEquals = `${name}=`;
    const match = document.cookie.split('; ').find((item) => item.startsWith(prefixWithEquals));
    if (!match) return null;

    try {
      return decodeURIComponent(match.slice(prefixWithEquals.length));
    } catch {
      return null;
    }
  }

  return Object.freeze({
    storageKeys,
    readSessionPreference,
    writeSessionPreference,
    setCookie,
    readCookie,
  });
}
