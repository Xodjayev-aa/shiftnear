import type { DemoLocation } from '../types';

/**
 * One-tap location presets, grouped by region so the picker stays usable at
 * scale.
 *
 * Two kinds of entry:
 *  - **Tashkent districts** — the seeded listings are clustered here, so these
 *    presets demonstrate real closest-first sorting and walking distances.
 *  - **Other cities** — useful for previewing currency conversion and the
 *    live Overpass "discover nearby venues" flow anywhere in the world. The
 *    sample listings do not follow you; discovered venues do.
 */
export const DEMO_LOCATIONS: DemoLocation[] = [
  // ── Uzbekistan ───────────────────────────────────────────────────────────
  { id: 'tashkent-center', label: 'Tashkent · City Center', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.3111, lng: 69.2797 }, zoom: 13 },
  { id: 'chilonzor', label: 'Tashkent · Chilonzor', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.299, lng: 69.2205 }, zoom: 14 },
  { id: 'yunusobod', label: 'Tashkent · Yunusobod', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.3345, lng: 69.2845 }, zoom: 14 },
  { id: 'mirzo-ulugbek', label: 'Tashkent · Mirzo Ulugbek', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.332, lng: 69.335 }, zoom: 14 },
  { id: 'shaykhantaur', label: 'Tashkent · Shaykhantaur', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.3222, lng: 69.2972 }, zoom: 14 },
  { id: 'olmazor', label: 'Tashkent · Olmazor', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.323, lng: 69.244 }, zoom: 14 },
  { id: 'yakkasaroy', label: 'Tashkent · Yakkasaroy', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.294, lng: 69.26 }, zoom: 14 },
  { id: 'sergeli', label: 'Tashkent · Sergeli', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.253, lng: 69.225 }, zoom: 14 },
  { id: 'bektemir', label: 'Tashkent · Bektemir', city: 'Tashkent', region: 'Uzbekistan', center: { lat: 41.2478, lng: 69.3402 }, zoom: 14 },
  { id: 'bukhara', label: 'Bukhara', city: 'Bukhara', region: 'Uzbekistan', center: { lat: 39.7681, lng: 64.456 }, zoom: 13 },
  { id: 'fergana', label: 'Fergana', city: 'Fergana', region: 'Uzbekistan', center: { lat: 40.3864, lng: 71.7864 }, zoom: 13 },
  { id: 'namangan', label: 'Namangan', city: 'Namangan', region: 'Uzbekistan', center: { lat: 40.9983, lng: 71.6726 }, zoom: 13 },
  { id: 'andijan', label: 'Andijan', city: 'Andijan', region: 'Uzbekistan', center: { lat: 40.7821, lng: 72.3442 }, zoom: 13 },
  { id: 'qarshi', label: 'Qarshi', city: 'Qarshi', region: 'Uzbekistan', center: { lat: 38.8606, lng: 65.7847 }, zoom: 13 },
  { id: 'nukus', label: 'Nukus', city: 'Nukus', region: 'Uzbekistan', center: { lat: 42.4531, lng: 59.6103 }, zoom: 13 },

  // ── North America ────────────────────────────────────────────────────────
  { id: 'toronto', label: 'Toronto', city: 'Toronto', region: 'North America', center: { lat: 43.6532, lng: -79.3832 }, zoom: 13 },
  { id: 'nyc', label: 'New York', city: 'New York', region: 'North America', center: { lat: 40.7128, lng: -74.006 }, zoom: 13 },
  { id: 'montreal', label: 'Montreal', city: 'Montreal', region: 'North America', center: { lat: 45.5017, lng: -73.5673 }, zoom: 13 },
  { id: 'vancouver', label: 'Vancouver', city: 'Vancouver', region: 'North America', center: { lat: 49.2827, lng: -123.1207 }, zoom: 13 },
  { id: 'boston', label: 'Boston', city: 'Boston', region: 'North America', center: { lat: 42.3601, lng: -71.0589 }, zoom: 13 },
  { id: 'chicago', label: 'Chicago', city: 'Chicago', region: 'North America', center: { lat: 41.8781, lng: -87.6298 }, zoom: 13 },
  { id: 'los-angeles', label: 'Los Angeles', city: 'Los Angeles', region: 'North America', center: { lat: 34.0522, lng: -118.2437 }, zoom: 13 },
  { id: 'san-francisco', label: 'San Francisco', city: 'San Francisco', region: 'North America', center: { lat: 37.7749, lng: -122.4194 }, zoom: 13 },
  { id: 'seattle', label: 'Seattle', city: 'Seattle', region: 'North America', center: { lat: 47.6062, lng: -122.3321 }, zoom: 13 },
  { id: 'austin', label: 'Austin', city: 'Austin', region: 'North America', center: { lat: 30.2672, lng: -97.7431 }, zoom: 13 },
  { id: 'washington-dc', label: 'Washington, D.C.', city: 'Washington', region: 'North America', center: { lat: 38.9072, lng: -77.0369 }, zoom: 13 },
  { id: 'mexico-city', label: 'Mexico City', city: 'Mexico City', region: 'North America', center: { lat: 19.4326, lng: -99.1332 }, zoom: 13 },

  // ── Europe ───────────────────────────────────────────────────────────────
  { id: 'london', label: 'London', city: 'London', region: 'Europe', center: { lat: 51.5074, lng: -0.1278 }, zoom: 13 },
  { id: 'dublin', label: 'Dublin', city: 'Dublin', region: 'Europe', center: { lat: 53.3498, lng: -6.2603 }, zoom: 13 },
  { id: 'paris', label: 'Paris', city: 'Paris', region: 'Europe', center: { lat: 48.8566, lng: 2.3522 }, zoom: 13 },
  { id: 'berlin', label: 'Berlin', city: 'Berlin', region: 'Europe', center: { lat: 52.52, lng: 13.405 }, zoom: 13 },
  { id: 'madrid', label: 'Madrid', city: 'Madrid', region: 'Europe', center: { lat: 40.4168, lng: -3.7038 }, zoom: 13 },
  { id: 'barcelona', label: 'Barcelona', city: 'Barcelona', region: 'Europe', center: { lat: 41.3874, lng: 2.1686 }, zoom: 13 },
  { id: 'rome', label: 'Rome', city: 'Rome', region: 'Europe', center: { lat: 41.9028, lng: 12.4964 }, zoom: 13 },
  { id: 'amsterdam', label: 'Amsterdam', city: 'Amsterdam', region: 'Europe', center: { lat: 52.3676, lng: 4.9041 }, zoom: 13 },
  { id: 'vienna', label: 'Vienna', city: 'Vienna', region: 'Europe', center: { lat: 48.2082, lng: 16.3738 }, zoom: 13 },
  { id: 'prague', label: 'Prague', city: 'Prague', region: 'Europe', center: { lat: 50.0755, lng: 14.4378 }, zoom: 13 },
  { id: 'warsaw', label: 'Warsaw', city: 'Warsaw', region: 'Europe', center: { lat: 52.2297, lng: 21.0122 }, zoom: 13 },
  { id: 'krakow', label: 'Kraków', city: 'Kraków', region: 'Europe', center: { lat: 50.0647, lng: 19.945 }, zoom: 13 },
  { id: 'lisbon', label: 'Lisbon', city: 'Lisbon', region: 'Europe', center: { lat: 38.7223, lng: -9.1393 }, zoom: 13 },
  { id: 'copenhagen', label: 'Copenhagen', city: 'Copenhagen', region: 'Europe', center: { lat: 55.6761, lng: 12.5683 }, zoom: 13 },
  { id: 'stockholm', label: 'Stockholm', city: 'Stockholm', region: 'Europe', center: { lat: 59.3293, lng: 18.0686 }, zoom: 13 },
  { id: 'oslo', label: 'Oslo', city: 'Oslo', region: 'Europe', center: { lat: 59.9139, lng: 10.7522 }, zoom: 13 },
  { id: 'helsinki', label: 'Helsinki', city: 'Helsinki', region: 'Europe', center: { lat: 60.1699, lng: 24.9384 }, zoom: 13 },
  { id: 'athens', label: 'Athens', city: 'Athens', region: 'Europe', center: { lat: 37.9838, lng: 23.7275 }, zoom: 13 },
  { id: 'budapest', label: 'Budapest', city: 'Budapest', region: 'Europe', center: { lat: 47.4979, lng: 19.0402 }, zoom: 13 },

  // ── Middle East ──────────────────────────────────────────────────────────
  { id: 'istanbul', label: 'Istanbul', city: 'Istanbul', region: 'Middle East', center: { lat: 41.0082, lng: 28.9784 }, zoom: 13 },
  { id: 'dubai', label: 'Dubai', city: 'Dubai', region: 'Middle East', center: { lat: 25.2048, lng: 55.2708 }, zoom: 13 },
  { id: 'doha', label: 'Doha', city: 'Doha', region: 'Middle East', center: { lat: 25.2854, lng: 51.531 }, zoom: 13 },
  { id: 'riyadh', label: 'Riyadh', city: 'Riyadh', region: 'Middle East', center: { lat: 24.7136, lng: 46.6753 }, zoom: 13 },
  { id: 'tel-aviv', label: 'Tel Aviv', city: 'Tel Aviv', region: 'Middle East', center: { lat: 32.0853, lng: 34.7818 }, zoom: 13 },

  // ── Central & South Asia ─────────────────────────────────────────────────
  { id: 'almaty', label: 'Almaty', city: 'Almaty', region: 'Central & South Asia', center: { lat: 43.222, lng: 76.8512 }, zoom: 13 },
  { id: 'bishkek', label: 'Bishkek', city: 'Bishkek', region: 'Central & South Asia', center: { lat: 42.8746, lng: 74.5698 }, zoom: 13 },
  { id: 'dushanbe', label: 'Dushanbe', city: 'Dushanbe', region: 'Central & South Asia', center: { lat: 38.5598, lng: 68.787 }, zoom: 13 },
  { id: 'delhi', label: 'Delhi', city: 'Delhi', region: 'Central & South Asia', center: { lat: 28.6139, lng: 77.209 }, zoom: 13 },
  { id: 'mumbai', label: 'Mumbai', city: 'Mumbai', region: 'Central & South Asia', center: { lat: 19.076, lng: 72.8777 }, zoom: 13 },
  { id: 'bangalore', label: 'Bengaluru', city: 'Bengaluru', region: 'Central & South Asia', center: { lat: 12.9716, lng: 77.5946 }, zoom: 13 },
  { id: 'kolkata', label: 'Kolkata', city: 'Kolkata', region: 'Central & South Asia', center: { lat: 22.5726, lng: 88.3639 }, zoom: 13 },
  { id: 'karachi', label: 'Karachi', city: 'Karachi', region: 'Central & South Asia', center: { lat: 24.8607, lng: 67.0011 }, zoom: 13 },
  { id: 'dhaka', label: 'Dhaka', city: 'Dhaka', region: 'Central & South Asia', center: { lat: 23.8103, lng: 90.4125 }, zoom: 13 },

  // ── East & Southeast Asia ────────────────────────────────────────────────
  { id: 'tokyo', label: 'Tokyo', city: 'Tokyo', region: 'East Asia', center: { lat: 35.6762, lng: 139.6503 }, zoom: 13 },
  { id: 'seoul', label: 'Seoul', city: 'Seoul', region: 'East Asia', center: { lat: 37.5665, lng: 126.978 }, zoom: 13 },
  { id: 'singapore', label: 'Singapore', city: 'Singapore', region: 'East Asia', center: { lat: 1.3521, lng: 103.8198 }, zoom: 13 },
  { id: 'bangkok', label: 'Bangkok', city: 'Bangkok', region: 'East Asia', center: { lat: 13.7563, lng: 100.5018 }, zoom: 13 },
  { id: 'kualalumpur', label: 'Kuala Lumpur', city: 'Kuala Lumpur', region: 'East Asia', center: { lat: 3.139, lng: 101.6869 }, zoom: 13 },
  { id: 'jakarta', label: 'Jakarta', city: 'Jakarta', region: 'East Asia', center: { lat: -6.2088, lng: 106.8456 }, zoom: 13 },
  { id: 'manila', label: 'Manila', city: 'Manila', region: 'East Asia', center: { lat: 14.5995, lng: 120.9842 }, zoom: 13 },

  // ── Latin America ────────────────────────────────────────────────────────
  { id: 'saopaulo', label: 'São Paulo', city: 'São Paulo', region: 'Latin America', center: { lat: -23.5505, lng: -46.6333 }, zoom: 13 },
  { id: 'buenos-aires', label: 'Buenos Aires', city: 'Buenos Aires', region: 'Latin America', center: { lat: -34.6037, lng: -58.3816 }, zoom: 13 },
  { id: 'santiago', label: 'Santiago', city: 'Santiago', region: 'Latin America', center: { lat: -33.4489, lng: -70.6693 }, zoom: 13 },
  { id: 'bogota', label: 'Bogotá', city: 'Bogotá', region: 'Latin America', center: { lat: 4.711, lng: -74.0721 }, zoom: 13 },
  { id: 'lima', label: 'Lima', city: 'Lima', region: 'Latin America', center: { lat: -12.0464, lng: -77.0428 }, zoom: 13 },

  // ── Africa ───────────────────────────────────────────────────────────────
  { id: 'cairo', label: 'Cairo', city: 'Cairo', region: 'Africa', center: { lat: 30.0444, lng: 31.2357 }, zoom: 13 },
  { id: 'casablanca', label: 'Casablanca', city: 'Casablanca', region: 'Africa', center: { lat: 33.5731, lng: -7.5898 }, zoom: 13 },
  { id: 'lagos', label: 'Lagos', city: 'Lagos', region: 'Africa', center: { lat: 6.5244, lng: 3.3792 }, zoom: 13 },
  { id: 'accra', label: 'Accra', city: 'Accra', region: 'Africa', center: { lat: 5.6037, lng: -0.187 }, zoom: 13 },
  { id: 'nairobi', label: 'Nairobi', city: 'Nairobi', region: 'Africa', center: { lat: -1.2921, lng: 36.8219 }, zoom: 13 },
  { id: 'addis', label: 'Addis Ababa', city: 'Addis Ababa', region: 'Africa', center: { lat: 9.0222, lng: 38.7468 }, zoom: 13 },
  { id: 'johannesburg', label: 'Johannesburg', city: 'Johannesburg', region: 'Africa', center: { lat: -26.2041, lng: 28.0473 }, zoom: 13 },

  // ── Oceania ──────────────────────────────────────────────────────────────
  { id: 'sydney', label: 'Sydney', city: 'Sydney', region: 'Oceania', center: { lat: -33.8688, lng: 151.2093 }, zoom: 13 },
  { id: 'melbourne', label: 'Melbourne', city: 'Melbourne', region: 'Oceania', center: { lat: -37.8136, lng: 144.9631 }, zoom: 13 },
  { id: 'auckland', label: 'Auckland', city: 'Auckland', region: 'Oceania', center: { lat: -36.8485, lng: 174.7633 }, zoom: 13 },
];

/** Region names in display order. */
export const DEMO_REGIONS: string[] = Array.from(
  new Set(DEMO_LOCATIONS.map((d) => d.region ?? 'Other')),
);

/** Locations for one region. */
export function locationsInRegion(region: string): DemoLocation[] {
  return DEMO_LOCATIONS.filter((d) => (d.region ?? 'Other') === region);
}

/**
 * Locations where the seeded sample listings actually cluster. Used to tell
 * the user when a preset will show sample data versus live discovery only.
 */
export const SEEDED_REGION = 'Uzbekistan';
