import '@testing-library/jest-dom';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { Mock, vi } from 'vitest';

import postRefineTrip from '../../api/postRefineTrip';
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

vi.mock('../../api/postRefineTrip');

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
const mockIsSavedTrip = vi.fn();
const mockHasNoChanges = vi.fn();
const mockSaveChanges = vi.fn();
vi.mock(
  '../../hooks/useTripDetailsComponentLogic/useTripDetailsComponentLogic',
  () => ({
    default: () => ({
      isSignedIn: mockIsSignedIn(),
      isSaving: mockIsSaving(),
      tripDetailsRef: vi.fn(),
      saveTrip: mockSaveTrip,
      isSavedTrip: mockIsSavedTrip(),
      hasNoChanges: mockHasNoChanges(),
      saveChanges: mockSaveChanges,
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
    mockIsSavedTrip.mockReturnValue(false);
    mockHasNoChanges.mockReturnValue(false);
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

    it('edits places in place, without the markdown text box', () => {
      renderComponent('', STRUCTURED);

      expect(
        screen.queryByRole('button', { name: 'Remove Senso-ji Temple' })
      ).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      expect(screen.queryByText('TripDetailsField')).not.toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Change, move or remove any place'
      );
      // the days stay on screen while editing
      expect(screen.getAllByRole('article')).toHaveLength(3);
      expect(
        screen.getByRole('button', { name: 'Done editing' })
      ).toBeInTheDocument();
    });

    it('changes a place and its note', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      fireEvent.click(
        screen.getByRole('button', { name: 'Edit Senso-ji Temple' })
      );
      fireEvent.change(
        screen.getByRole('textbox', { name: 'Place or activity' }),
        { target: { value: 'Asakusa Shrine' } }
      );
      fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), {
        target: { value: 'Next to Senso-ji.' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Save place' }));

      const [day1] = screen.getAllByRole('article');
      expect(day1).toHaveTextContent('Asakusa Shrine – Next to Senso-ji.');
      expect(day1).not.toHaveTextContent('Senso-ji Temple');
    });

    it('needs a place name to save', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));
      fireEvent.click(
        screen.getByRole('button', { name: 'Edit Senso-ji Temple' })
      );

      fireEvent.change(
        screen.getByRole('textbox', { name: 'Place or activity' }),
        { target: { value: '  ' } }
      );
      fireEvent.click(screen.getByRole('button', { name: 'Save place' }));

      expect(
        screen.getByText('Enter a place or activity.')
      ).toBeInTheDocument();
    });

    it('removes a place, and undoes it', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      fireEvent.click(
        screen.getByRole('button', { name: 'Remove Omoide Yokocho' })
      );

      const [day1] = screen.getAllByRole('article');
      expect(day1).not.toHaveTextContent('Omoide Yokocho');
      // its evening is now empty, so it goes
      expect(
        within(day1).queryByRole('heading', { name: /Evening/ })
      ).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole('button', { name: 'Undo remove Omoide Yokocho' })
      );

      expect(screen.getAllByRole('article')[0]).toHaveTextContent(
        'Omoide Yokocho'
      );
      expect(
        screen.queryByRole('button', { name: /^Undo/ })
      ).not.toBeInTheDocument();
    });

    it('adds a place of your own to the chosen time of day', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      const [day1] = screen.getAllByRole('article');
      fireEvent.click(
        within(day1).getByRole('button', { name: 'Add a place' })
      );
      fireEvent.mouseDown(
        within(day1).getByRole('combobox', { name: 'Time of day' })
      );
      fireEvent.click(screen.getByRole('option', { name: 'Morning' }));
      fireEvent.change(
        within(day1).getByRole('textbox', { name: 'Place or activity' }),
        { target: { value: 'Tsukiji Outer Market' } }
      );
      fireEvent.click(within(day1).getByRole('button', { name: 'Add place' }));

      const morning = within(day1).getByRole('heading', { name: 'Morning' });
      expect(morning).toBeInTheDocument();
      expect(day1).toHaveTextContent('Tsukiji Outer MarketAdded by you');
      // morning comes before the afternoon
      expect(
        within(day1)
          .getAllByRole('heading', { level: 3 })
          .map((heading) => heading.textContent?.split('·')[0])
      ).toEqual(['Morning', 'Afternoon', 'Evening']);
    });

    it('moves a place to another time of day', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      fireEvent.click(
        screen.getByRole('button', { name: 'Move Senso-ji Temple' })
      );
      fireEvent.click(
        screen.getByRole('menuitem', { name: 'Move to evening' })
      );

      const [day1] = screen.getAllByRole('article');
      expect(
        within(day1)
          .getAllByRole('heading', { level: 3 })
          .map((heading) => heading.textContent?.split('·')[0])
      ).toEqual(['Evening']);
      expect(day1).toHaveTextContent(
        'Omoide Yokocho – Yakitori stalls.Senso-ji Temple'
      );
    });

    it('offers no more than four places in a time of day', () => {
      const [day1] = STRUCTURED.days;
      const afternoon = day1.slots[0];
      const fullAfternoon = {
        ...afternoon,
        items: [0, 1, 2, 3].map((index) => ({
          ...afternoon.items[0],
          id: `full-${index}`,
          place: `Stop ${index + 1}`,
        })),
      };
      renderComponent('', {
        ...STRUCTURED,
        days: [
          { ...day1, slots: [fullAfternoon, day1.slots[1]] },
          ...STRUCTURED.days.slice(1),
        ],
      });
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));

      fireEvent.click(
        screen.getByRole('button', { name: 'Move Omoide Yokocho' })
      );
      expect(
        screen.getByRole('menuitem', { name: 'Move to afternoon (full)' })
      ).toHaveAttribute('aria-disabled', 'true');
      fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

      const [firstDay] = screen.getAllByRole('article');
      fireEvent.click(
        within(firstDay).getByRole('button', { name: 'Add a place' })
      );
      fireEvent.mouseDown(
        within(firstDay).getByRole('combobox', { name: 'Time of day' })
      );
      expect(
        screen.getByRole('option', { name: 'Afternoon (full)' })
      ).toHaveAttribute('aria-disabled', 'true');
    });

    it('shows day trips, how to get there and the nearest stations', () => {
      const [day1, day2] = STRUCTURED.days;
      renderComponent('', {
        ...STRUCTURED,
        days: [
          {
            ...day1,
            slots: [
              {
                ...day1.slots[0],
                travel: 'Ginza Line to Asakusa, about 15 minutes.',
                items: [
                  {
                    ...day1.slots[0].items[0],
                    station: 'Asakusa (Ginza Line)',
                  },
                ],
              },
              day1.slots[1],
            ],
          },
          { ...day2, dayTrip: 'Nara' },
        ],
      });

      const [first, second] = screen.getAllByRole('article');
      expect(first).toHaveTextContent(
        'Getting there: Ginza Line to Asakusa, about 15 minutes.'
      );
      expect(first).toHaveTextContent('Nearest station: Asakusa (Ginza Line)');
      expect(second).toHaveTextContent('Day trip to Nara');
      expect(second).toHaveTextContent('from Kyoto');
      expect(
        screen.getByRole('navigation', { name: 'Itinerary sections' })
      ).toHaveTextContent('Day 2 · Nara');
    });

    it('keeps the nearest station when a place is edited', () => {
      renderComponent('', STRUCTURED);
      fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));
      fireEvent.click(
        screen.getByRole('button', { name: 'Edit Senso-ji Temple' })
      );
      fireEvent.change(
        screen.getByRole('textbox', { name: 'Nearest station' }),
        { target: { value: 'Asakusa (Toei Asakusa Line)' } }
      );
      fireEvent.click(screen.getByRole('button', { name: 'Save place' }));

      const [day1] = screen.getAllByRole('article');
      expect(day1).toHaveTextContent('Asakusa (Toei Asakusa Line)');
    });

    describe('changing a day with AI', () => {
      const openRefineForm = () => {
        renderComponent('', STRUCTURED);
        fireEvent.click(screen.getByRole('button', { name: 'Edit itinerary' }));
        const [day1] = screen.getAllByRole('article');
        fireEvent.click(
          within(day1).getByRole('button', { name: 'Change with AI' })
        );
        expect(
          within(day1).getByRole('form', { name: 'Change day 1 with AI' })
        ).toBeInTheDocument();
        return day1;
      };

      it('is only offered while editing', () => {
        renderComponent('', STRUCTURED);
        expect(
          screen.queryByRole('button', { name: 'Change with AI' })
        ).not.toBeInTheDocument();
      });

      it('replaces the part of the day the AI changed, and undoes it', async () => {
        (postRefineTrip as Mock).mockResolvedValue({
          ...STRUCTURED.days[0],
          title: 'Slower start',
          slots: [
            {
              id: 'd1-morning',
              period: 'morning',
              area: 'Yanaka',
              items: [
                {
                  id: 'new-1',
                  place: 'Yanaka Ginza',
                  note: 'Old shopping street.',
                  userAdded: false,
                },
              ],
            },
            ...STRUCTURED.days[0].slots,
          ],
        });
        const day1 = openRefineForm();

        fireEvent.mouseDown(
          within(day1).getByRole('combobox', { name: 'Change' })
        );
        fireEvent.click(screen.getByRole('option', { name: 'Morning' }));
        fireEvent.click(
          within(day1).getByRole('button', { name: 'More relaxed' })
        );
        fireEvent.click(
          within(day1).getByRole('button', { name: 'Change morning' })
        );

        expect(
          await within(day1).findByText('Yanaka Ginza')
        ).toBeInTheDocument();
        expect(postRefineTrip).toHaveBeenCalledWith(
          expect.objectContaining({
            itinerary: STRUCTURED,
            dayId: 'd1',
            period: 'morning',
            request: 'More relaxed',
            profile: expect.objectContaining({
              destinations: ['Tokyo', 'Kyoto'],
            }),
          }),
          expect.any(AbortSignal)
        );
        expect(
          within(day1).getByRole('heading', { name: 'Slower start' })
        ).toBeInTheDocument();
        // the form closes once the day has changed
        expect(
          within(day1).queryByRole('form', { name: 'Change day 1 with AI' })
        ).not.toBeInTheDocument();

        fireEvent.click(
          screen.getByRole('button', { name: 'Undo AI change to day 1' })
        );
        expect(
          within(day1).queryByText('Yanaka Ginza')
        ).not.toBeInTheDocument();
        expect(
          within(day1).getByRole('heading', { name: 'Old and new' })
        ).toBeInTheDocument();
      });

      it('asks for a different suggestion for the whole day when left empty', async () => {
        (postRefineTrip as Mock).mockResolvedValue(STRUCTURED.days[0]);
        const day1 = openRefineForm();

        fireEvent.click(
          within(day1).getByRole('button', { name: 'Change day' })
        );

        await waitFor(() =>
          expect(postRefineTrip).toHaveBeenCalledWith(
            expect.objectContaining({ period: undefined, request: undefined }),
            expect.any(AbortSignal)
          )
        );
      });

      it('keeps the form open with the error when it fails', async () => {
        (postRefineTrip as Mock).mockRejectedValue(new Error('boom'));
        const day1 = openRefineForm();

        fireEvent.change(
          within(day1).getByRole('textbox', { name: 'What would you like?' }),
          { target: { value: 'Indoor places' } }
        );
        fireEvent.click(
          within(day1).getByRole('button', { name: 'Change day' })
        );

        expect(
          await within(day1).findByText(
            'Couldn’t change this day. Please try again.'
          )
        ).toBeInTheDocument();
        expect(
          within(day1).getByRole('textbox', { name: 'What would you like?' })
        ).toHaveValue('Indoor places');
        expect(day1).toHaveTextContent('Senso-ji Temple');
      });
    });

    describe('opened from the saved list', () => {
      beforeEach(() => {
        mockIsSavedTrip.mockReturnValue(true);
      });

      it('saves changes to the saved trip', () => {
        renderComponent('', STRUCTURED);

        expect(
          screen.queryByRole('button', { name: 'Save trip' })
        ).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

        expect(mockSaveChanges).toHaveBeenCalled();
        expect(mockSaveTrip).not.toHaveBeenCalled();
      });

      it('can save a copy as a new trip', () => {
        renderComponent('', STRUCTURED);

        fireEvent.click(
          screen.getByRole('button', { name: 'More ways to save' })
        );
        fireEvent.click(
          screen.getByRole('menuitem', { name: 'Save as new trip' })
        );

        expect(mockSaveTrip).toHaveBeenCalled();
        expect(mockSaveChanges).not.toHaveBeenCalled();
      });

      it('shows Saved while nothing has changed', () => {
        mockHasNoChanges.mockReturnValue(true);
        renderComponent('', STRUCTURED);

        expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
        expect(
          screen.getByRole('button', { name: 'More ways to save' })
        ).toBeEnabled();
      });
    });

    it('downloads the PDF from the structured itinerary', () => {
      renderComponent('', STRUCTURED);

      fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }));

      expect(mockDownloadTripPdf).toHaveBeenCalledWith(
        expect.objectContaining({
          itinerary: STRUCTURED,
          tripDetails: undefined,
        }),
        'Tokyo_Kyoto_itinerary.pdf'
      );
    });
  });
});
