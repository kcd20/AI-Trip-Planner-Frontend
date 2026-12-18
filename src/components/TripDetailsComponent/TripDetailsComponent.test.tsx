import '@testing-library/jest-dom';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { itineraryAtom, tripDetailsAtom } from '../../store/atoms';
import { TripItinerary } from '../../types/TripItinerary';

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

const STRUCTURED: TripItinerary = {
  overview: 'Two busy days.',
  days: [
    {
      id: 'd1',
      dayNumber: 1,
      prefecture: 'Tokyo',
      title: 'Old and new',
      slots: [
        {
          id: 'd1-afternoon',
          period: 'afternoon',
          area: 'Asakusa',
          items: [
            {
              id: 'i1',
              place: 'Senso-ji Temple',
              note: 'Tokyo’s oldest temple.',
              userAdded: false,
            },
          ],
        },
        {
          id: 'd1-evening',
          period: 'evening',
          area: 'Shinjuku',
          items: [
            {
              id: 'i2',
              place: 'Omoide Yokocho',
              note: 'Yakitori stalls.',
              userAdded: false,
            },
          ],
        },
      ],
    },
    {
      id: 'd2',
      dayNumber: 2,
      prefecture: 'Kyoto',
      title: 'Temples',
      slots: [
        {
          id: 'd2-morning',
          period: 'morning',
          area: 'Fushimi',
          items: [
            {
              id: 'i3',
              place: 'Fushimi Inari',
              note: 'Torii gates.',
              userAdded: false,
            },
          ],
        },
      ],
    },
  ],
  tips: [{ title: 'Transport', text: 'Get an IC card.' }],
};

const renderComponent = (
  tripDetails = ITINERARY,
  itinerary: TripItinerary | null = null
) => {
  const store = createStore();
  store.set(tripDetailsAtom, tripDetails);
  store.set(itineraryAtom, itinerary);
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

  describe('with a structured itinerary', () => {
    it('shows each day with only the times of day it has', () => {
      renderComponent('', STRUCTURED);

      expect(screen.getByText('Two busy days.')).toBeInTheDocument();
      const [day1, day2, tips] = screen.getAllByRole('article');
      expect(day1).toHaveTextContent('DAY 1');
      expect(
        within(day1).getByRole('heading', { name: 'Old and new' })
      ).toBeInTheDocument();
      expect(
        within(day1).getByRole('heading', { name: 'Afternoon · Asakusa' })
      ).toBeInTheDocument();
      expect(
        within(day1).getByRole('heading', { name: 'Evening · Shinjuku' })
      ).toBeInTheDocument();
      expect(
        within(day1).queryByRole('heading', { name: /Morning/ })
      ).not.toBeInTheDocument();
      expect(within(day1).getByText('Senso-ji Temple').tagName).toBe('STRONG');
      expect(day1).toHaveTextContent(
        'Senso-ji Temple – Tokyo’s oldest temple.'
      );
      expect(
        within(day2).getByRole('heading', { name: 'Morning · Fushimi' })
      ).toBeInTheDocument();
      expect(tips).toHaveTextContent('Transport: Get an IC card.');
    });

    it('lists the days and tips to jump to', () => {
      renderComponent('', STRUCTURED);

      const nav = screen.getByRole('navigation', {
        name: 'Itinerary sections',
      });
      expect(nav).toHaveTextContent('Overview');
      expect(nav).toHaveTextContent('Day 1 · Tokyo');
      expect(nav).toHaveTextContent('Day 2 · Kyoto');
      expect(nav).toHaveTextContent('Tips');
    });

    it('has no markdown editing', () => {
      renderComponent('', STRUCTURED);

      expect(
        screen.queryByRole('button', { name: 'Edit itinerary' })
      ).not.toBeInTheDocument();
      expect(screen.queryByText('TripDetailsField')).not.toBeInTheDocument();
    });

    it('downloads the PDF from the structured itinerary', () => {
      renderComponent('', STRUCTURED);

      fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));

      expect(mockDownloadTripPdf).toHaveBeenCalledWith(
        expect.objectContaining({
          tripDetails: expect.stringContaining(
            '### Day 1: Tokyo – Old and new\n\n#### Afternoon · Asakusa'
          ),
        }),
        'Tokyo_Kyoto_itinerary.pdf'
      );
    });
  });
});
