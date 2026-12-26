import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  applyTheme,
  prefersDark,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
} from '../lib/theme';
import { useTheme } from '../hooks/useTheme';

describe('resolveTheme', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('honours an explicit day/night choice', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });

  it('follows the OS only for the "system" preference', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation(() => ({ matches: true })));
    expect(resolveTheme('system')).toBe('dark');

    vi.stubGlobal('matchMedia', vi.fn().mockImplementation(() => ({ matches: false })));
    expect(resolveTheme('system')).toBe('light');
  });
});

describe('prefersDark', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks the OS the right question', () => {
    const mq = vi.fn().mockImplementation((q: string) => ({ matches: true, media: q }));
    vi.stubGlobal('matchMedia', mq);
    expect(prefersDark()).toBe(true);
    expect(mq).toHaveBeenCalledWith('(prefers-color-scheme: dark)');

    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((q: string) => ({ matches: false, media: q })));
    expect(prefersDark()).toBe(false);
  });

  it('answers false instead of throwing where matchMedia is unavailable', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(prefersDark()).toBe(false);
  });
});

describe('applyTheme', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.theme;
  });

  it('toggles the dark class and syncs the theme-color meta tag', () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="theme-color" content="#f6f5f1" />');

    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#090f1a');

    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f6f5f1');
  });
});

describe('preference storage', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips a saved preference', () => {
    saveThemePreference('dark');
    expect(loadThemePreference()).toBe('dark');
    saveThemePreference('light');
    expect(loadThemePreference()).toBe('light');
  });

  it('ignores corrupt or unknown stored values and defaults to system', () => {
    localStorage.setItem('shiftnear:theme:v1', 'chartreuse');
    expect(loadThemePreference()).toBe('system');
  });

  it('defaults to system when nothing is stored', () => {
    expect(loadThemePreference()).toBe('system');
  });
});

describe('useTheme hook', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((q: string) => ({
      matches: false,
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('dark');
  });

  it('starts light from system settings and persists an explicit switch', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => result.current.toggle());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('shiftnear:theme:v1')).toBe('dark');

    act(() => result.current.toggle());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
