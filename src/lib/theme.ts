export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

const STORAGE_KEY = 'shiftnear:theme:v1';

/** Resolve a preference (which may be "system") to a concrete theme. */
export function resolveTheme(preference: ThemePreference): ThemeMode {
  if (preference === 'light' || preference === 'dark') return preference;
  return prefersDark() ? 'dark' : 'light';
}

export function prefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

/** Read the saved preference, defaulting to the OS setting. */
export function loadThemePreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    /* storage unavailable (private mode) — fall through */
  }
  return 'system';
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    /* storage unavailable (private mode) — the theme still applies for this visit */
  }
}

/** Apply a theme to the document root. Also toggles the map's dark basemap. */
export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  syncThemeColor(theme);
}

/** Keep the browser chrome (mobile status bar / form controls) in step. */
export function syncThemeColor(theme: ThemeMode): void {
  const meta = document.querySelector('meta[name="theme-color"]');
  const value = theme === 'dark' ? '#090f1a' : '#f6f5f1';
  if (meta) meta.setAttribute('content', value);
}
