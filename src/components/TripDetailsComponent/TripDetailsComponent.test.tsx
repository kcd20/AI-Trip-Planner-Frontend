import '@testing-library/jest-dom';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { tripDetailsAtom } from '../../store/atoms';

import TripDetailsComponent from './TripDetailsComponent';

vi.mock('@clerk/clerk-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@clerk/clerk-react')>();
  return {
    ...actual,
    useAuth: () => ({
      getToken: vi.fn(() => 'mocked-token'),
    }),
  };
});

vi.mock('../../fields/TripDetailsField/TripDetailsField', () => ({
  default: vi.fn(() => <div>TripDetailsField</div>),
}));

const mockDownloadTripPdf = vi.fn();
vi.mock(
  '../../hooks/useDownloadTripPdf/useDownloadTripPdf',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../hooks/useDownloadTripPdf/useDownloadTripPdf')
      >();
    return {
      ...actual,
      default: () => ({
        downloadTripPdf: mockDownloadTripPdf,
        isDownloading: false,
      }),
    };
  }
);

const mockIsSignedIn = vi.fn();
const mockIsSaving = vi.fn();
const mockSaveTrip = vi.fn();
vi.mock(
  '../../hooks/useTripDetailsComponentLogic/useTripDetailsComponentLogic',
  () => ({
    default: () => ({
      isSignedIn: mockIsSignedIn(),
      isSaving: mockIsSaving(),
      tripDetailsRef: vi.fn(),
      saveTrip: mockSaveTrip,
      loginAndSave: vi.fn(),
    }),
  })
);

const ITINERARY = `A fast-paced trip.

### **Day 1: Tokyo – Tradition Meets Neon**
* **9:00 AM:** Senso-ji

### **Day 2: Kyoto – The Cultural Heart**
* Fushimi Inari

### Quick Tips
* Get an IC card`;

const getMainFormValues = vi.fn(() => ({
  destinations: ['Tokyo', 'Kyoto'],
  lengthOfTrip: '2',
  arrivalAirport: 'Haneda Airport (HND)',
  departureAirport: '',
}));

const renderComponent = (tripDetails = ITINERARY) => {
  const store = createStore();
  store.set(tripDetailsAtom, tripDetails);
  const Wrapper = ({ children }: { children: ReactNode }) => {
    const methods = useForm();
    return (
      <Provider store={store}>
        <MemoryRouter>
          <FormProvider {...methods}>{children}</FormProvider>
        </MemoryRouter>
      </Provider>
    );
  };
  return render(
    <TripDetailsComponent
      getMainFormValues={getMainFormValues as unknown as never}
    />,
    { wrapper: Wrapper }
  );
};

describe('TripDetailsComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSaving.mockReturnValue(false);
    mockIsSignedIn.mockReturnValue(true);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the Log in to save button if user is not signed in', () => {
    mockIsSignedIn.mockReturnValue(false);
    renderComponent();

    expect(
      screen.getByRole('button', { name: 'Log in to save' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Save trip' })
    ).not.toBeInTheDocument();
  });

  it('renders the Save trip button if user is signed in', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: 'Save trip' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Log in to save' })
    ).not.toBeInTheDocument();
  });

  it('titles the itinerary with the trip length', () => {
    renderComponent();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Your 2-day itinerary' })
    ).toBeInTheDocument();
  });

  it('shows each day as its own card, with the tips after them', () => {
    renderComponent();

    const days = screen.getAllByRole('article');
    expect(days).toHaveLength(3);
    expect(days[0]).toHaveTextContent('DAY 1');
    expect(days[0]).toHaveTextContent('Tokyo');
    expect(
      screen.getByRole('heading', { name: 'Tradition Meets Neon' })
    ).toBeInTheDocument();
    expect(screen.getByText('9:00 AM:').tagName).toBe('STRONG');
    expect(
      screen.getByRole('heading', { name: 'Quick Tips' })
    ).toBeInTheDocument();
    expect(screen.getByText('A fast-paced trip.')).toBeInTheDocument();
    expect(screen.getByText('TripDetailsField')).not.toBeVisible();
  });

  it('lists the sections to jump to', () => {
    renderComponent();

    const nav = screen.getByRole('navigation', { name: 'Itinerary sections' });
    expect(nav).toHaveTextContent('Overview');
    expect(nav).toHaveTextContent('Day 1 · Tokyo');
    expect(nav).toHaveTextContent('Day 2 · Kyoto');
    expect(nav).toHaveTextContent('Tips');
  });

  it('shows the whole itinerary in one card when it has no days', () => {
    renderComponent('Just some notes about **Tokyo**.');

    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(
      screen.queryByRole('navigation', { name: 'Itinerary sections' })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('ItineraryMarkdownComponent')).toHaveTextContent(
      'Just some notes about Tokyo.'
    );
  });

  it('switches to the text field when Edit itinerary is clicked', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

    expect(screen.getByText('TripDetailsField')).toBeVisible();
    expect(
      screen.queryByTestId('ItineraryMarkdownComponent')
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Done editing' }));

    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('downloads the itinerary as a PDF', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));

    expect(mockDownloadTripPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        destinations: ['Tokyo', 'Kyoto'],
        lengthOfTrip: '2',
        arrivalAirport: 'Haneda Airport (HND)',
        departureAirport: undefined,
        tripDetails: ITINERARY,
      }),
      'Tokyo_Kyoto_itinerary.pdf'
    );
  });

  it('shows a hint when the itinerary is empty', () => {
    renderComponent('   ');

    expect(screen.getByText(/Your itinerary is empty/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeDisabled();
  });

  it('disables the save button while saving', () => {
    mockIsSaving.mockReturnValue(true);
    renderComponent();

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });
});
