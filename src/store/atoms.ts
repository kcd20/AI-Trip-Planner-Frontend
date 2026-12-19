import { AlertColor } from '@mui/material';
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

import { TripItinerary } from '../types/TripItinerary';

export const disableFormAtom = atom(false);
export const disableActionsAtom = atom(false);

// Snackbar
export const openSnackbarAtom = atom(false);
export const snackbarAtom = atom({
  description: '',
  severity: 'error' as AlertColor,
});

// Loader
export const loaderAtom = atom<{
  openLoader: boolean;
  variant: 'spin' | 'watch';
}>({ openLoader: false, variant: 'spin' });

// Modal
export const openModalAtom = atom(false);
export const modalPropsAtom = atom<{
  description: string;
  actionText?: string;
  /** the confirm button's text; Proceed when left out */
  proceedText?: string;
  proceedAction: () => void;
}>({
  description: '',
  proceedAction: async () => {
    // default
  },
});

// Trip details
/** a structured itinerary, from /generate or a saved trip */
export const itineraryAtom = atom<TripItinerary | null>(null);
/** markdown itinerary: only for trips saved before itineraries were structured */
export const tripDetailsAtom = atom('');
/**
 * The saved trip on screen, if it was opened from the saved list, with the
 * itinerary as it was last saved. Edits and undo swap the itinerary object,
 * so it is unchanged exactly while `itinerary` is still the one on screen.
 */
export const savedTripAtom = atom<{
  id: string;
  itinerary: TripItinerary;
} | null>(null);
/**
 * The itinerary as it was generated, opened or last saved. Edits and undo
 * swap the itinerary object, so anything else on screen is unsaved.
 */
export const cleanItineraryAtom = atom<TripItinerary | null>(null);
/** true while the itinerary on screen has changes that aren't saved */
export const hasUnsavedChangesAtom = atom((get) => {
  const itinerary = get(itineraryAtom);
  return itinerary !== null && itinerary !== get(cleanItineraryAtom);
});
/** true once there's an itinerary of either kind to show */
export const hasTripAtom = atom(
  (get) => get(itineraryAtom) !== null || get(tripDetailsAtom) !== ''
);

// Trip wizard
/** the step on screen; kept across reloads with the draft answers */
export const wizardStepAtom = atomWithStorage('tripWizardStep', 0, undefined, {
  getOnInit: true,
});
/** the furthest step reached, so the stepper can jump back to it */
export const wizardMaxStepAtom = atomWithStorage(
  'tripWizardMaxStep',
  0,
  undefined,
  { getOnInit: true }
);

/**
 * Edits made to the itinerary, newest last, for undo. An entry only counts
 * while its `after` is still the itinerary on screen, so generating or
 * loading another trip leaves nothing to undo without clearing this.
 */
export const itineraryHistoryAtom = atom<
  { before: TripItinerary; after: TripItinerary; label: string }[]
>([]);
