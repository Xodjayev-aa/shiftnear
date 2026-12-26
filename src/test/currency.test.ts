import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  CURRENCIES,
  FALLBACK_RATES,
  convertFromUsd,
  convertRangeFromUsd,
  fetchFxRates,
  formatCurrency,
  formatRange,
  fxSourceLabel,
} from '../lib/currency';
import type { FxRates } from '../types';

const offline: FxRates = {
  base: 'USD',
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
  live: false,
};

describe('currency configuration', () => {
  it('exposes the four switcher currencies with symbols', () => {
    expect(Object.keys(CURRENCIES).sort()).toEqual(['EUR', 'GBP', 'USD', 'UZS']);
    expect(CURRENCIES.USD.symbol).toBe('$');
    expect(CURRENCIES.EUR.symbol).toBe('€');
    expect(CURRENCIES.GBP.symbol).toBe('£');
  });
});

describe('cached fallback conversion (offline)', () => {
  it('converts USD to every currency using cached rates', () => {
    expect(convertFromUsd(100, 'USD', offline)).toBe(100);
    expect(convertFromUsd(100, 'EUR', offline)).toBeCloseTo(92, 1);
    expect(convertFromUsd(100, 'GBP', offline)).toBeCloseTo(79, 1);
    expect(convertFromUsd(100, 'UZS', offline)).toBeCloseTo(1_275_000, 0);
  });

  it('converts a range', () => {
    const r = convertRangeFromUsd({ min: 12, max: 15 }, 'EUR', offline);
    expect(r.min).toBeCloseTo(11.04, 1);
    expect(r.max).toBeCloseTo(13.8, 1);
  });

  it('falls back to cached rates when live rates are missing a currency', () => {
    const broken: FxRates = {
      base: 'USD',
      rates: { USD: 1, EUR: 0, GBP: 0, UZS: 0 },
      fetchedAt: Date.now(),
      live: true,
    };
    expect(convertFromUsd(100, 'EUR', broken)).toBeCloseTo(92, 1);
  });

  it('labels the active rate source', () => {
    expect(fxSourceLabel(offline)).toBe('Offline FX');
    expect(fxSourceLabel({ ...offline, live: true })).toBe('Live FX');
  });
});

describe('formatCurrency', () => {
  it('uses two decimals and a prefix symbol for USD/EUR/GBP', () => {
    expect(formatCurrency(14.5, 'USD')).toBe('$14.50');
    expect(formatCurrency(13.34, 'EUR')).toBe('€13.34');
  });
  it('uses grouped integers and a suffix symbol for UZS', () => {
    expect(formatCurrency(153000, 'UZS')).toBe('153,000 soʻm');
  });
});

describe('formatRange', () => {
  it('repeats a prefix symbol per value', () => {
    expect(formatRange(12, 15, 'USD')).toBe('$12.00–$15.00');
  });
  it('places a suffix symbol once', () => {
    expect(formatRange(153000, 191250, 'UZS')).toBe('153,000–191,250 soʻm');
  });
});

describe('fetchFxRates', () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it('marks live:true and merges API rates over the cache', async () => {
    const res = new Response(
      JSON.stringify({ amount: 1, base: 'USD', rates: { EUR: 0.93502, GBP: 0.78278 } }),
      { status: 200 },
    );
    const fetchMock = vi.fn().mockResolvedValue(res);
    vi.stubGlobal('fetch', fetchMock);

    const rates = await fetchFxRates();
    expect(rates.live).toBe(true);
    expect(rates.rates.EUR).toBeCloseTo(0.93502, 5);
    expect(rates.rates.GBP).toBeCloseTo(0.78278, 5);
    // UZS is not published by the ECB reference feed — it must keep its
    // cached value so the switcher still works.
    expect(rates.rates.UZS).toBe(FALLBACK_RATES.UZS);
    expect(rates.rates.USD).toBe(1);

    // Must call the current canonical host, not the legacy redirecting one.
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    expect(calledUrl).toContain('api.frankfurter.dev/v1/latest');
    expect(calledUrl).not.toContain('frankfurter.app');
  });

  it('falls back to cached rates when the network is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const rates = await fetchFxRates();
    expect(rates.live).toBe(false);
    expect(rates.rates).toEqual(FALLBACK_RATES);
    expect(fxSourceLabel(rates)).toBe('Offline FX');
  });

  it('falls back when the payload has no rates object', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    const rates = await fetchFxRates();
    expect(rates.live).toBe(false);
    expect(convertFromUsd(100, 'EUR', rates)).toBeCloseTo(92, 1);
  });
});
