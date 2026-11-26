import type { UIPreferences } from '../types/models';

const PREFS_KEY = 'garage_tracker_ui_prefs_v1';

export const DEFAULT_UI_PREFERENCES: UIPreferences = {
  theme: 'dark',
  accentPrimary: '#3b82f6',
  accentSecondary: '#10b981',
  appBackground: 'obsidian',
  dashboardBackground: 'midnight',
  cardStyle: 'bordered',
  selectedVehicleId: null,
};

export function loadUIPreferences(): UIPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_UI_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UIPreferences>;
    return {
      ...DEFAULT_UI_PREFERENCES,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_UI_PREFERENCES };
  }
}

export function saveUIPreferences(prefs: Partial<UIPreferences>): UIPreferences {
  const merged: UIPreferences = {
    ...loadUIPreferences(),
    ...prefs,
  };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
  } catch (err) {
    console.error('Impossibile salvare le preferenze UI:', err);
  }
  return merged;
}

export function applyUIPreferences(prefs: UIPreferences): void {
  const root = document.documentElement;
  const resolvedTheme =
    prefs.theme === 'auto'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : prefs.theme;

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-card-style', prefs.cardStyle);
  root.setAttribute('data-bg', prefs.appBackground);
  root.style.setProperty('--accent-primary', prefs.accentPrimary);
  root.style.setProperty('--accent-secondary', prefs.accentSecondary);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolvedTheme === 'light' ? '#f4f6f9' : '#0b0e14');
  }
}