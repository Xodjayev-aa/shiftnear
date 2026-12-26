import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { CurrencyCode, FxRates, GeoPoint, JobListing } from '../types';
import type { ThemeMode } from '../lib/theme';
import type { JobWithDistance } from '../lib/geo';
import { makeMarkerIcon } from '../lib/markers';
import { CATEGORIES } from '../lib/categories';
import { getWageDisplay } from '../lib/wages';
import { formatDistance } from '../lib/geo';

interface MapViewProps {
  center: GeoPoint;
  zoom: number;
  entries: JobWithDistance[];
  userLocation: GeoPoint | null;
  selectedId: string | null;
  currency: CurrencyCode;
  rates: FxRates;
  theme: ThemeMode;
  onSelect: (job: JobListing) => void;
  onReviewContract: (job: JobListing) => void;
}

// Both basemaps render OpenStreetMap data; CARTO's dark tiles keep the map
// readable in night mode instead of blasting a light raster at the user.
const TILES: Record<ThemeMode, { url: string; attribution: string }> = {
  light: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

/** Pan the map when the active reference location changes. */
function FlyTo({ center, zoom }: { center: GeoPoint; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([center.lat, center.lng], zoom, { duration: 0.7 });
  }, [center.lat, center.lng, zoom, map]);
  return null;
}

/** Keep the selected listing in view when picked from the list. */
function PanToSelected({ entries, selectedId }: { entries: JobWithDistance[]; selectedId: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId) return;
    const hit = entries.find((e) => e.job.id === selectedId);
    if (!hit) return;
    const ll: [number, number] = [hit.job.location.lat, hit.job.location.lng];
    // If the pin is off-screen, nudge the view; otherwise leave it alone.
    if (!map.getBounds().contains(ll)) map.panTo(ll, { animate: true });
  }, [selectedId, entries, map]);
  return null;
}

export default function MapView({
  center,
  zoom,
  entries,
  userLocation,
  selectedId,
  currency,
  rates,
  theme,
  onSelect,
  onReviewContract,
}: MapViewProps) {
  const tiles = TILES[theme];
  const dark = theme === 'dark';

  return (
    <div className={`relative h-full w-full ${dark ? 'leaflet-dark' : ''}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        {/* Only the raster swaps on a theme change — remounting MapContainer
            would discard the position the user just panned to. */}
        <TileLayer key={theme} url={tiles.url} attribution={tiles.attribution} />
        <FlyTo center={center} zoom={zoom} />
        <PanToSelected entries={entries} selectedId={selectedId} />

        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={makeMarkerIcon('tutoring_campus', { selected: true, me: true })}
          >
            <Popup>
              <span className="text-xs font-bold">You are here</span>
            </Popup>
          </Marker>
        )}

        {entries.map((e) => {
          // Popups must respect the active currency — previously they showed
          // raw USD regardless of the switcher, which contradicted the card.
          const wage = getWageDisplay(e.job, currency, rates);
          return (
            <Marker
              key={e.job.id}
              position={[e.job.location.lat, e.job.location.lng]}
              icon={makeMarkerIcon(e.job.category, {
                selected: selectedId === e.job.id,
                approx: e.job.wageConfidence === 'approx',
              })}
              eventHandlers={{ click: () => onSelect(e.job) }}
            >
              <Popup>
                <div className="min-w-[190px]">
                  <p className="text-[13px] font-extrabold text-ink">{e.job.businessName}</p>
                  <p className="text-[11px] font-semibold text-ink3">{e.job.role}</p>
                  <p className="mt-1 text-[11px] font-medium text-ink3 tabular">
                    {formatDistance(e.distanceKm).kmText} ·{' '}
                    {formatDistance(e.distanceKm).walkText || '—'}
                  </p>
                  <p
                    className={`mt-1.5 inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-extrabold tabular ${
                      wage.confidence === 'verified'
                        ? 'bg-oksoft text-okink'
                        : 'bg-warnsoft text-warnink'
                    }`}
                  >
                    {wage.label} · {wage.badge}
                  </p>
                  <button
                    type="button"
                    onClick={() => onReviewContract(e.job)}
                    className="mt-2 w-full rounded-lg bg-solid px-2 py-1.5 text-[11px] font-bold text-onsolid"
                  >
                    Review Shift &amp; Contract
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Category legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl bg-surface/95 p-2.5 text-[11px] shadow-card ring-1 ring-line backdrop-blur">
        <p className="section-label mb-1">Categories</p>
        <ul className="space-y-0.5">
          {Object.values(CATEGORIES).map((c) => (
            <li key={c.id} className="flex items-center gap-1.5 font-semibold text-ink2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
              {c.label}
            </li>
          ))}
          <li className="mt-1 flex items-center gap-1.5 font-semibold text-warnink">
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-amber-400" />
            Approx. pay
          </li>
          <li className="flex items-center gap-1.5 font-semibold text-ink3">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700 ring-2 ring-white dark:bg-slate-200" />
            Your pin
          </li>
        </ul>
      </div>

      {/* Map density readout */}
      <div className="pointer-events-none absolute right-3 top-3 z-[400] rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-bold text-ink2 shadow-card ring-1 ring-line backdrop-blur tabular">
        {entries.length} pins
      </div>
    </div>
  );
}
