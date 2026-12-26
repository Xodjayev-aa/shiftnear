import type { GeoPoint, JobListing } from '../types';

const EARTH_RADIUS_KM = 6371;

/**
 * Haversine great-circle distance between two coordinates, in kilometers.
 * Robust to equal points (returns 0) and out-of-range inputs (NaN -> fallback).
 */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLat = lat2 - lat1;
  const dLng = toRad(b.lng) - toRad(a.lng);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  const dist = EARTH_RADIUS_KM * c;
  return Number.isFinite(dist) ? dist : Infinity;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Average walking speed used for the walking-minutes estimate. */
export const WALKING_SPEED_KMH = 4.8;

/**
 * Estimated walking time in minutes for a given distance in km, at
 * WALKING_SPEED_KMH. Returns null when there is no usable distance — unknown,
 * non-finite, or negative — so a bad input can never render "-12 min walk".
 */
export function walkingMinutes(km: number | null | undefined): number | null {
  if (typeof km !== 'number' || !Number.isFinite(km) || km < 0) return null;
  const mins = (km / WALKING_SPEED_KMH) * 60;
  return Math.round(mins);
}

export interface JobWithDistance {
  job: JobListing;
  distanceKm: number;
  walkingMin: number | null;
}

/**
 * Annotate each job with its distance (km) and walking minutes from a
 * reference point, then sort closest-first. Jobs without a resolvable
 * reference point are excluded from the sorted result.
 */
export function distanceSort(
  jobs: JobListing[],
  reference: GeoPoint | null,
): JobWithDistance[] {
  if (!reference) {
    // No reference: return jobs unsorted (or by id) without distances.
    return jobs.map((job) => ({ job, distanceKm: Infinity, walkingMin: null }));
  }
  return jobs
    .map((job) => {
      const distanceKm = haversineKm(reference, job.location);
      return {
        job,
        distanceKm,
        walkingMin: walkingMinutes(distanceKm),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export interface DistanceParts {
  kmText: string;
  walkText: string;
}

/** Format a distance for display: "1.2 km · ~15 min walk". */
export function formatDistance(distanceKm: number): DistanceParts {
  if (!Number.isFinite(distanceKm)) {
    return { kmText: 'Distance unknown', walkText: '' };
  }
  const kmText = distanceKm < 1
    ? `${Math.round(distanceKm * 1000)} m`
    : `${distanceKm.toFixed(1)} km`;
  const mins = walkingMinutes(distanceKm);
  const walkText = mins === null ? '' : `~${mins} min walk`;
  return { kmText, walkText };
}

/** Maximum filter distance in km; null means "no max". */
export function withinMaxDistance(
  distanceKm: number,
  maxKm: number | null,
): boolean {
  if (maxKm === null) return true;
  if (!Number.isFinite(distanceKm)) return false;
  return distanceKm <= maxKm;
}
