// Core domain types for ShiftNear

export type JobCategory =
  | 'cafe_restaurant'
  | 'retail_shop'
  | 'tutoring_campus'
  | 'delivery_warehouse';

export type WageType = 'hourly' | 'per_shift';

export type WageConfidence = 'verified' | 'approx';

export type CurrencyCode = 'USD' | 'UZS' | 'EUR' | 'GBP';

export type PaymentFrequency = 'daily' | 'weekly' | 'monthly';

export interface ShiftSlot {
  /** Human-readable schedule label, e.g. "Mon/Wed/Fri 16:00–21:00" */
  label: string;
  /** Weekday tags for filtering */
  weekdays?: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>;
  /** True if evening hours (used by "evening shifts" filter) */
  evening?: boolean;
  /** True if weekend hours (used by "weekend shifts" filter) */
  weekend?: boolean;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface JobListing {
  id: string;
  businessName: string;
  category: JobCategory;
  role: string;
  description?: string;
  location: GeoPoint;
  /** Human-readable address / neighborhood */
  address: string;
  /** Pay amount expressed in the base currency (USD) */
  baseWageAmount: number;
  wageType: WageType;
  wageConfidence: WageConfidence;
  /** Lower/upper bounds (USD) for approx ranges, e.g. {min:12,max:15} */
  approxRangeUsd?: { min: number; max: number };
  availableShifts: ShiftSlot[];
  phone?: string;
  email?: string;
  paymentFrequency: PaymentFrequency;
  /** Trial-shift policy shown in the contract */
  trialShiftPolicy: string;
  /** Whether no prior experience is required */
  noExperienceRequired: boolean;
  /** Source of the listing */
  source: 'seed' | 'overpass' | 'business_post' | 'arbeitnow' | 'demo';
  /** Whether the venue was auto-discovered and lacks verified contact info */
  isOpenVenue?: boolean;
  /** External/branding URL if available */
  url?: string;
}

export interface DemoLocation {
  id: string;
  label: string;
  city: string;
  /** Grouping label used by the demo-location picker. */
  region?: string;
  center: GeoPoint;
  zoom: number;
}

export type DataSourceState = 'live' | 'partial' | 'offline';

export interface FxRates {
  /** Rates expressed as "1 USD = X currency" */
  base: 'USD';
  rates: Record<CurrencyCode, number>;
  fetchedAt: number | null;
  /** True when values came from the network, false when cached/fallback */
  live: boolean;
  /**
   * Currencies whose rate came from the network this session. A partial
   * refresh is possible (e.g. UZS live while EUR/GBP are still cached), so the
   * UI can be honest about which figures are actually current.
   */
  liveCodes?: CurrencyCode[];
}

export interface ContactTemplate {
  subject: string;
  body: string;
}
