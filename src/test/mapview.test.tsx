import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import MapView from '../components/MapView';
import { SEED_JOBS } from '../data/seedJobs';
import { distanceSort } from '../lib/geo';
import { DEMO_LOCATIONS } from '../data/demoLocations';
import { discoverNearbyVenues } from '../lib/overpass';
import { fetchArbeitnowFeed } from '../lib/arbeitnow';
import { geocodeCity } from '../lib/nominatim';
import { FALLBACK_RATES } from '../lib/currency';
import type { FxRates } from '../types';

const rates: FxRates = { base: 'USD', rates: { ...FALLBACK_RATES }, fetchedAt: null, live: false };
const center = DEMO_LOCATIONS[0].center;
const entries = distanceSort(SEED_JOBS, center);

beforeEach(() => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline'))));
afterEach(() => vi.unstubAllGlobals());

const renderMap = (override: Partial<React.ComponentProps<typeof MapView>> = {}) =>
  render(
    <div style={{ height: 600, width: 800 }}>
      <MapView
        center={center}
        zoom={13}
        entries={entries}
        userLocation={{ lat: 41.312, lng: 69.28 }}
        selectedId={entries[0].job.id}
        currency="USD"
        rates={rates}
        theme="light"
        onSelect={() => {}}
        onReviewContract={() => {}}
        {...override}
      />
    </div>,
  );

describe('MapView (real Leaflet integration)', () => {
  it('mounts a Leaflet map with one pin per listing plus the user marker', () => {
    const { container } = renderMap();

    expect(container.querySelector('.leaflet-container')).toBeTruthy();
    expect(container.querySelector('.leaflet-map-pane')).toBeTruthy();
    // 24 category pins + 1 "you are here" marker.
    expect(container.querySelectorAll('.shiftnear-pin')).toHaveLength(SEED_JOBS.length + 1);
    expect(container.textContent).toContain('Approx. pay');
  });

  it('changes theme without remounting the map, so pan/zoom survive', () => {
    const { rerender, container } = renderMap({ theme: 'light' });
    const first = container.querySelector('.leaflet-container');
    expect(first).toBeTruthy();
    expect(first).not.toHaveClass('leaflet-dark');

    rerender(
      <div style={{ height: 600, width: 800 }}>
        <MapView
          center={center}
          zoom={13}
          entries={entries}
          userLocation={null}
          selectedId={null}
          currency="USD"
          rates={rates}
          theme="dark"
          onSelect={() => {}}
          onReviewContract={() => {}}
        />
      </div>,
    );

    // The theme class lands on our wrapper; the Leaflet map instance is intact.
    expect(container.querySelector('.leaflet-dark')).toBeTruthy();
    expect(container.querySelector('.leaflet-container')).toBe(first);
    expect(container.querySelectorAll('.shiftnear-pin').length).toBeGreaterThan(0);
  });

  it('swaps to a dark basemap in night mode and back in day mode', () => {
    const { rerender, container } = renderMap({ theme: 'dark' });
    expect(container.querySelector('.leaflet-dark')).toBeTruthy();

    rerender(
      <div style={{ height: 600, width: 800 }}>
        <MapView
          center={center}
          zoom={13}
          entries={entries}
          userLocation={null}
          selectedId={null}
          currency="USD"
          rates={rates}
          theme="light"
          onSelect={() => {}}
          onReviewContract={() => {}}
        />
      </div>,
    );
    expect(document.querySelector('.leaflet-dark')).toBeNull();
  });
});

describe('API integrations degrade silently when the network is down', () => {
  it('Nominatim returns no results instead of throwing', async () => {
    await expect(geocodeCity('Tashkent')).resolves.toEqual([]);
  });

  it('Overpass discovery returns no venues instead of throwing', async () => {
    await expect(discoverNearbyVenues(center)).resolves.toEqual([]);
  });

  it('Arbeitnow feed returns no jobs instead of throwing', async () => {
    await expect(fetchArbeitnowFeed(center)).resolves.toEqual([]);
  });

  it('an empty query short-circuits without hitting the network', async () => {
    await expect(geocodeCity('   ')).resolves.toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
