import { useEffect, useState } from 'react';
import { FALLBACK_RATES, fetchFxRates } from '../lib/currency';
import type { FxRates } from '../types';

function initialRates(): FxRates {
  return {
    base: 'USD',
    rates: { ...FALLBACK_RATES },
    fetchedAt: null,
    live: false,
  };
}

/**
 * Loads live FX rates on mount and falls back to cached static rates if the
 * network is unavailable. The returned object is always usable for conversion.
 */
export function useFxRates() {
  const [rates, setRates] = useState<FxRates>(initialRates);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchFxRates()
      .then((r) => {
        if (active) setRates(r);
      })
      .catch(() => {
        if (active) setRates(initialRates());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { rates, loading };
}
