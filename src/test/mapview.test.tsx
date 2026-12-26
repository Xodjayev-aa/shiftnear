import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import MapView from '../components/MapView';
import { SEED_JOBS } from '../data/seedJobs';
import { distanceSort } from '../lib/geo';
import { DEMO_LOCATIONS } from '../data/demoLocations';
import { discoverNearbyVenues } from '../lib/overpass';
import { fetchArbeitnowFeed } from '../lib/arbeitnow';
import { geocodeCity } from '../lib/nominatim';

beforeEach(() => vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline'))));
afterEach(() => vi.unstubAllGlobals());

describe('MapView (real Leaflet integration)', () => {
  it('mounts a Leaflet map with one color-coded pin per listing', () => {
    const center = DEMO_LOCATIONS[0].center;
    const entries = distanceSort(SEED_JOBS, center);
    const { container } = render(
      <div style={{ height: 600, width: 800 }}>
        <MapView
          center={center}
          zoom={13}
          entries={entries}
          userLocation={{ lat: 41.312, lng: 69.28 }}
          selectedId={entries[0].job.id}
          onSelect={() => {}}
          onReviewContract={() => {}}
        />
      </div>,
    );

    expect(container.querySelector('.leaflet-container')).toBeTruthy();
    expect(container.querySelector('.leaflet-map-pane')).toBeTruthy();
    // 24 category pins + 1 "you are here" marker.
    expect(container.querySelectorAll('.shiftnear-pin')).toHaveLength(SEED_JOBS.length + 1);
    // Category legend is rendered over the map.
    expect(container.textContent).toContain('Dashed ring = Approx. pay');
  });
});

describe('API integrations degrade silently when the network is down', () => {
  it('Nominatim returns no results instead of throwing', async () => {
    await expect(geocodeCity('Tashkent')).resolves.toEqual([]);
  });

  it('Overpass discovery returns no venues instead of throwing', async () => {
    await expect(discoverNearbyVenues(DEMO_LOCATIONS[0].center)).resolves.toEqual([]);
  });

  it('Arbeitnow feed returns no jobs instead of throwing', async () => {
    await expect(fetchArbeitnowFeed(DEMO_LOCATIONS[0].center)).resolves.toEqual([]);
  });

  it('an empty query short-circuits without hitting the network', async () => {
    await expect(geocodeCity('   ')).resolves.toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
