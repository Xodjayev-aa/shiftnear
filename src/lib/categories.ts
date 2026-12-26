import type { JobCategory } from '../types';

export interface CategoryMeta {
  id: JobCategory;
  label: string;
  short: string;
  /** Hex color used for map pins and the legend swatch. */
  color: string;
  /** Classes for an *active* category chip (theme-aware). */
  chipOn: string;
  /** Classes for the category tag inside a card. */
  chipSoft: string;
}

export const CATEGORIES: Record<JobCategory, CategoryMeta> = {
  cafe_restaurant: {
    id: 'cafe_restaurant',
    label: 'Café / Restaurant',
    short: 'Café',
    color: '#059669',
    chipOn: 'bg-emerald-600 text-white ring-emerald-700 dark:bg-emerald-500 dark:text-emerald-950 dark:ring-emerald-400',
    chipSoft: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
  },
  retail_shop: {
    id: 'retail_shop',
    label: 'Retail / Shop',
    short: 'Retail',
    color: '#0284c7',
    chipOn: 'bg-sky-600 text-white ring-sky-700 dark:bg-sky-500 dark:text-sky-950 dark:ring-sky-400',
    chipSoft: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/25',
  },
  tutoring_campus: {
    id: 'tutoring_campus',
    label: 'Tutoring / Campus',
    short: 'Campus',
    color: '#7c3aed',
    chipOn: 'bg-violet-600 text-white ring-violet-700 dark:bg-violet-500 dark:text-violet-950 dark:ring-violet-400',
    chipSoft: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/25',
  },
  delivery_warehouse: {
    id: 'delivery_warehouse',
    label: 'Delivery / Warehouse',
    short: 'Delivery',
    color: '#ea580c',
    chipOn: 'bg-orange-600 text-white ring-orange-700 dark:bg-orange-500 dark:text-orange-950 dark:ring-orange-400',
    chipSoft: 'bg-orange-50 text-orange-800 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/25',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES);
