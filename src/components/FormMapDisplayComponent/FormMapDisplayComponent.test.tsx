import '@testing-library/jest-dom';
import { render, screen, cleanup } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { disableActionsAtom } from '../../store/atoms';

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

vi.mock('../JapanMapComponent/JapanMapComponent', () => ({
  default: vi.fn(() => <div>JapanMapComponent</div>),
}));

describe('FormMapDisplayComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('it renders the form fields and japan map', () => {
    renderComponent();

    // Expect FormComponent to be rendered
    expect(screen.getByText('FormComponent')).toBeInTheDocument();

    // Expect Japan map to be rendered
    expect(screen.getByText('JapanMapComponent')).toBeInTheDocument();

    expect(
      screen.queryByTestId('GeneratingTripComponent')
    ).not.toBeInTheDocument();
  });

  it('shows the progress panel for the selected destinations while generating', () => {
    const store = createStore();
    store.set(disableActionsAtom, true);
    renderComponent(store);

    expect(screen.getByTestId('GeneratingTripComponent')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Planning your days in Tokyo…'
    );
  });
});
