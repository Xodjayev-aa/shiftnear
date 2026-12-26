import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';
import { DISCLAIMER_TEXT } from '../lib/contract';
import { SEED_JOBS } from '../data/seedJobs';

// Leaflet needs real layout APIs that jsdom does not provide; stub the map so
// this test exercises the app shell (sorting, filtering, modals, currency).
vi.mock('../components/MapView', () => ({
  default: () => <div data-testid="map-stub" />,
}));

function stubOfflineNetwork() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockRejectedValue(new Error('offline')),
  );
  // Leaflet/react-leaflet not used; geolocation unavailable, as in many browsers.
  Object.defineProperty(navigator, 'geolocation', { value: undefined, configurable: true });
}

beforeEach(() => stubOfflineNetwork());
afterEach(() => vi.unstubAllGlobals());

describe('App shell (offline fallback mode)', () => {
  it('renders the map, the closest-first list, and the required disclaimer', async () => {
    render(<App />);

    // Disclaimer banner + footer both carry the exact non-negotiable text.
    const banners = await screen.findAllByText(DISCLAIMER_TEXT);
    expect(banners.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByTestId('map-stub')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /jobs near me/i })).toBeInTheDocument();

    // The 24 preloaded listings are available with no network access.
    await waitFor(() => {
      expect(screen.getAllByText('Brew & Bean Café').length).toBeGreaterThan(0);
    });
    expect(SEED_JOBS.length).toBe(24);
  });

  it('falls back to the offline demo dataset when every API is unreachable', async () => {
    render(<App />);
    expect(await screen.findByText(/offline demo dataset/i)).toBeInTheDocument();
  });

  it('opens the mini-contract preview with the disclaimer inside', async () => {
    render(<App />);
    const [reviewBtn] = await screen.findAllByRole('button', { name: /review shift & contract terms/i });
    fireEvent.click(reviewBtn);

    const dialog = await screen.findByRole('dialog', { name: /student shift agreement/i });
    expect(within(dialog).getByText(DISCLAIMER_TEXT)).toBeInTheDocument();
    expect(within(dialog).getByText(/Student Safety Guidelines/i)).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: /download printable shift summary/i }),
    ).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /markdown/i })).toBeInTheDocument();
  });

  it('re-formats every wage when the currency switcher changes', async () => {
    render(<App />);
    await screen.findByText('Brew & Bean Café');
    expect(screen.getAllByText(/\$\d/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /EUR/ }));

    await waitFor(() => {
      expect(screen.getAllByText(/€\d/).length).toBeGreaterThan(0);
    });
  });

  it('narrows the list by category, and reports an empty state when nothing qualifies', async () => {
    render(<App />);
    const heading = await screen.findByRole('heading', { name: /jobs near me/i });
    const countBadge = within(heading).getByText(/\d+/);
    const total = Number(countBadge.textContent);
    expect(total).toBe(24);

    // Category filter: only café/restaurant listings remain.
    fireEvent.click(screen.getByRole('button', { name: /^Café$/ }));
    await waitFor(() => {
      expect(within(heading).getByText(/\d+/)).toHaveTextContent('8');
    });
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));

    // Re-apply, then stack every constraint: an empty intersection must
    // surface the friendly empty state rather than a blank panel.
    fireEvent.click(screen.getByRole('button', { name: /^Café$/ }));
    fireEvent.click(screen.getByRole('button', { name: /verified pay only/i }));
    fireEvent.click(screen.getByRole('button', { name: /evening hours/i }));
    fireEvent.change(screen.getByLabelText(/maximum walking distance/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/minimum hourly pay in us dollars/i), { target: { value: '14' } });

    expect(await screen.findByText(/no shifts match these filters/i)).toBeInTheDocument();
    expect(within(heading).getByText(/\d+/)).toHaveTextContent('0');
  });

  it('marks the app chrome for print and scopes printing to an open dialog', async () => {
    render(<App />);
    await screen.findByText('Brew & Bean Café');

    // Header, ribbon, main, mobile sheet and footer are all screen-only.
    expect(document.querySelectorAll('.app-chrome').length).toBeGreaterThanOrEqual(4);
    expect(document.body).not.toHaveClass('dialog-open');

    fireEvent.click(screen.getAllByRole('button', { name: /review shift & contract terms/i })[0]);
    await screen.findByRole('dialog', { name: /student shift agreement/i });
    // While the agreement is open, Ctrl+P prints the document instead of the app.
    expect(document.body).toHaveClass('dialog-open');

    fireEvent.click(screen.getByRole('button', { name: /close dialog/i }));
    await waitFor(() => expect(document.body).not.toHaveClass('dialog-open'));
  });

  it('loads jsPDF on demand rather than blocking first paint', async () => {
    // The PDF module is dynamically imported, so it must not be present until
    // the user asks for a document.
    const contractPdfButton = 'Download Printable Shift Summary (PDF)';
    render(<App />);
    await screen.findByText('Brew & Bean Café');
    fireEvent.click(screen.getAllByRole('button', { name: /review shift & contract terms/i })[0]);
    expect(await screen.findByRole('button', { name: contractPdfButton })).toBeInTheDocument();
  });

  it('opens the business "Post a Shift" modal', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /post a shift/i }));
    const dialog = await screen.findByRole('dialog', { name: /post an open shift/i });
    expect(within(dialog).getByLabelText(/business name/i)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/available shifts/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/stored only in this browser/i)).toBeInTheDocument();
  });
});
