import '@testing-library/jest-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { FormProvider, useForm } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { travelFormSchema } from '../../config/formSchema';
import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import {
  modalPropsAtom,
  openModalAtom,
  wizardStepAtom,
} from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';

import WizardComponent from './WizardComponent';

/** renders the wizard inside a real form, the way the page does */
const setup = (values: Partial<TravelFormInterface> = {}, step = 0) => {
  const store = createStore();
  store.set(wizardStepAtom, step);
  const onGenerate = vi.fn(async () => {});
  const Page = () => {
    const methods = useForm<TravelFormInterface>({
      mode: 'all',
      defaultValues: { ...TRAVEL_FORM_DEFAULT_VALUES, ...values },
      resolver: zodResolver(travelFormSchema),
    });
    return (
      <MemoryRouter>
        <Provider store={store}>
          <FormProvider {...methods}>
            <WizardComponent
              handleSubmit={methods.handleSubmit}
              onGenerate={onGenerate}
            />
          </FormProvider>
        </Provider>
      </MemoryRouter>
    );
  };
  render(<Page />);
  return { store, onGenerate };
};

const heading = () => screen.getByRole('heading', { level: 2 });

describe('WizardComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it('asks before Start over clears the answers', async () => {
    const { store } = setup({ destinations: ['Tokyo'] }, 1);

    fireEvent.click(screen.getByRole('button', { name: 'Start over' }));

    // nothing cleared until confirmed
    expect(store.get(openModalAtom)).toBe(true);
    expect(heading()).toHaveTextContent('When are you going?');
    const modal = store.get(modalPropsAtom);
    expect(modal.description).toBe('Clear all your answers?');
    expect(modal.proceedText).toBe('Start over');

    act(() => modal.proceedAction());

    expect(store.get(openModalAtom)).toBe(false);
    await waitFor(() =>
      expect(heading()).toHaveTextContent('Where do you want to go?')
    );
    expect(store.get(wizardStepAtom)).toBe(0);
  });

  it('needs a prefecture before moving on', async () => {
    setup();

    await waitFor(() =>
      expect(heading()).toHaveTextContent('Where do you want to go?')
    );
    expect(
      screen.queryByRole('button', { name: 'Skip' })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      await screen.findByText('Please select at least 1 prefecture.')
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(heading()).toHaveTextContent('Where do you want to go?')
    );
  });

  it('asks about day trips once prefectures are picked', async () => {
    setup({ destinations: ['Kyoto', 'Osaka'] });

    expect(
      screen.queryByRole('group', { name: 'Any you have in mind?' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, plan some' }));

    const picks = await screen.findByRole('group', {
      name: 'Any you have in mind?',
    });
    // Kyoto and Osaka are already picked, so they aren't day trips
    expect(
      within(picks).queryByRole('button', { name: 'Kyoto' })
    ).not.toBeInTheDocument();
    ['Nara', 'Kobe', 'Himeji Castle'].forEach((name) =>
      fireEvent.click(within(picks).getByRole('button', { name }))
    );
    expect(
      within(picks).getByRole('button', { name: 'Mount Koya' })
    ).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'No, stay put' }));
    expect(
      screen.queryByRole('group', { name: 'Any you have in mind?' })
    ).not.toBeInTheDocument();
  });

  it('asks for the month and trip length, then moves on', async () => {
    setup({ destinations: ['Hokkaido'] }, 1);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      await screen.findByText('Pick a month, or Not sure yet.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Not sure yet' }));
    expect(
      screen.queryByRole('group', { name: 'Which part of the month?' })
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: /Trip length/ }), {
      target: { value: '4' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => expect(heading()).toHaveTextContent('Who’s going?'));
  });

  it('asks for a whole number of days', async () => {
    setup({ destinations: ['Hokkaido'] }, 1);

    fireEvent.click(screen.getByRole('button', { name: 'Not sure yet' }));
    fireEvent.change(screen.getByRole('textbox', { name: /Trip length/ }), {
      target: { value: '2.5' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      await screen.findByText('Please enter a whole number of days.')
    ).toBeInTheDocument();
    expect(heading()).not.toHaveTextContent('Who’s going?');
  });

  it('asks about cherry blossoms only when the trip is around the season', async () => {
    setup({ destinations: ['Kyoto', 'Hokkaido'] }, 1);

    fireEvent.click(screen.getByRole('button', { name: 'Apr' }));
    const monthPart = screen.getByRole('group', {
      name: 'Which part of the month?',
    });
    fireEvent.click(within(monthPart).getByRole('button', { name: 'Early' }));

    expect(
      screen.getByRole('group', { name: 'Plan around the cherry blossoms?' })
    ).toHaveTextContent('cherry blossom season in Kyoto.');

    fireEvent.click(within(monthPart).getByRole('button', { name: 'Late' }));
    expect(
      screen.getByRole('group', { name: 'Plan around the cherry blossoms?' })
    ).toHaveTextContent('cherry blossom season in Hokkaido.');
    expect(screen.getByText(/Golden Week/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Aug' }));
    expect(
      screen.queryByRole('group', { name: 'Plan around the cherry blossoms?' })
    ).not.toBeInTheDocument();
  });

  it('shows follow-up questions for the group', async () => {
    setup({ destinations: ['Tokyo'] }, 2);

    fireEvent.click(screen.getByRole('button', { name: 'Family with kids' }));
    expect(
      screen.getByRole('group', { name: 'How old are the kids?' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Couple' }));
    expect(
      screen.queryByRole('group', { name: 'How old are the kids?' })
    ).not.toBeInTheDocument();
  });

  it('allows up to 3 interests and asks about Disney for Tokyo', async () => {
    setup({ destinations: ['Tokyo'] }, 3);

    fireEvent.click(screen.getByRole('button', { name: 'Food' }));
    fireEvent.click(screen.getByRole('button', { name: 'Onsen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Theme parks' }));

    expect(screen.getByRole('button', { name: 'Shopping' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Food' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      screen.getByRole('group', { name: 'Tokyo Disney Resort: which park?' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('group', {
        name: 'Spend a day at Universal Studios Japan in Osaka?',
      })
    ).not.toBeInTheDocument();
  });

  it('skipping a step clears its answers', async () => {
    setup({ destinations: ['Tokyo'], groupType: 'solo', lengthOfTrip: '3' }, 2);

    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    await waitFor(() =>
      expect(heading()).toHaveTextContent('What are you into?')
    );

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: 'Solo' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('lists the answers on review and generates from there', async () => {
    const { onGenerate } = setup(
      {
        destinations: ['Osaka'],
        travelMonth: '11',
        monthPart: 'late',
        lengthOfTrip: '5',
        autumnLeaves: 'yes',
        groupType: 'friends',
        groupSize: '3',
        interests: ['food', 'nightlife'],
        pace: 'packed',
        transport: 'pass',
        railPass: 'kansai-area',
      },
      6
    );

    await waitFor(() => expect(heading()).toHaveTextContent('Check your trip'));
    expect(
      screen.getByText('Late November · 5 days · Autumn leaves')
    ).toBeInTheDocument();
    expect(screen.getByText('Friends (3)')).toBeInTheDocument();
    expect(
      screen.getByText('Food, Nightlife · Packed pace')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Rail pass: JR Kansai Area Pass')
    ).toBeInTheDocument();
    expect(screen.getByText('Skipped')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Generate trip' }));
    await waitFor(() => expect(onGenerate).toHaveBeenCalledTimes(1));
  });

  it('goes back to the step with a problem instead of generating', async () => {
    const { onGenerate } = setup({ destinations: ['Osaka'] }, 6);

    fireEvent.click(screen.getByRole('button', { name: 'Generate trip' }));

    await waitFor(() =>
      expect(heading()).toHaveTextContent('When are you going?')
    );
    expect(onGenerate).not.toHaveBeenCalled();
  });

  it('edit links jump to their step', async () => {
    setup({ destinations: ['Osaka'] }, 6);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Flights' }));

    await waitFor(() =>
      expect(heading()).toHaveTextContent('Booked your flights?')
    );
  });
});
