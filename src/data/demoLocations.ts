import type { DemoLocation } from '../types';

/**
 * One-tap location presets. The first cluster (Tashkent neighborhoods) keeps
 * the seeded listings "close", while the international presets let students
 * preview currency switching and Overpass discovery anywhere.
 */
export const DEMO_LOCATIONS: DemoLocation[] = [
  { id: 'tashkent-center', label: 'Tashkent · City Center', city: 'Tashkent', center: { lat: 41.3111, lng: 69.2797 }, zoom: 13 },
  { id: 'chilonzor', label: 'Tashkent · Chilonzor', city: 'Tashkent', center: { lat: 41.299, lng: 69.2205 }, zoom: 14 },
  { id: 'yunusobod', label: 'Tashkent · Yunusobod', city: 'Tashkent', center: { lat: 41.3345, lng: 69.2845 }, zoom: 14 },
  { id: 'samarkand', label: 'Samarkand (demo)', city: 'Samarkand', center: { lat: 39.6542, lng: 66.9597 }, zoom: 13 },
  { id: 'nyc', label: 'New York (demo)', city: 'New York', center: { lat: 40.7128, lng: -74.006 }, zoom: 13 },
  { id: 'london', label: 'London (demo)', city: 'London', center: { lat: 51.5074, lng: -0.1278 }, zoom: 13 },
];
