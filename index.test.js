import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEcoBrowserPreferences } from './index.js';

function withBrowser({ protocol = 'https:', cookie = '' } = {}, run) {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  const originalLocation = globalThis.location;
  let writtenCookie = '';

  globalThis.window = {
    sessionStorage: {
      getItem: () => null,
      setItem: () => {},
    },
  };
  globalThis.document = {
    get cookie() {
      return cookie;
    },
    set cookie(value) {
      writtenCookie = value;
    },
  };
  globalThis.location = { protocol };

  try {
    run(() => writtenCookie);
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.location = originalLocation;
  }
}

test('creates a namespaced preference cookie with safe browser attributes', () => {
  withBrowser({}, (getWrittenCookie) => {
    const preferences = createEcoBrowserPreferences('eco');
    preferences.setCookie('eco-theme', 'dark');

    assert.match(getWrittenCookie(), /^eco-theme=dark; expires=/);
    assert.match(getWrittenCookie(), /; path=\/; SameSite=Lax; Secure$/);
  });
});

test('keeps preferences scoped to the configured site prefix', () => {
  withBrowser({}, (getWrittenCookie) => {
    const preferences = createEcoBrowserPreferences('noa-world');
    preferences.setCookie('eco-theme', 'dark');
    preferences.setCookie('noa-world-theme', 'soft');

    assert.equal(getWrittenCookie().startsWith('noa-world-theme=soft;'), true);
    assert.equal(preferences.storageKeys.cookieTheme, 'noa-world-theme');
    assert.equal(preferences.storageKeys.cookieMusicShuffle, 'noa-world-music-shuffle');
    assert.equal(preferences.storageKeys.cookieTextScale, 'noa-world-text-scale');
    assert.equal(preferences.storageKeys.cookieReducedMotion, 'noa-world-reduced-motion');
    assert.equal(preferences.storageKeys.cookieDensity, 'noa-world-density');
  });
});

test('rejects invalid names, values, and expiry periods', () => {
  withBrowser({}, (getWrittenCookie) => {
    const preferences = createEcoBrowserPreferences();
    preferences.setCookie('eco_sid', 'session-value');
    preferences.setCookie('eco-theme', 'invalid; value');
    preferences.setCookie('eco-theme', 'dark', 401);

    assert.equal(getWrittenCookie(), '');
  });
});

test('reads only configured cookies and handles malformed encoding', () => {
  withBrowser({ cookie: 'eco-theme=dark; eco-accent=%E0%A4%A' }, () => {
    const preferences = createEcoBrowserPreferences();

    assert.equal(preferences.readCookie('eco-theme'), 'dark');
    assert.equal(preferences.readCookie('eco-accent'), null);
    assert.equal(preferences.readCookie('other-theme'), null);
  });
});

test('reads bounded integer preference cookies and rejects invalid values', () => {
  withBrowser({ cookie: 'eco-music-volume=120; eco-music-muted=true; eco-invalid=12x' }, () => {
    const preferences = createEcoBrowserPreferences();

    assert.equal(preferences.storageKeys.cookieMusicShuffle, 'eco-music-shuffle');
    assert.equal(preferences.readIntegerCookie('eco-music-volume', 0, 200), 120);
    assert.equal(preferences.readIntegerCookie('eco-music-volume', 0, 100), null);
    assert.equal(preferences.readIntegerCookie('eco-music-muted', 0, 200), null);
    assert.equal(preferences.readIntegerCookie('eco-invalid', 0, 200), null);
    assert.equal(preferences.readIntegerCookie('eco-music-volume', 201, 200), null);
  });
});
