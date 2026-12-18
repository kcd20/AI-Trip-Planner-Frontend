import { useAuth } from '@clerk/clerk-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import postSaveTrip, { postSaveTripReqInterface } from '../../api/postSaveTrip';
import { PENDING_TRIP_STORAGE_KEY } from '../../constants';
import useLoader from '../useLoader/useLoader';
import useSnackbar from '../useSnackbar/useSnackbar';

/**
 * Saves the trip a user generated before logging in, exactly once.
 * The trip is taken out of sessionStorage before posting, and the mutation
 * never retries, so re-renders, refetches and StrictMode can't post it twice.
 * Returns true while the save is in progress, so the trip list can wait for it.
 */
const useSavePendingTrip = (): { isSavingPendingTrip: boolean } => {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  const { openSnackbar } = useSnackbar();
  const { openLoader, closeLoader } = useLoader('spin');

  const [isSavingPendingTrip, setIsSavingPendingTrip] = useState(
    () => sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY) !== null
  );
  const hasStarted = useRef(false);

  const { mutate } = useMutation({
    retry: false,
    mutationFn: async (trip: postSaveTripReqInterface) =>
      postSaveTrip(trip, await getToken()),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['savedTrips'] }),
    onError: (_error, trip) => {
      // put it back so the trip isn't lost; visiting the page again retries
      sessionStorage.setItem(PENDING_TRIP_STORAGE_KEY, JSON.stringify(trip));
      openSnackbar({
        severity: 'error',
        description:
          "We couldn't save your trip. Refresh the page to try again.",
      });
    },
    onSettled: () => {
      closeLoader();
      setIsSavingPendingTrip(false);
    },
  });

  useEffect(() => {
    if (hasStarted.current) {
      return;
    }
    hasStarted.current = true;

    const pendingTrip = sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY);
    if (pendingTrip === null) {
      return;
    }
    sessionStorage.removeItem(PENDING_TRIP_STORAGE_KEY);

    let trip: postSaveTripReqInterface;
    try {
      trip = JSON.parse(pendingTrip);
    } catch {
      setIsSavingPendingTrip(false);
      return;
    }

    openLoader();
    mutate(trip);
    // openLoader is recreated each render; this must only run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mutate]);

  return { isSavingPendingTrip };
};

export default useSavePendingTrip;
