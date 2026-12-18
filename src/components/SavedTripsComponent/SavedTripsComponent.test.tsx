import '@testing-library/jest-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Mock, vi } from 'vitest';

import SavedTripsComponent from './SavedTripsComponent';

vi.mock('@mui/material/useMediaQuery', () => ({ default: vi.fn() }));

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

const mockSavedTrips = vi.fn();
vi.mock('../../hooks/useSavedTripsQuery/useSavedTripsQuery', () => ({
  default: () => mockSavedTrips(),
}));

const SAVED_TRIPS = {
  data: [
    {
      _id: '123',
      user: 'mockUser',
      id: 'mockId',
      createdOn: '1747500409036',
      destinations: ['Tokyo', 'Osaka'],
      lengthOfTrip: '7',
      arrivalAirport: 'Kansai International Airport (KIX)',
      departureAirport: 'Narita International Airport (NRT)',
      timeOfArrival: '10:00 AM',
      timeOfDeparture: '03:00 PM',
      tripDetails: 'Some details',
    },
    {
      _id: '456',
      user: 'mockUser',
      id: 'olderId',
      createdOn: '1700000000000',
      destinations: ['Hokkaido'],
      lengthOfTrip: '1',
      tripDetails: 'Older trip',
    },
  ],
};

vi.mock('../../hooks/useSavePendingTrip/useSavePendingTrip', () => ({
  default: () => ({ isSavingPendingTrip: false }),
}));

vi.mock('@clerk/clerk-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@clerk/clerk-react')>();
  return {
    ...actual,
    useAuth: () => ({
      getToken: vi.fn(() => 'mocked-token'),
    }),
  };
});

const mockOnClickDelete = vi.fn();
vi.mock(
  '../../hooks/useSavedTripsComponentLogic/useSavedTripsComponentLogic',
  () => ({
    default: () => ({
      onClickDelete: vi.fn((id) => mockOnClickDelete(id)),
    }),
  })
);

const renderComponent = (isDesktop: boolean) => {
  (useMediaQuery as Mock).mockReturnValue(isDesktop);
  return render(<SavedTripsComponent />, { wrapper: BrowserRouter });
};

describe('SavedTripsComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSavedTrips.mockReturnValue(SAVED_TRIPS);
  });

  test('shows the trips in a table on desktop, newest first', () => {
    renderComponent(true);

    expect(
      screen.getByRole('heading', { name: 'Saved trips' })
    ).toBeInTheDocument();
    expect(screen.getByText('2 trips, newest first')).toBeInTheDocument();
    ['Trip', 'Length', 'Flights', 'Created', 'Actions'].forEach((header) =>
      expect(
        screen.getByRole('columnheader', { name: header })
      ).toBeInTheDocument()
    );

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    const newest = within(rows[0]);
    expect(newest.getByText('Tokyo')).toBeInTheDocument();
    expect(newest.getByText('Osaka')).toBeInTheDocument();
    expect(newest.getByText('7 days')).toBeInTheDocument();
    expect(newest.getByText('Arrive KIX · 10:00 AM')).toBeInTheDocument();
    expect(newest.getByText('Depart NRT · 03:00 PM')).toBeInTheDocument();
    expect(within(rows[1]).getByText('1 day')).toBeInTheDocument();
    expect(within(rows[1]).getByText('No flights added')).toBeInTheDocument();
  });

  test('shows the trips as cards on mobile', () => {
    renderComponent(false);

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent('7 days');
    expect(cards[0]).toHaveTextContent(
      'Arrive KIX · 10:00 AM · Depart NRT · 03:00 PM'
    );
  });

  test('links View to the trip on the planner page', () => {
    renderComponent(true);

    expect(
      screen.getByRole('link', { name: 'View trip Tokyo, Osaka' })
    ).toHaveAttribute('href', '/');
  });

  test('downloads a PDF of the trip', () => {
    renderComponent(true);

    fireEvent.click(
      screen.getByRole('button', { name: 'Download PDF of trip Tokyo, Osaka' })
    );

    expect(mockDownloadTripPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        destinations: ['Tokyo', 'Osaka'],
        tripDetails: 'Some details',
      }),
      expect.stringMatching(/_Tokyo_Osaka_itinerary\.pdf$/)
    );
  });

  test('builds the PDF from a structured itinerary when the trip has one', () => {
    mockSavedTrips.mockReturnValue({
      data: [
        {
          ...SAVED_TRIPS.data[1],
          tripDetails: undefined,
          profile: {
            destinations: ['Hokkaido'],
            lengthOfTrip: 1,
            travelMonth: 2,
            groupType: 'couple',
          },
          itinerary: {
            overview: 'Snow and seafood.',
            days: [],
            tips: [{ title: 'Dress', text: 'Bring a jacket.' }],
          },
        },
      ],
    });
    renderComponent(true);

    fireEvent.click(
      screen.getByRole('button', { name: 'Download PDF of trip Hokkaido' })
    );

    expect(mockDownloadTripPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        itinerary: expect.objectContaining({ overview: 'Snow and seafood.' }),
        tripDetails: undefined,
        style: ['February', 'Couple'],
      }),
      expect.any(String)
    );
  });

  describe('a trip planned with the wizard', () => {
    beforeEach(() => {
      mockSavedTrips.mockReturnValue({
        data: [
          {
            ...SAVED_TRIPS.data[1],
            // 20 Jan 2025, then edited 3 Feb 2025
            createdOn: '1737331200000',
            updatedOn: '1738540800000',
            profile: {
              destinations: ['Hokkaido'],
              lengthOfTrip: 1,
              travelMonth: 2,
              groupType: 'couple',
            },
          },
        ],
      });
    });

    test('shows its month, group and when it was edited on desktop', () => {
      renderComponent(true);

      const [row] = screen.getAllByRole('row').slice(1);
      expect(within(row).getByText('February · Couple')).toBeInTheDocument();
      expect(within(row).getByText('Edited 3 Feb 2025')).toBeInTheDocument();
    });

    test('shows the same on mobile', () => {
      renderComponent(false);

      const [card] = screen.getAllByRole('article');
      expect(card).toHaveTextContent(
        '1 day · Created 20 Jan 2025 · Edited 3 Feb 2025'
      );
      expect(card).toHaveTextContent('February · Couple');
    });
  });

  test('calls onClickDelete with the trip id', () => {
    renderComponent(true);

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete trip Tokyo, Osaka' })
    );

    expect(mockOnClickDelete).toHaveBeenCalledTimes(1);
    expect(mockOnClickDelete).toHaveBeenCalledWith('mockId');
  });

  test('shows an empty state when there are no trips', () => {
    mockSavedTrips.mockReturnValue({ data: [] });
    renderComponent(true);

    expect(
      screen.getByRole('heading', { name: 'No saved trips yet' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a trip' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  test('shows an error when the trips fail to load', () => {
    mockSavedTrips.mockReturnValue({ error: new Error('Network Error') });
    renderComponent(true);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'We couldn’t load your saved trips. Network Error'
    );
  });
});
