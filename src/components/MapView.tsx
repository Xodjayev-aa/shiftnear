import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { GeoPoint, JobListing } from '../types';
import type { JobWithDistance } from '../lib/geo';
import { makeMarkerIcon } from '../lib/markers';
import { CATEGORIES } from '../lib/categories';
import { formatDistance } from '../lib/geo';

interface MapViewProps {
  center: GeoPoint;
  zoom: number;
  entries: JobWithDistance[];
  userLocation: GeoPoint | null;
  selectedId: string | null;
  onSelect: (job: JobListing) => void;
  onReviewContract: (job: JobListing) => void;
}

/** Recenter the map when the active location changes. */
function FlyTo({ center, zoom }: { center: GeoPoint; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([center.lat, center.lng], zoom, { duration: 0.8 });
  }, [center.lat, center.lng, zoom, map]);
  return null;
}

/** Fit all pins in view when the discovered set changes significantly. */
function FitToPins({ entries, selectedId }: { entries: JobWithDistance[]; selectedId: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId || entries.length === 0) return;
    const hit = entries.find((e) => e.job.id === selectedId);
    if (!hit) return;
    map.panTo([hit.job.location.lat, hit.job.location.lng], { animate: true });
  }, [selectedId, entries, map]);
  return null;
}

export default function MapView({
  center,
  zoom,
  entries,
  userLocation,
  selectedId,
  onSelect,
  onReviewContract,
}: MapViewProps) {
  const userIcon = makeMarkerIcon('tutoring_campus', { selected: true });

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo center={center} zoom={zoom} />
        <FitToPins entries={entries} selectedId={selectedId} />

        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>
              <span className="text-xs font-bold">You are here</span>
            </Popup>
          </Marker>
        )}

        {entries.map((e) => (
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
                <p className="text-[13px] font-extrabold text-slate-900">{e.job.businessName}</p>
                <p className="text-[11px] font-semibold text-slate-600">{e.job.role}</p>
                <p className="mt-1 text-[11px] text-slate-500">{formatDistance(e.distanceKm).kmText}</p>
                <p className="mt-1 text-[11px] font-bold text-slate-800">
                  {e.job.wageConfidence === 'verified'
                    ? `$${e.job.baseWageAmount.toFixed(2)}/hr · Verified`
                    : `~$${e.job.approxRangeUsd?.min ?? e.job.baseWageAmount}–$${
                        e.job.approxRangeUsd?.max ?? e.job.baseWageAmount
                      }/hr · Approx.`}
                </p>
                <button
                  type="button"
                  onClick={() => onReviewContract(e.job)}
                  className="mt-2 w-full rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-bold text-white"
                >
                  Review Shift &amp; Contract
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Category legend overlay */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl bg-white/95 p-2.5 text-[11px] shadow ring-1 ring-slate-200 backdrop-blur">
        <p className="mb-1 font-bold uppercase tracking-wide text-slate-400">Categories</p>
        <ul className="space-y-0.5">
          {Object.values(CATEGORIES).map((c) => (
            <li key={c.id} className="flex items-center gap-1.5 font-semibold text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
              {c.label}
            </li>
          ))}
          <li className="mt-1 flex items-center gap-1.5 font-semibold text-amber-700">
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-amber-400" />
            Dashed ring = Approx. pay
          </li>
        </ul>
      </div>
    </div>
  );
}
