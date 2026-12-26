import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { safeJsonFetch, fetchWithTimeout } from '../lib/api';

const FALLBACK = { hello: 'fallback' };
const validate = (d: unknown): d is { hello: string } =>
  !!d && typeof (d as { hello?: unknown }).hello === 'string';

describe('safeJsonFetch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('returns live data and live:true on a successful response', async () => {
    const res = new Response(JSON.stringify({ hello: 'world' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res));

    const out = await safeJsonFetch('/ok', FALLBACK, { validate });
    expect(out.live).toBe(true);
    expect(out.data).toEqual({ hello: 'world' });
    expect(out.error).toBeNull();
  });

  it('falls back with live:false when fetch rejects (offline)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('network down')),
    );
    const out = await safeJsonFetch('/down', FALLBACK, { validate });
    expect(out.live).toBe(false);
    expect(out.data).toEqual(FALLBACK);
    expect(out.error?.message).toBe('network down');
  });

  it('falls back when the response is not ok', async () => {
    const res = new Response('nope', { status: 500 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res));
    const out = await safeJsonFetch('/500', FALLBACK, { validate });
    expect(out.live).toBe(false);
    expect(out.data).toEqual(FALLBACK);
  });

  it('falls back when the validate predicate rejects the payload', async () => {
    const res = new Response(JSON.stringify({ wrong: 1 }), { status: 200 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res));
    const out = await safeJsonFetch('/bad', FALLBACK, { validate });
    expect(out.live).toBe(false);
    expect(out.data).toEqual(FALLBACK);
  });

  it('falls back when the body is not valid JSON', async () => {
    const res = new Response('not json', { status: 200 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res));
    const out = await safeJsonFetch('/broken', FALLBACK, { validate });
    expect(out.live).toBe(false);
  });
});

describe('fetchWithTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('aborts and rejects when the request exceeds the timeout', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        const signal = init?.signal;
        return new Promise((_resolve, reject) => {
          const t = setTimeout(() => {}, 99999);
          if (signal) {
            signal.addEventListener('abort', () => {
              clearTimeout(t);
              reject(new DOMException('Aborted', 'AbortError'));
            });
          }
        });
      }),
    );
    const promise = fetchWithTimeout('/slow', {}, 1000);
    const assertion = expect(promise).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(1500);
    await assertion;
  });
});
