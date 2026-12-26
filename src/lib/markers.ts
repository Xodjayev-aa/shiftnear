import L from 'leaflet';
import type { JobCategory } from '../types';
import { CATEGORIES } from './categories';

/**
 * Build a color-coded Leaflet divIcon for a category. Using divIcons (instead
 * of the default marker images) keeps the bundle asset-free and lets pins
 * reflect category color and the verified/approx state.
 */
export function makeMarkerIcon(
  category: JobCategory,
  opts: { selected?: boolean; approx?: boolean } = {},
): L.DivIcon {
  const color = CATEGORIES[category].color;
  const size = opts.selected ? 30 : 22;
  const ring = opts.selected
    ? `box-shadow:0 0 0 4px rgba(15,23,42,0.35);`
    : `box-shadow:0 1px 3px rgba(0,0,0,0.35);`;
  // Approx venues get a dashed amber ring to signal "benchmark estimate".
  const approxRing = opts.approx
    ? `outline:2px dashed #f59e0b; outline-offset:2px;`
    : '';
  const html = `
    <div style="
      width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      background:${color};transform:rotate(-45deg);
      ${ring}${approxRing};border:2px solid #ffffff;"></div>`;
  return L.divIcon({
    html,
    className: 'shiftnear-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size], // tip of the teardrop
    popupAnchor: [0, -size],
  });
}
