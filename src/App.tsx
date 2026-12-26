import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CurrencyCode, DataSourceState, GeoPoint, JobListing } from './types';
import { SEED_JOBS } from './data/seedJobs';
import { DEMO_LOCATIONS } from './data/demoLocations';
import { distanceSort, withinMaxDistance, type JobWithDistance } from './lib/geo';
import { useFxRates } from './hooks/useFxRates';
import { useUserLocation } from './hooks/useUserLocation';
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

const TASHKENT = DEMO_LOCATIONS[0];

export default function App() {
  /* ------------------------------------------------------------------ state */
  const [center, setCenter] = useState<GeoPoint>(TASHKENT.center);
  const [zoom, setZoom] = useState(TASHKENT.zoom);
  const [locationLabel, setLocationLabel] = useState(TASHKENT.label);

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
  const { position: userLocation, status: locateStatus, error: locateError, locate } = useUserLocation();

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
    rates.live || overpassLive || feedLive ? (overpassLive || feedLive ? 'live' : 'partial') : 'offline';

  /* ----------------------------------------------------------------- actions */
  const selectLocation = useCallback((c: GeoPoint, label: string) => {
    setCenter(c);
    setLocationLabel(label);
    setSelectedId(null);
    setZoom(14);
  }, []);

  const onUseMyLocation = useCallback(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (locateStatus === 'success' && userLocation) {
      selectLocation(userLocation, 'My location');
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
      setDiscoverError(
        'Overpass is busy or unreachable — showing the offline demo dataset instead.',
      );
    }
  }, [center]);

  const onSelectJob = useCallback((job: JobListing) => {
    setSelectedId(job.id);
    setMobileSheetOpen(true);
  }, []);

  const selectedJob = useMemo(
    () => allJobs.find((j) => j.id === selectedId) ?? null,
    [allJobs, selectedId],
  );

  /* -------------------------------------------------------------------- view */
  return (
    <div className="flex min-h-screen flex-col">
      <DisclaimerBanner />
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        fx={rates}
        liveFeed={liveFeed}
        onToggleLiveFeed={setLiveFeed}
        onPostShift={() => setShowPostModal(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pb-24 pt-3 sm:px-4 lg:pb-4">
        <SearchBar
          onSelectLocation={selectLocation}
          onUseMyLocation={onUseMyLocation}
          locating={locateStatus === 'locating'}
          locateError={locateError}
          onDiscoverNearby={onDiscoverNearby}
          discovering={discovering}
          discoverError={discoverError}
          activeLabel={locationLabel}
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
              dataSource === 'live'
                ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                : dataSource === 'partial'
                  ? 'bg-sky-50 text-sky-800 ring-sky-200'
                  : 'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                dataSource === 'live' ? 'bg-emerald-500' : dataSource === 'partial' ? 'bg-sky-500' : 'bg-slate-400'
              }`}
            />
            {dataSource === 'live'
              ? 'Live API data'
              : dataSource === 'partial'
                ? 'Live FX · demo listings'
                : 'Offline Demo Dataset'}
          </span>
          {overpassJobs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOverpassJobs([]);
                setOverpassLive(false);
              }}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-900"
            >
              Remove {overpassJobs.length} discovered venues
            </button>
          )}
        </div>

        <div className="mt-2">
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {/* Split screen: map + scrollable list (desktop) */}
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.15fr_1fr]">
          <div className="relative h-[46vh] overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 lg:h-[70vh]">
            <MapView
              center={center}
              zoom={zoom}
              entries={visible}
              userLocation={userLocation}
              selectedId={selectedId}
              onSelect={onSelectJob}
              onReviewContract={setContractJob}
            />
          </div>

          <div className="hidden overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 lg:block lg:h-[70vh]">
            <JobList
              entries={visible}
              currency={currency}
              rates={rates}
              selectedId={selectedId}
              onSelect={onSelectJob}
              onReviewContract={setContractJob}
              loading={feedLoading}
            />
          </div>
        </div>
      </main>

      {/* Mobile bottom sheet */}
      <div className="fixed inset-x-0 bottom-0 z-[900] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetOpen((v) => !v)}
          className="mx-auto mb-2 block w-fit rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-lg"
        >
          {mobileSheetOpen ? 'Hide list ↓' : `Show ${visible.length} nearby shifts ↑`}
        </button>
        {mobileSheetOpen && (
          <div className="animate-slide-up max-h-[62vh] overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-slate-200">
            <JobList
              entries={visible}
              currency={currency}
              rates={rates}
              selectedId={selectedId}
              onSelect={onSelectJob}
              onReviewContract={setContractJob}
              loading={feedLoading}
            />
          </div>
        )}
      </div>

      <Footer />

      {contractJob && (
        <ContractModal
          job={contractJob}
          currency={currency}
          rates={rates}
          onClose={() => setContractJob(null)}
        />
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

      {selectedJob && (
        <div className="pointer-events-none fixed bottom-3 left-1/2 z-[400] hidden -translate-x-1/2 lg:block">
          <div className="pointer-events-auto rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-lg">
            {selectedJob.businessName} — nearest pin highlighted
          </div>
        </div>
      )}
    </div>
  );
}
