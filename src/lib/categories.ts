import type { JobCategory } from '../types';

export interface CategoryMeta {
  id: JobCategory;
  label: string;
  short: string;
  /** Hex color used for map pins and legend. */
  color: string;
  /** Tailwind classes for chips/pills. */
  chip: string;
}

export const CATEGORIES: Record<JobCategory, CategoryMeta> = {
  cafe_restaurant: {
    id: 'cafe_restaurant',
    label: 'Café / Restaurant',
    short: 'Café',
    color: '#059669',
    chip: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  },
  retail_shop: {
    id: 'retail_shop',
    label: 'Retail / Shop',
    short: 'Retail',
    color: '#0ea5e9',
    chip: 'bg-sky-100 text-sky-800 ring-sky-200',
  },
  tutoring_campus: {
    id: 'tutoring_campus',
    label: 'Tutoring / Campus',
    short: 'Campus',
    color: '#8b5cf6',
    chip: 'bg-violet-100 text-violet-800 ring-violet-200',
  },
  delivery_warehouse: {
    id: 'delivery_warehouse',
    label: 'Delivery / Warehouse',
    short: 'Delivery',
    color: '#f97316',
    chip: 'bg-orange-100 text-orange-800 ring-orange-200',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES);
