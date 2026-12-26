import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, render, screen, fireEvent } from '@testing-library/react';
import type { ReactNode } from 'react';
import { resolveTheme } from '../lib/theme';
import { useTheme } from '../hooks/useTheme';
import Header from '../components/Header';
import { FALLBACK_RATES } from '../lib/currency';
import type { FxRates } from '../types';

const rates: FxRates = {
  base: 'USD',
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
  live: false,
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});
afterEach(() => {
  document.documentElement.classList.remove('dark');
  delete document.documentElement.dataset.theme;
});

describe('theme control integration', () => {
  it('lets the header button flip the document theme', () => {
    // Render the hook and the header in one tree, exactly as App does, so a
    // state change actually re-renders the control.
    function Harness(): ReactNode {
      const { theme, preference, choose } = useTheme();
      return (
        <Header
          currency="USD"
          onCurrencyChange={() => {}}
          fx={rates}
          liveFeed={false}
          onToggleLiveFeed={() => {}}
          onPostShift={() => {}}
          theme={theme}
          themePreference={preference}
          onThemeChange={choose}
        />
      );
    }

    render(<Harness />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /switch to dark mode/i }));

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('shiftnear:theme:v1')).toBe('dark');
    // The label always describes where the control will take you next.
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it('persists an explicit choice and supports the three-way preference', () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.choose('dark'));
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('shiftnear:theme:v1')).toBe('dark');

    act(() => result.current.choose('system'));
    expect(result.current.preference).toBe('system');
    expect(resolveTheme('system')).toBe('light');
    expect(localStorage.getItem('shiftnear:theme:v1')).toBe('system');
  });

  it('reports the choice back through the select so both controls stay in sync', () => {
    const onThemeChange = vi.fn();
    render(
      <Header
        currency="USD"
        onCurrencyChange={() => {}}
        fx={rates}
        liveFeed={false}
        onToggleLiveFeed={() => {}}
        onPostShift={() => {}}
        theme="dark"
        themePreference="system"
        onThemeChange={onThemeChange}
      />,
    );

    const select = screen.getByRole('combobox', { name: /theme preference/i });
    expect(select).toHaveValue('system');
    fireEvent.change(select, { target: { value: 'dark' } });
    expect(onThemeChange).toHaveBeenCalledWith('dark');
  });
});
