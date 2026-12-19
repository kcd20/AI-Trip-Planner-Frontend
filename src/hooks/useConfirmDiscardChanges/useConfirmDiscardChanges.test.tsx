import { act, renderHook } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cleanItineraryAtom,
  hasUnsavedChangesAtom,
  itineraryAtom,
  modalPropsAtom,
  openModalAtom,
} from '../../store/atoms';
import { TripItinerary } from '../../types/TripItinerary';

import useConfirmDiscardChanges from './useConfirmDiscardChanges';

const itinerary: TripItinerary = { overview: 'A trip', days: [], tips: [] };
const edited: TripItinerary = { ...itinerary, overview: 'An edited trip' };

describe('hasUnsavedChangesAtom', () => {
  it('is false with no itinerary, or while the clean one is on screen', () => {
    const store = createStore();
    expect(store.get(hasUnsavedChangesAtom)).toBe(false);

    store.set(itineraryAtom, itinerary);
    store.set(cleanItineraryAtom, itinerary);
    expect(store.get(hasUnsavedChangesAtom)).toBe(false);
  });

  it('is true once the itinerary on screen has been edited', () => {
    const store = createStore();
    store.set(cleanItineraryAtom, itinerary);
    store.set(itineraryAtom, edited);
    expect(store.get(hasUnsavedChangesAtom)).toBe(true);

    // undoing back to the clean itinerary leaves nothing unsaved
    store.set(itineraryAtom, itinerary);
    expect(store.get(hasUnsavedChangesAtom)).toBe(false);
  });
});

describe('useConfirmDiscardChanges', () => {
  let store: ReturnType<typeof createStore>;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );

  beforeEach(() => {
    store = createStore();
    store.set(cleanItineraryAtom, itinerary);
  });

  it('runs the action straight away when nothing is unsaved', () => {
    store.set(itineraryAtom, itinerary);
    const action = vi.fn();
    const { result } = renderHook(() => useConfirmDiscardChanges(), {
      wrapper,
    });

    act(() => result.current(action));

    expect(action).toHaveBeenCalledTimes(1);
    expect(store.get(openModalAtom)).toBe(false);
  });

  it('asks first when there are unsaved changes, and runs on proceed', () => {
    store.set(itineraryAtom, edited);
    const action = vi.fn();
    const { result } = renderHook(() => useConfirmDiscardChanges(), {
      wrapper,
    });

    act(() => result.current(action));

    expect(action).not.toHaveBeenCalled();
    expect(store.get(openModalAtom)).toBe(true);
    const modal = store.get(modalPropsAtom);
    expect(modal.description).toBe('Discard unsaved changes?');
    expect(modal.proceedText).toBe('Discard changes');

    act(() => modal.proceedAction());

    expect(action).toHaveBeenCalledTimes(1);
    expect(store.get(openModalAtom)).toBe(false);
  });
});
