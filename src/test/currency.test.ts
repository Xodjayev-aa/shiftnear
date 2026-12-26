import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  CURRENCIES,
  FALLBACK_RATES,
  convertFromUsd,
  convertRangeFromUsd,
  fetchFxRates,
  formatCurrency,
  formatRange,
  fxSourceDetail,
  fxSourceLabel,
  FALLBACK_AS_OF,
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
  it('derives every conversion from the cached rate set', () => {
    // Derived from the constants on purpose: the point is that conversion
    // multiplies by the active rate, not that the rates hold specific values.
    expect(convertFromUsd(100, 'USD', offline)).toBe(100);
    for (const code of ['EUR', 'GBP', 'UZS'] as const) {
      expect(convertFromUsd(100, code, offline)).toBeCloseTo(100 * FALLBACK_RATES[code], 4);
    }
  });

  it('keeps the cached reference rates plausible for every currency', () => {
    expect(FALLBACK_RATES.USD).toBe(1);
    expect(FALLBACK_RATES.EUR).toBeGreaterThan(0.5);
    expect(FALLBACK_RATES.EUR).toBeLessThan(1.5);
    expect(FALLBACK_RATES.GBP).toBeGreaterThan(0.5);
    expect(FALLBACK_RATES.GBP).toBeLessThan(1.2);
    // UZS is the one an off-by-a-digit error would be catastrophic for.
    expect(FALLBACK_RATES.UZS).toBeGreaterThan(10_000);
    expect(FALLBACK_RATES.UZS).toBeLessThan(20_000);
  });

  it('converts a range proportionally', () => {
    const r = convertRangeFromUsd({ min: 12, max: 15 }, 'EUR', offline);
    expect(r.min).toBeCloseTo(12 * FALLBACK_RATES.EUR, 4);
    expect(r.max).toBeCloseTo(15 * FALLBACK_RATES.EUR, 4);
    expect(r.min).toBeLessThan(r.max);
  });

  it('falls back to cached rates when live rates are missing a currency', () => {
    const broken: FxRates = {
      base: 'USD',
      rates: { USD: 1, EUR: 0, GBP: 0, UZS: 0 },
      fetchedAt: Date.now(),
      live: true,
    };
    expect(convertFromUsd(100, 'EUR', broken)).toBeCloseTo(100 * FALLBACK_RATES.EUR, 4);
    expect(convertFromUsd(100, 'UZS', broken)).toBeCloseTo(100 * FALLBACK_RATES.UZS, 2);
  });

  it('rejects nonsense rate values instead of producing nonsense prices', () => {
    const junk: FxRates = {
      base: 'USD',
      rates: { USD: 1, EUR: Number.NaN, GBP: -0.5, UZS: 0 },
      fetchedAt: Date.now(),
      live: true,
    };
    for (const code of ['EUR', 'GBP', 'UZS'] as const) {
      const out = convertFromUsd(100, code, junk);
      expect(Number.isFinite(out)).toBe(true);
      expect(out).toBeGreaterThan(0);
      expect(out).toBeCloseTo(100 * FALLBACK_RATES[code], 4);
    }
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

describe('fetchFxRates (two sources)', () => {
  const ECB = { amount: 1, base: 'USD', rates: { EUR: 0.93502, GBP: 0.78278 } };
  const AGG = {
    result: 'success',
    base_code: 'USD',
    rates: { USD: 1, EUR: 0.934596, GBP: 0.781931, UZS: 12065.52 },
  };

  // A Response body can only be consumed once, so every call needs a fresh one.
  const route = (handler: (url: string) => unknown) =>
    vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = handler(url);
      return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200 });
    });

  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it('takes EUR/GBP from the ECB feed and UZS from the aggregator', async () => {
    const fetchMock = vi.fn(route((url) => (url.includes('frankfurter') ? ECB : AGG)));
    vi.stubGlobal('fetch', fetchMock);

    const rates = await fetchFxRates();
    expect(rates.live).toBe(true);
    expect(rates.rates.EUR).toBeCloseTo(0.93502, 5);
    expect(rates.rates.GBP).toBeCloseTo(0.78278, 5);
    // The whole point of the second feed: UZS is now a live number.
    expect(rates.rates.UZS).toBeCloseTo(12065.52, 2);
    expect(rates.rates.UZS).not.toBe(FALLBACK_RATES.UZS);
    expect(rates.rates.USD).toBe(1);
    expect(rates.liveCodes?.sort()).toEqual(['EUR', 'GBP', 'UZS']);
    expect(fxSourceDetail(rates)).not.toMatch(/Cached/);

    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes('api.frankfurter.dev/v1/latest'))).toBe(true);
    expect(urls.some((u) => u.includes('open.er-api.com/v6/latest/USD'))).toBe(true);
    expect(urls.some((u) => u.includes('frankfurter.app'))).toBe(false);
  });

  it('prefers the central-bank rate over the aggregator when both answer', async () => {
    vi.stubGlobal('fetch', vi.fn(route((url) => (url.includes('frankfurter') ? ECB : AGG))));
    const rates = await fetchFxRates();
    expect(rates.rates.EUR).toBeCloseTo(0.93502, 5); // ECB, not 0.934596
  });

  it('still converts everything when only the aggregator answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('frankfurter')) throw new Error('blocked');
        return new Response(JSON.stringify(AGG), { status: 200 });
      }),
    );
    const rates = await fetchFxRates();
    expect(rates.live).toBe(true);
    expect(rates.rates.EUR).toBeCloseTo(0.934596, 5);
    expect(rates.rates.UZS).toBeCloseTo(12065.52, 2);
    expect(rates.liveCodes?.sort()).toEqual(['EUR', 'GBP', 'UZS']);
  });

  it('keeps UZS cached and says so when only the ECB feed answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('er-api')) throw new Error('blocked');
        return new Response(JSON.stringify(ECB), { status: 200 });
      }),
    );
    const rates = await fetchFxRates();
    expect(rates.live).toBe(true);
    expect(rates.rates.UZS).toBe(FALLBACK_RATES.UZS);
    expect(rates.liveCodes).toEqual(['EUR', 'GBP']);
    // The tooltip must not claim a fully live rate set.
    expect(fxSourceDetail(rates)).toMatch(/Cached .*UZS/);
  });

  it('falls back to cached rates when both networks are unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const rates = await fetchFxRates();
    expect(rates.live).toBe(false);
    expect(rates.rates).toEqual(FALLBACK_RATES);
    expect(rates.liveCodes).toBeUndefined();
    expect(fxSourceLabel(rates)).toBe('Offline FX');
    expect(fxSourceDetail(rates)).toMatch(FALLBACK_AS_OF);
  });

  it('falls back when neither payload carries usable rates', async () => {
    vi.stubGlobal('fetch', vi.fn(route(() => ({}))));
    const rates = await fetchFxRates();
    expect(rates.live).toBe(false);
    expect(convertFromUsd(100, 'EUR', rates)).toBeCloseTo(100 * FALLBACK_RATES.EUR, 1);
  });

  it('ignores an aggregator error payload without poisoning the merge', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        route((url) =>
          url.includes('frankfurter') ? ECB : { result: 'error', 'error-type': 'unknown_host_path' },
        ),
      ),
    );
    const rates = await fetchFxRates();
    expect(rates.live).toBe(true);
    expect(rates.rates.UZS).toBe(FALLBACK_RATES.UZS);
    expect(rates.rates.EUR).toBeCloseTo(0.93502, 5);
  });
});
