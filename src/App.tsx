import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CurrencyCode, DataSourceState, GeoPoint, JobListing } from './types';
import { SEED_JOBS } from './data/seedJobs';
import { DEMO_LOCATIONS, SEEDED_REGION } from './data/demoLocations';
import { distanceSort, withinMaxDistance, type JobWithDistance } from './lib/geo';
import { useFxRates } from './hooks/useFxRates';
import { useUserLocation } from './hooks/useUserLocation';
import { useTheme } from './hooks/useTheme';
import { discoverNearbyVenues } from './lib/overpass';
import { fetchArbeitnowFeed } from './lib/arbeitnow';
import { loadPostedJobs } from './lib/storage';
import Header from './components/Header';
import DisclaimerBanner from './components/DisclaimerBanner';
import SearchBar from './components/SearchBar';
import FilterBar, { DEFAULT_FILTERS, type Filters } from './components/FilterBar';
import MapView from './components/MapView';
import JobList from './components/JobList';
import ContractModal from './components/ContractModal';
import PostShiftModal from './components/PostShiftModal';
import Footer from './components/Footer';

const DEFAULT_LOCATION = DEMO_LOCATIONS[0];

export default function App() {
  /* ------------------------------------------------------------------ state */
  const [center, setCenter] = useState<GeoPoint>(DEFAULT_LOCATION.center);
  const [zoom, setZoom] = useState(DEFAULT_LOCATION.zoom);
  const [locationLabel, setLocationLabel] = useState(DEFAULT_LOCATION.label);

  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS, categories: new Set() });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [contractJob, setContractJob] = useState<JobListing | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [overpassJobs, setOverpassJobs] = useState<JobListing[]>([]);
  const [discovering, setDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [overpassLive, setOverpassLive] = useState(false);

  const [liveFeed, setLiveFeed] = useState(false);
  const [feedJobs, setFeedJobs] = useState<JobListing[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedLive, setFeedLive] = useState(false);

  const [postedJobs, setPostedJobs] = useState<JobListing[]>([]);

  const { rates } = useFxRates();
  const { theme, preference, choose: chooseTheme } = useTheme();
  const {
    position: userLocation,
    status: locateStatus,
    error: locateError,
    locate,
  } = useUserLocation();

  /* --------------------------------------------------------------- lifecycle */
  useEffect(() => {
    setPostedJobs(loadPostedJobs());
  }, []);

  // Load the optional public feed when toggled on.
  useEffect(() => {
    let active = true;
    if (!liveFeed) {
      setFeedJobs([]);
      setFeedLive(false);
      return;
    }
    setFeedLoading(true);
    fetchArbeitnowFeed(center)
      .then((jobs) => {
        if (!active) return;
        setFeedJobs(jobs);
        setFeedLive(jobs.length > 0);
      })
      .finally(() => {
        if (active) setFeedLoading(false);
      });
    return () => {
      active = false;
    };
  }, [liveFeed, center]);

  /* ------------------------------------------------------------------ derive */
  const allJobs = useMemo(
    () => [...postedJobs, ...overpassJobs, ...feedJobs, ...SEED_JOBS],
    [postedJobs, overpassJobs, feedJobs],
  );

  const sorted: JobWithDistance[] = useMemo(
    () => distanceSort(allJobs, center),
    [allJobs, center],
  );

  const visible = useMemo(
    () =>
      sorted.filter((e) => {
        const { job } = e;
        if (filters.categories.size > 0 && !filters.categories.has(job.category)) return false;
        if (!withinMaxDistance(e.distanceKm, filters.maxDistanceKm)) return false;
        const wageFloor = job.approxRangeUsd?.min ?? job.baseWageAmount;
        if (filters.minWageUsd !== null && wageFloor < filters.minWageUsd) return false;
        if (filters.verifiedOnly && job.wageConfidence !== 'verified') return false;
        if (filters.noExperienceOnly && !job.noExperienceRequired) return false;
        if (filters.eveningOnly && !job.availableShifts.some((s) => s.evening)) return false;
        if (filters.weekendOnly && !job.availableShifts.some((s) => s.weekend)) return false;
        return true;
      }),
    [sorted, filters],
  );

  const dataSource: DataSourceState =
    overpassLive || feedLive ? 'live' : rates.live ? 'partial' : 'offline';

  /* ----------------------------------------------------------------- actions */
  const selectLocation = useCallback((c: GeoPoint, label: string, nextZoom?: number) => {
    setCenter(c);
    setLocationLabel(label);
    setSelectedId(null);
    setZoom(nextZoom ?? 14);
    // Discovered venues belonged to the previous pin.
    setOverpassJobs([]);
    setOverpassLive(false);
  }, []);

  useEffect(() => {
    if (locateStatus === 'success' && userLocation) {
      selectLocation(userLocation, 'My location', 15);
    }
  }, [locateStatus, userLocation, selectLocation]);

  const onDiscoverNearby = useCallback(async () => {
    setDiscovering(true);
    setDiscoverError(null);
    const jobs = await discoverNearbyVenues(center);
    setOverpassJobs(jobs);
    setOverpassLive(jobs.length > 0);
    setDiscovering(false);
    if (jobs.length === 0) {
      setDiscoverError('Live venue search is busy or unreachable — sample listings still work.');
    }
  }, [center]);

  const onSelectJob = useCallback((job: JobListing) => {
    setSelectedId(job.id);
    setMobileSheetOpen(false);
  }, []);

  /* -------------------------------------------------------------------- view */
  const listProps = {
    entries: visible,
    currency,
    rates,
    selectedId,
    onSelect: onSelectJob,
    onReviewContract: setContractJob,
    loading: feedLoading,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="app-chrome">
        <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        fx={rates}
        liveFeed={liveFeed}
        onToggleLiveFeed={setLiveFeed}
        onPostShift={() => setShowPostModal(true)}
        theme={theme}
        themePreference={preference}
        onThemeChange={chooseTheme}
      />

        {/* Persistent, deliberately understated compliance ribbon. */}
        <DisclaimerBanner />
      </div>

      <main className="app-chrome mx-auto w-full max-w-7xl flex-1 px-3 pb-28 pt-3 sm:px-5 lg:pb-6">
        <SearchBar
          onSelectLocation={selectLocation}
          onUseMyLocation={locate}
          locating={locateStatus === 'locating'}
          locateError={locateError}
          onDiscoverNearby={onDiscoverNearby}
          discovering={discovering}
          discoverError={discoverError}
          activeLabel={locationLabel}
        />

        <div className="mt-3">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            visibleCount={visible.length}
            totalCount={allJobs.length}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
              dataSource === 'live'
                ? 'bg-oksoft text-okink ring-emerald-500/25'
                : dataSource === 'partial'
                  ? 'bg-infosoft text-infoink ring-sky-500/25'
                  : 'bg-raised text-ink3 ring-line'
            }`}
            title="Whether the data on screen came from a live public API or the bundled sample set"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                dataSource === 'live'
                  ? 'bg-emerald-500'
                  : dataSource === 'partial'
                    ? 'bg-sky-500'
                    : 'bg-ink4'
              }`}
            />
            {dataSource === 'live'
              ? 'Live API data'
              : dataSource === 'partial'
                ? 'Live FX · sample listings'
                : 'Offline demo dataset'}
          </span>

          {/* Honest note about where the sample data actually lives. */}
          <span className="text-[11px] font-medium text-ink4">
            Sample listings cluster in {SEEDED_REGION}
          </span>

          {overpassJobs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOverpassJobs([]);
                setOverpassLive(false);
              }}
              className="rounded-full bg-panel px-2.5 py-1 text-[11px] font-bold text-ink3 ring-1 ring-line hover:text-ink"
            >
              Clear {overpassJobs.length} discovered venues
            </button>
          )}
        </div>

        {/* Split screen: map + scrollable list */}
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative h-[46vh] overflow-hidden rounded-2xl shadow-card ring-1 ring-line lg:h-[72vh]">
            <MapView
              center={center}
              zoom={zoom}
              entries={visible}
              userLocation={userLocation}
              selectedId={selectedId}
              currency={currency}
              rates={rates}
              theme={theme}
              onSelect={onSelectJob}
              onReviewContract={setContractJob}
            />
          </div>

          <div className="hidden overflow-hidden rounded-2xl shadow-card ring-1 ring-line lg:block lg:h-[72vh]">
            <JobList {...listProps} />
          </div>
        </div>
      </main>

      {/* Mobile bottom sheet */}
      <div className="app-chrome fixed inset-x-0 bottom-0 z-[900] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetOpen((v) => !v)}
          className="mx-auto mb-2 flex w-fit items-center gap-2 rounded-full bg-solid px-4 py-2.5 text-xs font-bold text-onsolid shadow-lift"
          aria-expanded={mobileSheetOpen}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {visible.length} nearby {visible.length === 1 ? 'shift' : 'shifts'}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform ${mobileSheetOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {mobileSheetOpen && (
          <div className="animate-slide-up max-h-[64vh] overflow-hidden rounded-t-3xl bg-surface shadow-sheet ring-1 ring-line">
            <JobList {...listProps} dense />
          </div>
        )}
      </div>

      <div className="app-chrome">
        <Footer />
      </div>

      {contractJob && (
        <ContractModal job={contractJob} currency={currency} rates={rates} onClose={() => setContractJob(null)} />
      )}
      {showPostModal && (
        <PostShiftModal
          center={center}
          onClose={() => setShowPostModal(false)}
          onPosted={(job) => {
            setPostedJobs(loadPostedJobs());
            setSelectedId(job.id);
          }}
        />
      )}
    </div>
  );
}
