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

const renderComponent = (
  tripDetails = '### Day 1\n* **9:00 AM:** Senso-ji'
) => {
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
  return render(<TripDetailsComponent getMainFormValues={vi.fn()} />, {
    wrapper: Wrapper,
  });
};

describe('TripDetailsComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSaving.mockReturnValue(false);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the Log In to Save Trip Details button if user is not signed in', () => {
    mockIsSignedIn.mockReturnValue(false);
    renderComponent();

    expect(
      screen.getByRole('button', { name: 'Log In to Save Trip Details' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Save Trip Details' })
    ).not.toBeInTheDocument();
  });

  it('renders the Save Trip Details button if user is signed in', () => {
    mockIsSignedIn.mockReturnValue(true);
    renderComponent();

    expect(
      screen.getByRole('button', { name: 'Save Trip Details' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Log In to Save Trip Details' })
    ).not.toBeInTheDocument();
  });

  it('shows the itinerary as formatted markdown by default', () => {
    mockIsSignedIn.mockReturnValue(true);
    renderComponent();

    expect(screen.getByRole('heading', { name: 'Day 1' })).toBeInTheDocument();
    expect(screen.getByText('9:00 AM:').tagName).toBe('STRONG');
    expect(screen.getByText('TripDetailsField')).not.toBeVisible();
  });

  it('switches to the text field when Edit Itinerary is clicked', () => {
    mockIsSignedIn.mockReturnValue(true);
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Itinerary' }));

    expect(screen.getByText('TripDetailsField')).toBeVisible();
    expect(
      screen.queryByTestId('ItineraryMarkdownComponent')
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Done Editing' }));

    expect(screen.getByTestId('ItineraryMarkdownComponent')).toBeVisible();
  });

  it('shows a hint when the itinerary is empty', () => {
    mockIsSignedIn.mockReturnValue(true);
    renderComponent('   ');

    expect(screen.getByText(/Your itinerary is empty/)).toBeInTheDocument();
  });

  it('disables the save button while saving', () => {
    mockIsSignedIn.mockReturnValue(true);
    mockIsSaving.mockReturnValue(true);
    renderComponent();

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });
});
