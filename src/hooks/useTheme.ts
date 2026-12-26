import { useCallback, useEffect, useState } from 'react';
import {
  applyTheme,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
  type ThemeMode,
  type ThemePreference,
} from '../lib/theme';

/**
 * Theme state for the whole app: persists the user's preference, follows the
 * OS while set to "system", and applies the `dark` class on <html>.
 */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => loadThemePreference());
  const [theme, setTheme] = useState<ThemeMode>(() => resolveTheme(loadThemePreference()));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // While on "system", react live to OS-level changes.
  useEffect(() => {
    if (preference !== 'system') return;
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setTheme(resolveTheme('system'));
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [preference]);

  const choose = useCallback((next: ThemePreference) => {
    setPreference(next);
    setTheme(resolveTheme(next));
    saveThemePreference(next);
  }, []);

  const toggle = useCallback(() => {
    choose(theme === 'dark' ? 'light' : 'dark');
  }, [theme, choose]);

  return { theme, preference, choose, toggle };
}
