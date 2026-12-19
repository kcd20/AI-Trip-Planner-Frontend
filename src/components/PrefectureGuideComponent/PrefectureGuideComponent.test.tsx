import '@testing-library/jest-dom';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  cleanItineraryAtom,
  itineraryAtom,
  openModalAtom,
  wizardStepAtom,
} from '../../store/atoms';
import { loadTripDraft, saveTripDraft } from '../../utils/tripDraft/tripDraft';

import PrefectureGuideComponent from './PrefectureGuideComponent';

const setup = (store = createStore()) => {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/prefectures']}>
        <Routes>
          <Route element={<PrefectureGuideComponent />} path="/prefectures" />
          <Route element={<p>Planner</p>} path="/" />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

const card = (name: string) => screen.getByRole('article', { name });

describe('PrefectureGuideComponent', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows all 47 prefectures by region, with what each is known for', () => {
    setup();

    expect(screen.getAllByRole('article')).toHaveLength(47);
    expect(screen.getByRole('heading', { name: /Kansai/ })).toBeInTheDocument();
    const kyoto = card('Kyoto');
    expect(kyoto).toHaveTextContent('Popular');
    expect(kyoto).toHaveTextContent('Fushimi Inari Taisha');
    expect(kyoto).toHaveTextContent('Temples & history');
    expect(kyoto).toHaveTextContent('Best in spring and autumn');
  });

  it('filters by search and by interests, and clears the filters', () => {
    setup();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
      target: { value: 'snow monkeys' },
    });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(card('Nagano')).toBeInTheDocument();
    expect(screen.getByText('1 of 47 prefectures')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    fireEvent.click(screen.getByRole('button', { name: 'Onsen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Food' }));
    const names = screen
      .getAllByRole('article')
      .map((article) => within(article).getByRole('heading', { level: 3 }));
    expect(names.map((heading) => heading.textContent)).toContain('Oita');
    expect(
      screen.queryByRole('article', { name: 'Kyoto' })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
      target: { value: 'no such place' },
    });
    expect(screen.getByText('No prefectures match')).toBeInTheDocument();
  });

  it('adds places to the trip being planned and goes back to plan it', () => {
    saveTripDraft({
      ...loadTripDraft(),
      destinations: ['Tokyo'],
      lengthOfTrip: '5',
    });
    const store = setup();
    store.set(wizardStepAtom, 3);

    expect(
      within(card('Tokyo')).getByRole('button', {
        name: 'Remove Tokyo from my trip',
      })
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(
      within(card('Kyoto')).getByRole('button', {
        name: 'Add Kyoto to my trip',
      })
    );

    expect(loadTripDraft().destinations).toEqual(['Tokyo', 'Kyoto']);
    // other answers are kept
    expect(loadTripDraft().lengthOfTrip).toBe('5');
    expect(
      screen.getByText('Tokyo, Kyoto', { exact: false })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Continue planning' }));
    expect(screen.getByText('Planner')).toBeInTheDocument();
    expect(store.get(wizardStepAtom)).toBe(0);
  });

  it('starts a new trip when one is already open', () => {
    saveTripDraft({ ...loadTripDraft(), destinations: ['Tokyo'] });
    const store = createStore();
    const trip = { overview: 'A trip', days: [], tips: [] };
    store.set(itineraryAtom, trip);
    store.set(cleanItineraryAtom, trip);
    setup(store);

    expect(screen.getByRole('alert')).toHaveTextContent('You have a trip open');
    expect(
      screen.queryByRole('button', { name: 'Continue planning' })
    ).not.toBeInTheDocument();

    fireEvent.click(
      within(card('Nara')).getByRole('button', {
        name: 'Plan a new trip to Nara',
      })
    );

    // nothing unsaved, so no question asked
    expect(screen.getByText('Planner')).toBeInTheDocument();
    expect(store.get(itineraryAtom)).toBeNull();
    expect(loadTripDraft().destinations).toEqual(['Nara']);
  });

  it('asks first when the open trip has unsaved changes', () => {
    const store = createStore();
    store.set(cleanItineraryAtom, { overview: 'A trip', days: [], tips: [] });
    store.set(itineraryAtom, { overview: 'Edited', days: [], tips: [] });
    setup(store);

    fireEvent.click(
      within(card('Nara')).getByRole('button', {
        name: 'Plan a new trip to Nara',
      })
    );

    expect(store.get(openModalAtom)).toBe(true);
    expect(screen.queryByText('Planner')).not.toBeInTheDocument();
    expect(store.get(itineraryAtom)).not.toBeNull();
  });
});
