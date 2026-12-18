import { AlertColor } from '@mui/material';
import { atom } from 'jotai';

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
/** true once there's an itinerary of either kind to show */
export const hasTripAtom = atom(
  (get) => get(itineraryAtom) !== null || get(tripDetailsAtom) !== ''
);
