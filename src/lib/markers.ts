import L from 'leaflet';
import type { JobCategory } from '../types';
import { CATEGORIES } from './categories';

interface MarkerOptions {
  selected?: boolean;
  /** Approx-pay venues get a dashed amber ring. */
  approx?: boolean;
  /** The user's own position rather than a job. */
  me?: boolean;
}

/**
 * Build a color-coded Leaflet divIcon. divIcons (rather than the default marker
 * images) keep the bundle free of sprite assets, work offline, and let a pin
 * encode category colour, selection state and pay-confidence at once.
 */
export function makeMarkerIcon(category: JobCategory, opts: MarkerOptions = {}): L.DivIcon {
  const size = opts.selected ? 30 : 22;

  if (opts.me) {
    // Distinct pulsing dot so "you" never reads as another job pin.
    const html = `
      <div style="position:relative;width:${size}px;height:${size}px;">
        <div style="position:absolute;inset:0;border-radius:50%;background:#3b82f6;opacity:.28;animation:sn-pulse 1.9s ease-out infinite;"></div>
        <div style="position:absolute;inset:${(size - 14) / 2}px;border-radius:50%;background:#2563eb;border:2.5px solid #fff;box-shadow:0 1px 6px rgba(37,99,235,.55);"></div>
      </div>
      <style>@keyframes sn-pulse{0%{transform:scale(.55);opacity:.55}70%{transform:scale(1.25);opacity:0}100%{transform:scale(1.25);opacity:0}}</style>`;
    return L.divIcon({
      html,
      className: 'shiftnear-pin',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }

  const color = CATEGORIES[category].color;
  const ring = opts.selected
    ? 'box-shadow:0 0 0 4px rgba(15,23,42,.32), 0 2px 8px rgba(15,23,42,.4);'
    : 'box-shadow:0 1px 4px rgba(15,23,42,.4);';
  const approxRing = opts.approx ? 'outline:2px dashed #f59e0b;outline-offset:2px;' : '';

  const html = `
    <div style="
      width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${color};border:2px solid #fff;
      ${ring}${approxRing}"></div>`;

  return L.divIcon({
    html,
    className: 'shiftnear-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size], // tip of the teardrop
    popupAnchor: [0, -size],
  });
}
