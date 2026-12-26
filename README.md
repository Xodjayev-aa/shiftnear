# ShiftNear

**Local student & part-time shift finder — zero login, fully client-side.**

> ### ▶ Live demo: <https://shiftnear-web.vercel.app/>
>
> Static build on Vercel, deployed automatically from `main`. No account, no
> backend, no keys — open it and it works. If the map shows
> **“Offline demo dataset”**, a public API is rate-limited; the app is designed to
> keep working from the bundled sample listings.

ShiftNear connects high-school and college students looking for flexible part-time
work with nearby cafés, shops, restaurants, libraries, and campuses. Everything runs
in the browser: an interactive OpenStreetMap, live geocoding, transparent pay with
currency conversion, instant contact, and a printable shift-agreement summary.

No accounts. No backend. No tracking.

---

## Features

### 1. Interactive "Jobs Near Me" map
- Full **Leaflet + react-leaflet + OpenStreetMap** map with **color-coded pins by category**
  (Café/Restaurant, Retail/Shop, Tutoring/Campus, Delivery/Warehouse).
- **Use My Location** via `navigator.geolocation`, with graceful messaging when denied.
- **City / Neighborhood search** powered by the free **Nominatim** API, with debounced autocomplete.
- **Discover Nearby Local Shops & Cafés** via the **Overpass API** — maps real cafés, bookstores,
  shops and libraries around any point as potential shift opportunities (approximate pay).
- **Instant Demo Location presets** (Tashkent neighborhoods, Samarkand, New York, London).
- **Full offline fallback dataset** — 24 preloaded listings always work, even with no network.
- **Haversine distance** (km + walking minutes) from the active pin to every job, **sorted closest-first**.

### 2. Smart pay, live FX, and honest "Approx." labeling
- Currency switcher **USD $ / UZS / EUR € / GBP £**, live from **two** feeds — Frankfurter
  (ECB reference) for EUR/GBP and the open exchangerate-api feed for **UZS**, which the ECB
  reference set does not publish — with **cached fallback rates** so conversion still works offline.
  Whichever currencies a feed cannot supply keep their cached value, and the FX tooltip names them
  instead of claiming a fully live rate set.
- **Verified Rate** badge — crisp, exact (e.g. `$14.50/hr`).
- **Approx.** amber badge — range with a leading `~` and a tooltip explaining the figure is an
  automated local benchmark estimate (e.g. `~$12.00–$15.00/hr`).
- Pay is **never** hidden behind phrases like "competitive salary".

### 3. Available shifts & mini-contract builder
- Each listing shows specific **Available Shifts** (e.g. *Mon/Wed/Fri 16:00–21:00*,
  *Weekend Brunch 09:00–15:00*, *Flexible Exam-Week Swap*).
- **Review Shift & Contract Terms** opens a plain-English **Student Shift Agreement** preview,
  auto-filled with business, role, selected shift, Verified/Approx. wage, trial-shift policy,
  payment frequency, and student safety guidelines.
- **Download Printable Shift Summary** as **PDF** (jsPDF) or **Markdown**, plus copy-as-text.

### 4. Direct business contact
- One-tap **`tel:`** and **`mailto:`** with a prefilled pitch
  ("Hi [Business], I saw your [Shift] opening on ShiftNear…"), plus one-click copy buttons.
- Clean **"Phone/Email Not Listed — In-Person Walk-In"** state for open venues with no contact metadata.

### 5. Business mode & live public feed
- **For Local Businesses: Post a Shift (30s)** modal — name, role, category, address with
  Nominatim pin lookup, shifts, exact or approximate wage, phone, email. Saves to **localStorage**
  and immediately appears on the map, with a **printable window flyer / share card**.
- **Load Live Public Part-Time Feed** toggle pulls the no-auth **Arbeitnow** API, with silent
  offline fallback.
- Filters: max distance, minimum wage, evening shifts, weekend shifts, no experience required,
  verified pay only.

### 6. Legal, accuracy & student-safety disclaimers (non-negotiable)
The required Informational & Demo Notice appears in:
- the top **disclaimer banner**,
- the **footer**,
- **inside every Mini-Contract Preview**, and
- **every exported PDF and Markdown file**.

The exact text lives in one constant — [`DISCLAIMER_TEXT`](src/lib/contract.ts) — and is asserted
by tests so it can never silently disappear.

### Design
Warm slate/off-white light mode with a true **night mode** (day / night / follow-system, persisted
to `localStorage` and applied before first paint), crisp emerald & amber status pills, split-screen
map + scrollable job list on desktop, a bottom-sheet toggle on mobile, and a data-source status pill
showing **Live API** vs **Offline demo dataset**.

Night mode swaps to a dark CARTO basemap so the map stays readable instead of shining a light raster
at the screen. All theming runs through semantic CSS tokens (`surface`, `line`, `ink`, `solid` …), so
no component hardcodes a light- or dark-only colour.

### Demo locations
**82 one-tap presets across 9 regions** — 15 Tashkent districts (where the sample listings
cluster), plus 19 European cities, 12 across North America (including **Toronto**), 9 in Central &
South Asia, 7 in East Asia, 7 in Africa, 5 in Latin America, 5 in the Middle East and 3 in Oceania,
grouped by a region selector. Selecting a non-Uzbekistan preset tells you plainly that sample listings are
Tashkent-based and points you at live venue discovery for that area.

---

## Tech stack

| Concern        | Choice                                              |
| -------------- | --------------------------------------------------- |
| UI             | React 18 + TypeScript (strict)                      |
| Styling        | Tailwind CSS 3                                      |
| Map            | Leaflet + react-leaflet + OpenStreetMap tiles       |
| PDF            | jsPDF                                               |
| Build          | Vite 5                                              |
| Tests          | Vitest + @testing-library/react + jsdom             |

### External APIs (all free, no auth, no key)

| Service    | Endpoint                                   | Used for                          | Failure behavior                     |
| ---------- | ------------------------------------------ | --------------------------------- | ------------------------------------ |
| Nominatim  | `nominatim.openstreetmap.org/search`       | City/neighborhood/address search  | Empty suggestions; demo presets remain |
| Overpass   | `overpass-api.de/api/interpreter`          | Nearby real shops & cafés         | `[]` + notice; demo dataset remains  |
| Frankfurter| `api.frankfurter.dev/v1/latest`            | Live FX — EUR, GBP (ECB ref)      | Cached fallback rate for that currency |
| exchangerate-api | `open.er-api.com/v6/latest/USD`      | Live FX — **UZS** (not in ECB set) | Cached fallback rate for that currency |
| Arbeitnow  | `arbeitnow.com/api/job-board-api`          | Optional live part-time feed      | Toggle stays on, list unchanged      |

Every call goes through [`safeJsonFetch`](src/lib/api.ts): timeout + abort, status check,
shape validation, and a caller-supplied fallback — so no network condition can break the app.

---

## Performance

The initial JavaScript bundle is **~121 kB gzipped** (`index.js`, loaded by
`index.html` with no other modulepreloads). `jspdf` and everything it drags in —
its own chunk plus `html2canvas`, `dompurify` and a vendor chunk, **~231 kB
gzipped combined** — is reached only through a dynamic import fired the first
time someone asks for a document, so it never sits between the visitor and the
map-and-list first paint on a slow mobile connection. Dropping this one import
took the build under Vite's size threshold: **the production build now emits no
chunk-size warning.**

Ctrl/Cmd-P while the contract or flyer dialog is open prints just that document:
the app chrome is suppressed and colours are forced to black-on-white, so night
mode never prints a black page.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 105 unit + integration tests
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the production build
```

## Project layout

```
src/
  App.tsx                 # state + composition (map ⇄ list ⇄ modals)
  types.ts                # domain types
  lib/
    geo.ts                # haversine, walking minutes, closest-first sort
    currency.ts           # currencies, dual live-FX fetch + cached fallback, formatting
    wages.ts              # Verified vs Approx. badge logic
    contract.ts           # mini-contract builder, PDF/Markdown text, DISCLAIMER_TEXT
    api.ts                # fetchWithTimeout + safeJsonFetch (fallback-first)
    nominatim.ts          # geocoding
    overpass.ts           # nearby venue discovery
    arbeitnow.ts          # optional public feed
    categories.ts         # category colors/labels
    markers.ts            # Leaflet divIcons
    contact.ts            # tel:/mailto: templates
    pdf.ts                # printable shift summary
    storage.ts            # localStorage postings
    download.ts           # file download + clipboard
  components/             # Header, SearchBar, FilterBar, MapView, JobList,
                          # JobCard, WageBadge, ContractModal, PostShiftModal,
                          # DisclaimerBanner, Footer
  data/                   # seedJobs (24 listings), demoLocations
  test/                   # 9 suites
```

## Testing

```bash
npm test
```

**105 tests across 12 files.** Covered: Haversine distance math + closest-first sorting, Verified vs Approx. wage formatting
(including currency conversion), API fallback handling (reject / non-2xx / bad JSON / bad shape /
timeout-abort), mini-contract generation and **disclaimer presence in every export**, seed-dataset
integrity, rendered badges and the walk-in state, filter narrowing and the empty state, real
Leaflet map mounting plus the day/night basemap swap, theme resolution and persistence, the
demo-location set, and the offline behavior of all four integrations.

## Notes & limitations

- All content is **informational/demo**. Listings are sample data unless a live source supplies them.
- Business posts are stored **per browser** in `localStorage`; they are not shared between devices.
- Discovered Overpass venues have **no confirmed openings** — they are potential targets to approach,
  labeled accordingly.

## License

MIT
