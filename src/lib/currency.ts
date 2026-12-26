import type { CurrencyCode, FxRates } from '../types';
import { safeJsonFetch } from './api';

interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  /** Decimal places to show for converted values. */
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar', decimals: 2 },
  UZS: { code: 'UZS', symbol: 'soʻm', label: 'Uzbekistani Som', decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound', decimals: 2 },
};

export const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'UZS', 'EUR', 'GBP'];

/**
 * Fallback rates used when the network is unavailable. These are static
 * reference values; the live fetch overrides the currencies Frankfurter/ECB
 * publishes (EUR, GBP). The Uzbekistani Som (UZS) is not published by the ECB
 * reference feed, so its value stays at this cached reference rate.
 */
export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  UZS: 12750,
};

// Canonical Frankfurter endpoint. The historical `api.frankfurter.app/latest`
// host now answers via a redirect to api.frankfurter.dev, so we call the
// current URL directly and avoid depending on the redirect.
const FRANKFURTER_URL = 'https://api.frankfurter.dev/v1/latest?from=USD&to=EUR,GBP';

interface FrankfurterResponse {
  base?: string;
  rates?: Record<string, number>;
}

function buildFallbackFx(): FxRates {
  return {
    base: 'USD',
    rates: { ...FALLBACK_RATES },
    fetchedAt: null,
    live: false,
  };
}

/**
 * Fetch live FX rates from the Frankfurter API and merge them over the
 * fallback set. Any currency Frankfurter does not return keeps its fallback
 * value, so conversion always works — online or off.
 */
export async function fetchFxRates(): Promise<FxRates> {
  const fallback = buildFallbackFx();
  const outcome = await safeJsonFetch<FrankfurterResponse>(
    FRANKFURTER_URL,
    { base: 'USD', rates: {} },
    {
      timeoutMs: 6000,
      validate: (d): d is FrankfurterResponse =>
        !!d && typeof (d as FrankfurterResponse).rates === 'object',
    },
  );

  if (!outcome.live || !outcome.data.rates) {
    return fallback;
  }

  const merged: Record<CurrencyCode, number> = { ...FALLBACK_RATES };
  for (const code of ['EUR', 'GBP'] as CurrencyCode[]) {
    const value = outcome.data.rates[code];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      merged[code] = value;
    }
  }
  return {
    base: 'USD',
    rates: merged,
    fetchedAt: Date.now(),
    live: true,
  };
}

/**
 * Convert a USD amount into the target currency using the supplied rates.
 * If the active rate set is missing or holds an invalid value for a currency
 * (e.g. Frankfurter is unreachable, or it does not publish UZS at all), we
 * transparently fall back to the cached reference rate so conversion always
 * works — online or offline.
 */
export function convertFromUsd(
  amountUsd: number,
  currency: CurrencyCode,
  rates: FxRates,
): number {
  const active = rates?.rates?.[currency];
  const rate =
    Number.isFinite(active) && (active as number) > 0
      ? (active as number)
      : FALLBACK_RATES[currency];
  if (!Number.isFinite(rate) || rate <= 0) return amountUsd;
  return amountUsd * rate;
}

/** Convert a USD range (min/max) into the target currency. */
export function convertRangeFromUsd(
  range: { min: number; max: number },
  currency: CurrencyCode,
  rates: FxRates,
): { min: number; max: number } {
  return {
    min: convertFromUsd(range.min, currency, rates),
    max: convertFromUsd(range.max, currency, rates),
  };
}

/** Format a numeric amount with the currency symbol and correct decimals. */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency];
  if (!Number.isFinite(amount)) return `—`;
  const rounded = amount.toFixed(meta.decimals);
  // Group thousands for large values (e.g. UZS).
  const parts = rounded.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const num = parts.join('.');
  if (currency === 'UZS') return `${num} ${meta.symbol}`;
  return `${meta.symbol}${num}`;
}

/** A short label describing which rate source is active. */
export function fxSourceLabel(rates: FxRates): string {
  return rates.live ? 'Live FX' : 'Offline FX';
}

/**
 * Format a numeric min/max range with the currency symbol placed once for
 * suffix-symbol currencies (e.g. UZS) and per-value for prefix symbols
 * (e.g. "$12.00–$15.00" vs "153,000–191,250 soʻm").
 */
export function formatRange(
  min: number,
  max: number,
  currency: CurrencyCode,
): string {
  const meta = CURRENCIES[currency];
  const lo = formatCurrency(min, currency);
  const hi = formatCurrency(max, currency);
  if (currency === 'UZS') {
    const loNum = lo.replace(/\s*soʻm$/, '');
    const hiNum = hi.replace(/\s*soʻm$/, '');
    return `${loNum}–${hiNum} ${meta.symbol}`;
  }
  return `${lo}–${hi}`;
}
