import React, { useEffect, useMemo, useState } from 'react';
import { createEcoBrowserPreferences } from './index.js';

const COOKIE_DAYS = 180;
const TEXT_SCALES = ['small', 'normal', 'large'];
const DENSITIES = ['comfortable', 'compact'];
const DEFAULT_TEXT_SCALE = 'normal';
const DEFAULT_DENSITY = 'comfortable';

const DISPLAY_PREFERENCES_STYLES = `
html[data-eco-text-scale="small"] { font-size: 90%; }
html[data-eco-text-scale="large"] { font-size: 112.5%; }
html[data-eco-density="compact"] .sidebar-content { gap: 0.85rem; }
html[data-eco-density="compact"] .settings-section { padding-top: 0.7rem; padding-bottom: 0.3rem; }
html[data-eco-density="compact"] .setting-action,
html[data-eco-density="compact"] .sidebar-link { min-height: 2.2rem; padding-top: 0.3rem; padding-bottom: 0.3rem; }
html[data-eco-reduced-motion="true"] *,
html[data-eco-reduced-motion="true"] *::before,
html[data-eco-reduced-motion="true"] *::after {
  scroll-behavior: auto !important;
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
}
.eco-preferences-controls { display: grid; gap: 0.65rem; }
.eco-preference-control { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; color: var(--text, inherit); font-size: 0.82rem; }
.eco-preference-control select { max-width: 9rem; padding: 0.35rem 0.5rem; border: 1px solid var(--border, currentColor); border-radius: 0.45rem; color: var(--text, inherit); background: var(--bg-raised, transparent); font: inherit; }
.eco-preference-checkbox { display: inline-flex; align-items: center; gap: 0.55rem; color: var(--text, inherit); font-size: 0.82rem; }
.eco-preference-checkbox input { accent-color: var(--accent, auto); }
`;

function readChoice(preferences, key, choices, fallback) {
  const value = preferences.readCookie(key);
  return choices.includes(value) ? value : fallback;
}

export function EcoPreferencesPanel({ prefix = 'eco' } = {}) {
  const preferences = useMemo(() => createEcoBrowserPreferences(prefix), [prefix]);
  const { storageKeys } = preferences;
  const [textScale, setTextScale] = useState(() =>
    readChoice(preferences, storageKeys.cookieTextScale, TEXT_SCALES, DEFAULT_TEXT_SCALE));
  const [density, setDensity] = useState(() =>
    readChoice(preferences, storageKeys.cookieDensity, DENSITIES, DEFAULT_DENSITY));
  const [reducedMotion, setReducedMotion] = useState(() =>
    preferences.readCookie(storageKeys.cookieReducedMotion) === 'true');

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.ecoTextScale = textScale;
    root.dataset.ecoDensity = density;
    root.dataset.ecoReducedMotion = String(reducedMotion);
  }, [density, reducedMotion, textScale]);

  function updateChoice(setValue, key, choices, value) {
    if (!choices.includes(value)) return;
    setValue(value);
    preferences.setCookie(key, value, COOKIE_DAYS);
  }

  function updateReducedMotion(event) {
    const value = event.currentTarget.checked;
    setReducedMotion(value);
    preferences.setCookie(storageKeys.cookieReducedMotion, String(value), COOKIE_DAYS);
  }

  return React.createElement(React.Fragment, null,
    React.createElement('style', null, DISPLAY_PREFERENCES_STYLES),
    React.createElement('section', {
      className: 'settings-section eco-preferences-section',
      'aria-labelledby': `${prefix}-display-preferences`,
    }, [
      React.createElement('h3', { id: `${prefix}-display-preferences`, key: 'title' }, 'Accessibility & layout'),
      React.createElement('div', { className: 'eco-preferences-controls', key: 'controls' }, [
        React.createElement('label', { className: 'eco-preference-control', key: 'text-scale' }, [
          React.createElement('span', { key: 'label' }, 'Text size'),
          React.createElement('select', {
            key: 'select',
            value: textScale,
            onChange: (event) => updateChoice(setTextScale, storageKeys.cookieTextScale, TEXT_SCALES, event.currentTarget.value),
          }, [
            React.createElement('option', { value: 'small', key: 'small' }, 'Small'),
            React.createElement('option', { value: 'normal', key: 'normal' }, 'Default'),
            React.createElement('option', { value: 'large', key: 'large' }, 'Large'),
          ]),
        ]),
        React.createElement('label', { className: 'eco-preference-control', key: 'density' }, [
          React.createElement('span', { key: 'label' }, 'Layout spacing'),
          React.createElement('select', {
            key: 'select',
            value: density,
            onChange: (event) => updateChoice(setDensity, storageKeys.cookieDensity, DENSITIES, event.currentTarget.value),
          }, [
            React.createElement('option', { value: 'comfortable', key: 'comfortable' }, 'Comfortable'),
            React.createElement('option', { value: 'compact', key: 'compact' }, 'Compact'),
          ]),
        ]),
        React.createElement('label', { className: 'eco-preference-checkbox', key: 'reduced-motion' }, [
          React.createElement('input', {
            type: 'checkbox',
            checked: reducedMotion,
            onChange: updateReducedMotion,
            key: 'checkbox',
          }),
          React.createElement('span', { key: 'label' }, 'Reduce motion'),
        ]),
      ]),
      React.createElement('p', { className: 'settings-note', key: 'note' },
        'Saved in cookies for this site and browser only. These preferences are not synced between sites.'),
    ]));
}
