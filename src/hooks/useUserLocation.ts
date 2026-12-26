import { useCallback, useState } from 'react';
import type { GeoPoint } from '../types';

export type LocateStatus = 'idle' | 'locating' | 'success' | 'error';

/**
 * Wraps navigator.geolocation with a clean status + error surface so the
 * "Use My Location" button can show progress and fall back gracefully when
 * the user denies permission or geolocation is unavailable.
 */
export function useUserLocation() {
  const [position, setPosition] = useState<GeoPoint | null>(null);
  const [status, setStatus] = useState<LocateStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setError('Geolocation is not available in this browser.');
      return;
    }
    setStatus('locating');
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus('success');
      },
      (err) => {
        setStatus('error');
        setError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Try a demo location instead.'
            : 'Could not get your location. Try a demo location instead.',
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  const clear = useCallback(() => {
    setPosition(null);
    setStatus('idle');
    setError(null);
  }, []);

  return { position, status, error, locate, clear };
}
