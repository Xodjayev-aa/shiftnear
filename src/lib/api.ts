/**
 * Generic, resilient fetch helpers. These power every external integration
 * (Nominatim, Overpass, Frankfurter, Arbeitnow) and make "silent offline
 * fallback" testable and uniform.
 */

export interface FetchOutcome<T> {
  data: T;
  /** True when the network call succeeded and returned usable data. */
  live: boolean;
  /** Error captured when the live call failed (null on success). */
  error: Error | null;
}

const DEFAULT_TIMEOUT_MS = 7000;

/**
 * fetch() with an abort timeout. Rejects on timeout or network failure so
 * callers can fall back cleanly.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch JSON with a graceful fallback. When the network call fails (timeout,
 * non-2xx, malformed body, or offline), the provided fallback is returned with
 * `live: false`. On success, the parsed body is returned with `live: true`.
 *
 * The `validate` predicate lets callers reject partial/empty payloads as
 * "not live" so an empty 200 response still triggers the offline dataset.
 */
export async function safeJsonFetch<T>(
  url: string,
  fallback: T,
  options: {
    timeoutMs?: number;
    init?: RequestInit;
    validate?: (data: unknown) => data is T;
  } = {},
): Promise<FetchOutcome<T>> {
  try {
    const res = await fetchWithTimeout(url, options.init, options.timeoutMs);
    if (!res.ok) {
      return { data: fallback, live: false, error: new Error(`HTTP ${res.status}`) };
    }
    const json = (await res.json()) as unknown;
    if (options.validate && !options.validate(json)) {
      return { data: fallback, live: false, error: new Error('validation failed') };
    }
    return { data: json as T, live: true, error: null };
  } catch (err) {
    return {
      data: fallback,
      live: false,
      error: err instanceof Error ? err : new Error('unknown fetch error'),
    };
  }
}
