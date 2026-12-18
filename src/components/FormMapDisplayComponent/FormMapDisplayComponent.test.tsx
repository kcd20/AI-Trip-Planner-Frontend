import '@testing-library/jest-dom';
import { render, screen, cleanup } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { disableActionsAtom, tripDetailsAtom } from '../../store/atoms';

import FormMapDisplayComponent from './FormMapDisplayComponent';

const renderComponent = (store = createStore()) => {
  const Wrapper = ({ children }: { children: ReactNode }) => {
    const methods = useForm({ defaultValues: { destinations: ['Tokyo'] } });
    return (
      <Provider store={store}>
        <MemoryRouter>
          <FormProvider {...methods}>{children}</FormProvider>
        </MemoryRouter>
      </Provider>
    );
  };
  return render(
    <FormMapDisplayComponent
      getMainFormValues={vi.fn()}
      handleSubmit={vi.fn()}
      resetMainForm={vi.fn()}
      resetTripDetails={vi.fn()}
    />,
    { wrapper: Wrapper }
  );
};

vi.mock('@clerk/clerk-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@clerk/clerk-react')>();
  return {
    ...actual,
    useAuth: () => ({
      getToken: vi.fn(() => 'mocked-token'),
    }),
  };
});

vi.mock('../FormComponent/FormComponent', () => ({
  default: vi.fn(() => <div>FormComponent</div>),
}));

vi.mock('../MapCardComponent/MapCardComponent', () => ({
  default: vi.fn(() => <div>MapCardComponent</div>),
}));

describe('FormMapDisplayComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the form and the map before a trip is generated', () => {
    renderComponent();

    expect(screen.getByText('FormComponent')).toBeVisible();
    expect(screen.getByText('MapCardComponent')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Generate trip' })
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('TripSummaryComponent')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('GeneratingTripComponent')
    ).not.toBeInTheDocument();
  });

  it('swaps the form for a summary once the trip is generated', () => {
    const store = createStore();
    store.set(tripDetailsAtom, '## Day 1');
    renderComponent(store);

    // still mounted, so the form keeps its values
    expect(screen.getByText('FormComponent')).not.toBeVisible();
    expect(screen.getByTestId('TripSummaryComponent')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit details' })).toBeEnabled();
  });

  it('shows the progress panel for the selected destinations while generating', () => {
    const store = createStore();
    store.set(disableActionsAtom, true);
    renderComponent(store);

    expect(screen.getByTestId('GeneratingTripComponent')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit details' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Planning your days in Tokyo…'
    );
  });
});
