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
 * Fallback rates used for anything the network cannot supply. These are static
 * reference values captured on 2026-12-26 from the same two feeds listed below,
 * so an offline visitor sees numbers that are close to current rather than
 * years stale. The live fetch overrides them per currency.
 */
export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.9346,
  GBP: 0.7819,
  UZS: 12066,
};

/** Date the fallback values above were captured (shown for transparency). */
export const FALLBACK_AS_OF = '2026-12-26';

// Canonical Frankfurter endpoint. The historical `api.frankfurter.app/latest`
// host now answers via a redirect to api.frankfurter.dev, so we call the
// current URL directly and avoid depending on the redirect. Frankfurter mirrors
// the ECB reference feed, which is authoritative for EUR and GBP — but it does
// not publish the Uzbekistani Som.
const FRANKFURTER_URL = 'https://api.frankfurter.dev/v1/latest?from=USD&to=EUR,GBP';

// The key-free exchangerate-api "open" endpoint is CORS-enabled for browsers
// and does publish UZS, which matters because som-denominated pay is the
// default view for this app's audience. We use it for UZS first, and as a
// backup for EUR/GBP if Frankfurter is unreachable.
const ER_API_URL = 'https://open.er-api.com/v6/latest/USD';

interface FrankfurterResponse {
  base?: string;
  rates?: Record<string, number>;
}

interface ErApiResponse {
  result?: string;
  base_code?: string;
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
 * Fetch live FX rates and merge them over the fallback set.
 *
 * Two feeds are queried in parallel because neither covers everything alone:
 * Frankfurter (ECB reference) is authoritative for EUR/GBP but publishes no UZS,
 * while the open exchangerate-api feed does. Any currency neither feed returns
 * keeps its cached reference value, so conversion always works — online or off
 * — and `liveCodes` records which figures are genuinely current.
 */
export async function fetchFxRates(): Promise<FxRates> {
  const fallback = buildFallbackFx();

  const [frankfurter, erApi] = await Promise.all([
    safeJsonFetch<FrankfurterResponse>(
      FRANKFURTER_URL,
      { base: 'USD', rates: {} },
      {
        timeoutMs: 6000,
        validate: (d): d is FrankfurterResponse =>
          !!d && typeof (d as FrankfurterResponse).rates === 'object',
      },
    ),
    safeJsonFetch<ErApiResponse>(
      ER_API_URL,
      { rates: {} },
      {
        timeoutMs: 6000,
        // The open endpoint reports failure as result: "error" with no rates.
        validate: (d): d is ErApiResponse =>
          !!d &&
          (d as ErApiResponse).result !== 'error' &&
          typeof (d as ErApiResponse).rates === 'object',
      },
    ),
  ]);

  const ecb = (frankfurter.live && frankfurter.data.rates) || {};
  const agg = (erApi.live && erApi.data.rates) || {};

  const positive = (v: unknown): number | null =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;

  const merged: Record<CurrencyCode, number> = { ...FALLBACK_RATES };
  const liveCodes: CurrencyCode[] = [];

  for (const code of ['EUR', 'GBP'] as CurrencyCode[]) {
    // Prefer the central-bank reference rate, then the commercial aggregator.
    const value = positive(ecb[code]) ?? positive(agg[code]);
    if (value !== null) {
      merged[code] = value;
      liveCodes.push(code);
    }
  }

  const uzs = positive(agg.UZS);
  if (uzs !== null) {
    merged.UZS = uzs;
    liveCodes.push('UZS');
  }

  // Nothing usable from either feed — stay on the cached reference set.
  if (liveCodes.length === 0) {
    return fallback;
  }
  return {
    base: 'USD',
    rates: merged,
    fetchedAt: Date.now(),
    live: true,
    liveCodes,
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
 * Longer explanation for tooltips: names the currencies still on cached
 * reference values, so a live-looking badge cannot hide a stale figure.
 */
export function fxSourceDetail(rates: FxRates): string {
  if (!rates.live) {
    return `Network unreachable — using cached reference rates from ${FALLBACK_AS_OF}.`;
  }
  const cached = CURRENCY_ORDER.filter(
    (c) => c !== 'USD' && !(rates.liveCodes ?? []).includes(c),
  );
  const sources = 'Frankfurter (ECB) + exchangerate-api';
  if (cached.length === 0) return `Live rates from ${sources}.`;
  return `Live rates from ${sources}. Cached (${FALLBACK_AS_OF}) for ${cached.join(', ')}.`;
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
